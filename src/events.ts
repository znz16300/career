import config from '../content/events.json'

/** Одна подія, як її бачить сайт. */
export interface SiteEvent {
  /** Дата у форматі РРРР-ММ-ДД (порожня, якщо дату не вказано) */
  date: string
  time?: string
  title: string
  place?: string
  description?: string
  link?: string
  /** Посилання на фото (у т. ч. файли Google Диска з форми) */
  photos?: string[]
  /** Посилання на відео (YouTube або Google Диск) */
  videos?: string[]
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
// Порівнюємо за початком назви без урахування регістру, тож «Назва події»,
// «Назва» і «Заголовок події» однаково підходять.
type Field = 'title' | 'date' | 'time' | 'place' | 'description' | 'link' | 'show'
const COLUMNS: Record<Field, string[]> = {
  title: ['назва', 'заголовок'],
  date: ['дата'],
  time: ['час'],
  place: ['місце'],
  description: ['опис', 'текст'],
  link: ['посилання'],
  show: ['показ', 'опубл'],
}
/** Стовпці з фото й відео: їх може бути кілька, беремо всі. */
const isPhotoColumn = (n: string) => n.includes('фото')
const isVideoColumn = (n: string) => n.includes('відео') || n.includes('video')

const YES = ['так', '+', 'yes', 'true', 'показати', 'опублікувати', '✓', '✔']

const splitUrls = (v: string) => v.split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u))

/** Перетворює CSV з таблиці відповідей Google Форми на список подій. */
export function eventsFromCsv(text: string): SiteEvent[] {
  const [header, ...rows] = parseCsv(text)
  if (!header) return []
  const names = header.map((h) => h.trim().toLowerCase())
  const media = (n: string) => isPhotoColumn(n) || isVideoColumn(n)
  const col = (key: Field) =>
    names.findIndex((n) => !media(n) && COLUMNS[key].some((p) => n.startsWith(p)))
  const idx = Object.fromEntries(
    (Object.keys(COLUMNS) as Field[]).map((k) => [k, col(k)]),
  ) as Record<Field, number>
  const photoCols = names.flatMap((n, i) => (isPhotoColumn(n) ? [i] : []))
  const videoCols = names.flatMap((n, i) => (isVideoColumn(n) ? [i] : []))

  const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '')
  const urls = (r: string[], cols: number[]) => cols.flatMap((i) => splitUrls(get(r, i)))

  // Модерація: на сайт потрапляють лише рядки, де модератор написав «так»
  // у стовпці «Показати». Без такого стовпця з таблиці не показуємо нічого.
  if (idx.show < 0) {
    console.warn('У таблиці подій немає стовпця «Показати», тож жодна подія з неї не публікується.')
    return []
  }
  const events: SiteEvent[] = []
  for (const r of rows) {
    if (!YES.includes(get(r, idx.show).toLowerCase())) continue
    const title = get(r, idx.title)
    // Дата події береться лише зі стовпця «Дата…» (дата надсилання форми не враховується).
    // Подія без дати не зникає: її видно в кінці «Минулих» з позначкою «Дата не вказана».
    const date = normalizeDate(get(r, idx.date)) ?? ''
    if (!title) continue
    const photos = urls(r, photoCols)
    const videos = urls(r, videoCols)
    events.push({
      title,
      date,
      time: get(r, idx.time).replace(/^(\d{1,2}:\d{2}):\d{2}$/, '$1') || undefined,
      place: get(r, idx.place) || undefined,
      description: get(r, idx.description) || undefined,
      link: get(r, idx.link) || undefined,
      photos: photos.length ? photos : undefined,
      videos: videos.length ? videos : undefined,
    })
  }
  return events
}

/** Ідентифікатор файлу Google Диска з посилання виду …open?id=… або …/file/d/…/ */
export function driveId(url: string): string | null {
  return (
    url.match(/drive\.google\.com\/.*[?&]id=([\w-]+)/)?.[1] ??
    url.match(/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1] ??
    null
  )
}

/** Адреса картинки для показу на сайті (для фото з Google Диска — мініатюра). */
export function photoSrc(url: string, width = 800): string {
  const id = driveId(url)
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : url
}

/** Один елемент каруселі: фото або відео. */
export interface MediaItem {
  kind: 'photo' | 'video'
  /** Оригінальне посилання */
  url: string
  /** Маленька картинка для стрічки (для відео може бути порожньою) */
  thumb?: string
  /** Велике фото або адреса для вбудовування відео (порожня, якщо відео не вбудовується) */
  src: string
}

const youtubeId = (url: string) =>
  url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1]

/** Фото й відео події одним списком для каруселі. */
export function eventMedia(e: SiteEvent): MediaItem[] {
  const photos: MediaItem[] = (e.photos ?? []).map((url) => ({
    kind: 'photo',
    url,
    thumb: photoSrc(url, 400),
    src: photoSrc(url, 1600),
  }))
  const videos: MediaItem[] = (e.videos ?? []).map((url) => {
    const yt = youtubeId(url)
    const id = driveId(url)
    return {
      kind: 'video',
      url,
      thumb: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : id ? photoSrc(url, 400) : undefined,
      src: videoEmbed(url) ?? '',
    }
  })
  return [...photos, ...videos]
}

/** Адреса для вбудовування відео (YouTube або Google Диск); null, якщо вбудувати не можна. */
export function videoEmbed(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`
  const id = driveId(url)
  if (id) return `https://drive.google.com/file/d/${id}/preview`
  return null
}

function sortByDate(list: SiteEvent[]): SiteEvent[] {
  return [...list].sort((a, b) =>
    (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')),
  )
}

const fileEvents: SiteEvent[] = eventsConfig.events
  .map((e) => ({ ...e, date: normalizeDate(e.date) ?? '' }))
  .filter((e) => e.title)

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
  if (!iso) return 'Дата не вказана'
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}
