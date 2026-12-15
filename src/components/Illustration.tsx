import { useEffect, useState, type CSSProperties } from 'react'

interface Props {
  src: string
  className?: string
  label?: string
}

// Кольорові SVG (назва закінчується на .color.svg) вставляються в сторінку як є:
// так усередині малюнка працюють змінні теми (--ill-*, currentColor).
const isColored = (src: string) => src.endsWith('.color.svg')
const cache = new Map<string, Promise<string>>()
function loadSvg(src: string) {
  if (!cache.has(src)) cache.set(src, fetch(`./${src}`).then((r) => (r.ok ? r.text() : '')))
  return cache.get(src)!
}

// Малюнок-контур, який фарбується в кольори поточної теми.
// Підходять SVG або PNG з прозорим тлом: колір береться з CSS (background).
export default function Illustration({ src, className = '', label }: Props) {
  const colored = isColored(src)
  const [svg, setSvg] = useState('')

  useEffect(() => {
    if (!colored) return
    let alive = true
    loadSvg(src).then((text) => alive && setSvg(text))
    return () => {
      alive = false
    }
  }, [src, colored])

  const a11y = { role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true }

  if (colored) {
    return <span className={`illus illus--color ${className}`} {...a11y} dangerouslySetInnerHTML={{ __html: svg }} />
  }

  return (
    <span
      className={`illus ${className}`}
      // mask-image задаємо прямо в style: так адреса рахується від сторінки, а не від файлу CSS
      style={{ maskImage: `url("./${src}")`, WebkitMaskImage: `url("./${src}")` } as CSSProperties}
      {...a11y}
    />
  )
}
