import { useState, type CSSProperties } from 'react'
import { applyTheme, themes } from '../themes'

export default function ThemeSwitcher() {
  const [current, setCurrent] = useState(
    () => document.documentElement.dataset.theme ?? themes[0].id,
  )

  return (
    <div className="theme-switcher" role="group" aria-label="Тема сайту">
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          className="theme-switcher__btn"
          style={{ '--swatch': t.swatch } as CSSProperties}
          aria-pressed={current === t.id}
          aria-label={`Тема «${t.name}»`}
          title={t.name}
          onClick={() => {
            applyTheme(t.id)
            setCurrent(t.id)
          }}
        />
      ))}
    </div>
  )
}
