import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MediaItem } from '../events'

interface Props {
  items: MediaItem[]
  index: number
  title: string
  onIndex: (i: number) => void
  onClose: () => void
}

/**
 * Слайдер на весь екран: фото й відео стоять у ряд і плавно їдуть
 * вліво/вправо від кнопок ‹ ›, клавіш ← → або свайпу (стрічка йде за пальцем).
 */
export default function Lightbox({ items, index, title, onIndex, onClose }: Props) {
  const count = items.length
  const go = (step: number) => onIndex((index + step + count) % count)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  // Свайп: звідки почали і наскільки зсунули стрічку зараз (у пікселях).
  const drag = useRef<{ x: number; y: number; id: number } | null>(null)
  const [dx, setDx] = useState(0)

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

  const onPointerDown = (e: React.PointerEvent) => {
    if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    const moved = e.clientX - drag.current.x
    if (Math.abs(moved) > 5) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDx(moved)
  }
  const endDrag = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    const width = viewport.current?.clientWidth ?? window.innerWidth
    const moved = e.clientX - drag.current.x
    drag.current = null
    setDx(0)
    if (Math.abs(moved) > Math.min(80, width * 0.15)) go(moved < 0 ? 1 : -1)
  }

  const dragging = dx !== 0
  const item = items[index]
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <button ref={closeBtn} className="lightbox__close" onClick={onClose} aria-label="Закрити">
        ✕
      </button>
      <div
        ref={viewport}
        className="lightbox__viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className={`lightbox__track ${dragging ? 'lightbox__track--drag' : ''}`}
          style={{ transform: `translateX(calc(${-index * 100}% + ${dx}px))` }}
        >
          {items.map((m, i) => (
            <div
              key={`${m.url}-${i}`}
              className="lightbox__slide"
              aria-hidden={i !== index}
              onClick={(e) => !dragging && e.target === e.currentTarget && onClose()}
            >
              {m.kind === 'photo' ? (
                // Завантажуємо поточне фото й сусідні, решту — коли до них догорнуть.
                Math.abs(i - index) <= 1 || Math.abs(i - index) === count - 1 ? (
                  <img className="lightbox__img" src={m.src} alt="" draggable={false} referrerPolicy="no-referrer" />
                ) : null
              ) : i === index && m.src ? (
                // Відео вбудовуємо лише на поточному слайді: при гортанні воно зупиняється.
                <div className="lightbox__video">
                  <iframe src={m.src} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
                </div>
              ) : m.src ? (
                m.thumb && <img className="lightbox__img" src={m.thumb} alt="" draggable={false} referrerPolicy="no-referrer" />
              ) : (
                <a className="btn btn--primary" href={m.url} target="_blank" rel="noreferrer">
                  Відкрити відео →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
      {count > 1 && (
        <>
          <button className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Попереднє">
            ‹
          </button>
          <button className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Наступне">
            ›
          </button>
          <div className="lightbox__dots" aria-hidden>
            {items.map((m, i) => (
              <button key={`${m.url}-${i}`} className={`lightbox__dot ${i === index ? 'lightbox__dot--on' : ''}`} onClick={() => onIndex(i)} tabIndex={-1} />
            ))}
          </div>
        </>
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
