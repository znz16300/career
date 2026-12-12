import config from '../content/events.json'

/** Одна подія, як її бачить сайт. */
export interface SiteEvent {
  /** Дата у форматі РРРР-ММ-ДД */
  date: string
  time?: string
  title: string
  place?: string
  description?: string
  link?: string
}

interface EventsConfig {
  /** Посилання на Google Форму, через яку вчителі додають події (кнопка «Додати подію»). */
  googleFormUrl?: string
  /** Посилання на таблицю відповідей форми, опубліковану у форматі CSV. */
  googleSheetCsvUrl?: string
  /** Події, записані прямо у файлі. */
  events: SiteEvent[]
}

export const eventsConfig = config as EventsConfig

const pad = (n: number) => String(n).padStart(2, '0')

/** Сьогоднішня дата у форматі РРРР-ММ-ДД (за місцевим часом). */
export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Перетворює дату з таблиці у формат РРРР-ММ-ДД.
 * Розуміє «2027-01-20», «20.01.2027» (українська локаль таблиці)
 * і «1/20/2027» (американська локаль, яку Google ставить за замовчуванням).
 */
export function normalizeDate(raw: string): string | null {
  const s = raw.trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)
  if (m) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (m) return `${m[3]}-${pad(+m[1])}-${pad(+m[2])}`
  return null
}

/** Простий розбір CSV (з лапками, комами й переносами рядків усередині значень). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

// Які заголовки стовпців таблиці відповідають яким полям події.
// Порівнюємо за початком назви, тож «Назва події» і «Назва» однаково підходять.
const COLUMNS: Record<keyof SiteEvent | 'show', string[]> = {
  title: ['назва'],
  date: ['дата'],
  time: ['час'],
  place: ['місце'],
  description: ['опис'],
  link: ['посилання'],
  show: ['показ', 'опубл'],
}

const YES = ['так', '+', 'yes', 'true', 'показати', 'опублікувати', '✓', '✔']

/** Перетворює CSV з таблиці відповідей Google Форми на список подій. */
export function eventsFromCsv(text: string): SiteEvent[] {
  const [header, ...rows] = parseCsv(text)
  if (!header) return []
  const names = header.map((h) => h.trim().toLowerCase())
  const col = (key: keyof typeof COLUMNS) =>
    names.findIndex((n) => COLUMNS[key].some((p) => n.startsWith(p)))
  const idx = Object.fromEntries(
    (Object.keys(COLUMNS) as (keyof typeof COLUMNS)[]).map((k) => [k, col(k)]),
  ) as Record<keyof typeof COLUMNS, number>

  const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '')
  const events: SiteEvent[] = []
  // Модерація: на сайт потрапляють лише рядки, де модератор написав «так»
  // у стовпці «Показати». Без такого стовпця з таблиці не показуємо нічого.
  if (idx.show < 0) {
    console.warn('У таблиці подій немає стовпця «Показати», тож жодна подія з неї не публікується.')
    return []
  }
  for (const r of rows) {
    if (!YES.includes(get(r, idx.show).toLowerCase())) continue
    const title = get(r, idx.title)
    const date = normalizeDate(get(r, idx.date))
    if (!title || !date) continue
    events.push({
      title,
      date,
      time: get(r, idx.time).replace(/^(\d{1,2}:\d{2}):\d{2}$/, '$1') || undefined,
      place: get(r, idx.place) || undefined,
      description: get(r, idx.description) || undefined,
      link: get(r, idx.link) || undefined,
    })
  }
  return events
}

function sortByDate(list: SiteEvent[]): SiteEvent[] {
  return [...list].sort((a, b) =>
    (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')),
  )
}

const fileEvents: SiteEvent[] = eventsConfig.events
  .map((e) => ({ ...e, date: normalizeDate(e.date) ?? '' }))
  .filter((e) => e.title && e.date)

/**
 * Приймає як посилання «Опублікувати в Інтернеті → CSV», так і звичайне
 * посилання на таблицю з адресного рядка (…/edit#gid=…). Друге перетворюємо
 * на CSV-вивантаження; для нього таблиця має бути відкрита
 * «Усім, хто має посилання → Читач».
 */
export function csvUrl(raw: string): string {
  const url = raw.trim()
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/)
  if (!m || /output=csv|tqx=out:csv|format=csv/.test(url)) return url
  const gid = url.match(/[#?&]gid=(\d+)/)?.[1]
  return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${gid ? `&gid=${gid}` : ''}`
}

let cache: Promise<SiteEvent[]> | null = null

/** Усі події: з файлу content/events.json і (якщо налаштовано) з Google Таблиці. */
export function loadEvents(): Promise<SiteEvent[]> {
  if (cache) return cache
  const url = eventsConfig.googleSheetCsvUrl?.trim() && csvUrl(eventsConfig.googleSheetCsvUrl)
  const fromSheet: Promise<SiteEvent[]> = url
    ? fetch(url)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
        .then(eventsFromCsv)
        .catch((err) => {
          console.warn('Не вдалося завантажити події з Google Таблиці:', err)
          return []
        })
    : Promise.resolve([])
  cache = fromSheet.then((sheet) => sortByDate([...fileEvents, ...sheet]))
  return cache
}

const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']

/** «20 січня 2027» */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}
