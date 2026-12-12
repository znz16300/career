// Сторінки розділів.
// Кожна сторінка — окремий файл content/pages/<id розділу>/<id сторінки>.md
// Сайт підхоплює всі такі файли сам: щоб додати сторінку, достатньо покласти
// новий файл у теку розділу. Малюнки кладуться в ту саму теку.
// Покрокова інструкція: docs/ІНСТРУКЦІЯ.md
import { Marked, Renderer, type Tokens } from 'marked'

export interface ContentPage {
  /** Розділ (назва теки) */
  section: string
  /** Адреса сторінки (назва файлу без .md) */
  id: string
  title: string
  description: string
  order: number
  /** Обкладинка для картки й верху сторінки (уже готова адреса) */
  image?: string
  hidden: boolean
  html: string
}

const texts = import.meta.glob<string>('../content/pages/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const images = import.meta.glob<string>(
  '../content/pages/**/*.{png,jpg,jpeg,webp,gif,svg,PNG,JPG,JPEG,WEBP,GIF,SVG}',
  { eager: true, query: '?url', import: 'default' },
)

// Файли для вставок: model.html, model.js, style.css у теці сторінки
const embedFiles = import.meta.glob<string>('../content/pages/**/*.{html,js,css}', {
  eager: true,
  query: '?raw',
  import: 'default',
})

/** Знаходить малюнок: спершу в теці сторінки, потім у public/ */
function resolveImage(folder: string, src: string): string {
  const clean = src.trim()
  if (/^(https?:|data:|\/\/)/.test(clean)) return clean
  const local = images[`${folder}/${clean.replace(/^\.\//, '')}`]
  if (local) return local
  return `./${clean.replace(/^\.?\//, '')}`
}

/** Розбирає шапку між рядками --- на початку файлу */
function parseFrontMatter(raw: string) {
  const text = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n')
  const meta: Record<string, string> = {}
  const match = text.match(/^---\s*\n([\s\S]*?)\n---\s*(\n|$)/)
  if (!match) return { meta, body: text }
  for (const line of match[1].split('\n')) {
    const m = line.match(/^\s*([A-Za-zА-Яа-яІіЇїЄєҐґ_]+)\s*:\s*(.*)$/)
    if (!m) continue
    let value = m[2].trim()
    if (/^(["'«]).*(["'»])$/.test(value)) value = value.slice(1, -1)
    meta[m[1].toLowerCase()] = value
  }
  return { meta, body: text.slice(match[0].length) }
}

const YOUTUBE = /^\s*https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})\S*\s*$/

/** Рядок, де є лише посилання на YouTube, стає вбудованим відео (крім рядків усередині ```-блоків) */
function embedVideos(body: string) {
  let inFence = false
  return body
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
      const m = inFence ? null : line.match(YOUTUBE)
      if (!m) return line
      return `\n<div class="video"><iframe src="https://www.youtube.com/embed/${m[1]}" title="Відео" loading="lazy" allowfullscreen allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe></div>\n`
    })
    .join('\n')
}

// ---------- Вставки з HTML і JavaScript ----------
// Блок ```вставка … ``` показується на сторінці в окремому «віконці» (iframe).
// Скрипти всередині працюють, але не можуть зламати сам сайт.

