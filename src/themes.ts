export interface Theme {
  id: string
  name: string
  description: string
  /** Колір кружечка в перемикачі */
  swatch: string
}

// Порядок тут = порядок у списку тем. Перша тема — типова.
export const themes: Theme[] = [
  { id: 'paper', name: 'Папір', description: 'Чорно-біла, за логотипом ліцею', swatch: '#161616' },
  { id: 'lake', name: 'Озеро', description: 'Синя', swatch: '#1f4e79' },
  { id: 'reed', name: 'Очерет', description: 'Зелена', swatch: '#2f5d3a' },
  { id: 'wave', name: 'Хвиля', description: 'Бірюзова', swatch: '#0f6b6b' },
  { id: 'dawn', name: 'Світанок', description: 'Теракотова', swatch: '#b4532a' },
  { id: 'sand', name: 'Пісок', description: 'Бурштинова', swatch: '#8a5a0b' },
  { id: 'lavender', name: 'Лаванда', description: 'Фіолетова', swatch: '#5b4b8a' },
  { id: 'night', name: 'Ніч', description: 'Темна', swatch: 'linear-gradient(135deg, #121212 50%, #ece8df 50%)' },
  { id: 'dusk', name: 'Сутінки', description: 'Темно-синя', swatch: 'linear-gradient(135deg, #0b1626 50%, #8cc4ff 50%)' },
  { id: 'contrast', name: 'Контраст', description: 'Висока контрастність для людей зі слабким зором', swatch: 'linear-gradient(135deg, #000000 50%, #ffd400 50%)' },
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
