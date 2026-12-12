import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { applyTheme, themes } from '../themes'

export default function ThemeSwitcher() {
  const [current, setCurrent] = useState(
    () => document.documentElement.dataset.theme ?? themes[0].id,
  )
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const active = themes.find((t) => t.id === current) ?? themes[0]

  // Закривати список кліком поза ним або клавішею Esc
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="theme-switcher" ref={ref}>
      <button
        type="button"
        className="theme-switcher__toggle"
        aria-haspopup="true"
        aria-expanded={open}
        title="Змінити тему"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="theme-switcher__swatch" style={{ '--swatch': active.swatch } as CSSProperties} />
        <span className="theme-switcher__label">Тема</span>
      </button>
      {open && (
        <ul className="theme-switcher__list" role="menu" aria-label="Тема сайту">
          {themes.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={current === t.id}
                className="theme-switcher__item"
                onClick={() => {
                  applyTheme(t.id)
                  setCurrent(t.id)
                  setOpen(false)
                }}
              >
                <span className="theme-switcher__swatch" style={{ '--swatch': t.swatch } as CSSProperties} />
                <span>
                  <span className="theme-switcher__name">{t.name}</span>
                  <span className="theme-switcher__desc">{t.description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