/** Назви блоків, які вважаються вставкою */
const EMBED_LANGS = ['вставка', 'embed']
/** Налаштування, які можна написати на початку блоку */
const EMBED_OPTIONS: Record<string, string> = {
  'файл': 'file', file: 'file',
  'висота': 'height', height: 'height',
  'назва': 'title', title: 'title',
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Знаходить файл вставки в теці сторінки */
function findEmbedFile(folder: string, name: string) {
  return embedFiles[`${folder}/${name.trim().replace(/^\.\//, '')}`]
}

/** У вставленому HTML підставляє файли з теки сторінки: скрипти, стилі й малюнки */
function inlineLocalFiles(folder: string, html: string) {
  const isLocal = (src: string) => !/^(https?:|data:|\/\/|#|mailto:)/.test(src.trim())
  return html
    .replace(/<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (all, a, src, b) => {
      if (!isLocal(src)) return all
      const code = findEmbedFile(folder, src)
      return code === undefined ? all : `<script${a}${b}>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`
    })
    .replace(/<link\b[^>]*?\bhref=["']([^"']+\.css)["'][^>]*>/gi, (all, href) => {
      if (!isLocal(href)) return all
      const css = findEmbedFile(folder, href)
      return css === undefined ? all : `<style>\n${css}\n</style>`
    })
    .replace(/\b(src|href)=["']([^"']+\.(?:png|jpe?g|webp|gif|svg))["']/gi, (all, attr, src) => {
      if (!isLocal(src)) return all
      const url = images[`${folder}/${src.trim().replace(/^\.\//, '')}`]
      return url ? `${attr}="${new URL(url, document.baseURI).href}"` : all
    })
}

// Скрипт, що повідомляє сайту висоту вставки, щоб віконце не мало прокрутки
const AUTO_HEIGHT = `<script>(function(){function s(){parent.postMessage({careerEmbedHeight:Math.ceil(document.documentElement.getBoundingClientRect().height)},'*')}addEventListener('load',s);if(window.ResizeObserver)new ResizeObserver(s).observe(document.documentElement);s();setTimeout(s,500);setTimeout(s,2000)})()</script>`
const BASE_STYLE = `<style>html,body{margin:0;padding:0}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;line-height:1.5;color:#1f2933;padding:4px}img,video,iframe{max-width:100%}</style>`

function embedError(text: string) {
  return `<div class="embed embed--error">⚠️ ${escapeAttr(text)}</div>\n`
}

/** Перетворює вміст блоку ```вставка на iframe */
function renderEmbed(folder: string, text: string) {
  const lines = text.split('\n')
  const opts: Record<string, string> = {}
  while (lines.length) {
    const m = lines[0].match(/^\s*([A-Za-zА-Яа-яІіЇїЄєҐґ]+)\s*:\s*(.+?)\s*$/)
    const key = m && EMBED_OPTIONS[m[1].toLowerCase()]
    if (!key) break
    opts[key] = m[2]
    lines.shift()
  }
  let code = lines.join('\n').trim()
  if (opts.file) {
    const file = findEmbedFile(folder, opts.file)
    if (file === undefined) return embedError(`Вставка: не знайдено файл «${opts.file}» у теці сторінки.`)
    code = opts.file.toLowerCase().endsWith('.js') ? `${code}\n<script>\n${file.replace(/<\/script/gi, '<\\/script')}\n</script>` : `${file}\n${code}`
  }
  if (!code) return embedError('Вставка порожня: допишіть HTML-код або рядок «файл: назва.html».')

  const height = opts.height?.match(/^\d+/)?.[0]
  const title = opts.title || 'Інтерактивна вставка'
  const doc = `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${BASE_STYLE}</head><body>\n${inlineLocalFiles(folder, code)}\n${height ? '' : AUTO_HEIGHT}</body></html>`
  const style = `height:${height ?? 150}px`
  return `<div class="embed"><iframe class="embed__frame${height ? '' : ' embed__frame--auto'}" title="${escapeAttr(title)}" style="${style}" loading="lazy" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads" allow="fullscreen; clipboard-write; autoplay; encrypted-media" srcdoc="${escapeAttr(doc)}"></iframe></div>\n`
}

function render(folder: string, body: string) {
  const md = new Marked({
    gfm: true,
    breaks: true,
    walkTokens(token) {
      if (token.type === 'image') {
        const img = token as Tokens.Image
        img.href = resolveImage(folder, img.href)
      }
    },
    renderer: {
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens)
        const external = /^https?:/.test(href)
        const t = title ? ` title="${title}"` : ''
        const target = external ? ' target="_blank" rel="noopener"' : ''
        return `<a href="${href}"${t}${target}>${text}</a>`
      },
      code(token) {
        const lang = (token.lang || '').trim().split(/\s+/)[0].toLowerCase()
        if (EMBED_LANGS.includes(lang)) return renderEmbed(folder, token.text)
        return false // звичайний блок коду
      },
      table(token) {
        // стандартна таблиця, обгорнута в блок, що прокручується на телефоні
        return `<div class="table-wrap">${Renderer.prototype.table.call(this, token)}</div>`
      },
    },
  })
  return md.parse(embedVideos(body), { async: false }) as string
}

function load(): ContentPage[] {
  const list: ContentPage[] = []
  for (const [path, raw] of Object.entries(texts)) {
    const m = path.match(/content\/pages\/([^/]+)\/([^/]+)\.md$/)
    if (!m) continue // файли глибше або поза теками розділів пропускаються
    const [, section, id] = m
    if (id.startsWith('_')) continue // чернетки й шаблони: _шаблон.md
    const folder = `../content/pages/${section}`
    const { meta, body } = parseFrontMatter(raw)
    const heading = body.match(/^#\s+(.+)$/m)
    const title = meta.title || meta['назва'] || heading?.[1].trim() || id
    // Якщо в тексті є заголовок «# …» такий самий, як назва, не повторюємо його
    const cleanBody = heading && heading[1].trim() === title ? body.replace(heading[0], '') : body
    const image = meta.image || meta['малюнок']
    const order = Number(meta.order ?? meta['порядок'])
    list.push({
      section,
      id,
      title,
      description: meta.description || meta['опис'] || '',
      order: Number.isFinite(order) ? order : 1000,
      image: image ? resolveImage(folder, image) : undefined,
      hidden: /^(true|так|yes)$/i.test(meta.hidden || meta['приховати'] || ''),
      html: render(folder, cleanBody),
    })
  }
  return list.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'uk'))
}

export const contentPages = load()

export function pagesOf(section: string) {
  return contentPages.filter((p) => p.section === section && !p.hidden)
}

export function findPage(section: string | undefined, id: string | undefined) {
  return contentPages.find((p) => p.section === section && p.id === id)
}
