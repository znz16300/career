import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { MediaItem } from '../events'

interface Props {
  items: MediaItem[]
  index: number
  title: string
  onIndex: (i: number) => void
  onClose: () => void
}

/** Карусель на весь екран: фото й відео, гортання стрілками, клавішами та свайпом. */
export default function Lightbox({ items, index, title, onIndex, onClose }: Props) {
  const count = items.length
  const go = (step: number) => onIndex((index + step + count) % count)
  const touchX = useRef<number | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const item = items[index]
  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <button ref={closeBtn} className="lightbox__close" onClick={onClose} aria-label="Закрити">
        ✕
      </button>
      {count > 1 && (
        <button className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Попереднє">
          ‹
        </button>
      )}
      <div className="lightbox__stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {item.kind === 'photo' ? (
          <img key={item.src} className="lightbox__img" src={item.src} alt="" referrerPolicy="no-referrer" />
        ) : item.src ? (
          <div className="lightbox__video">
            <iframe key={item.src} src={item.src} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          <a className="btn btn--primary" href={item.url} target="_blank" rel="noreferrer">
            Відкрити відео →
          </a>
        )}
      </div>
      {count > 1 && (
        <button className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Наступне">
          ›
        </button>
      )}
      <p className="lightbox__caption">
        {title} · {index + 1} / {count}
        {' · '}
        <a href={item.url} target="_blank" rel="noreferrer">
          оригінал
        </a>
      </p>
    </div>,
    document.body,
  )
}
