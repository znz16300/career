export interface Theme {
  id: string
  name: string
  /** Колір кружечка в перемикачі */
  swatch: string
}

// Порядок тут = порядок кнопок у перемикачі. Перша тема — типова.
export const themes: Theme[] = [
  { id: 'paper', name: 'Папір', swatch: '#161616' },
  { id: 'night', name: 'Ніч', swatch: 'linear-gradient(135deg, #121212 50%, #ece8df 50%)' },
  { id: 'lake', name: 'Озеро', swatch: '#1f4e79' },
  { id: 'reed', name: 'Очерет', swatch: '#2f5d3a' },
]

export const THEME_STORAGE_KEY = 'career-theme'

export function applyTheme(id: string) {
  document.documentElement.dataset.theme = id
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id)
  } catch {
    /* приватний режим браузера: просто не запам'ятовуємо */
  }
}
