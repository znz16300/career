import data from '../content/site.json'

export interface Section {
  id: string
  icon: string
  title: string
  text: string
  /** Шлях до малюнка в теці public/, наприклад illustrations/self.svg */
  image?: string
}

export interface Step {
  title: string
  text: string
}

export interface HeroButton {
  text: string
  /** id розділу або адреса сторінки, наприклад "self" чи "professions/programist" */
  link: string
}

export interface SiteConfig {
  schoolName: string
  siteTitle: string
  heroTitle: string
  heroText: string
  heroImage?: string
  heroButtons: HeroButton[]
  sections: Section[]
  steps: Step[]
  contacts: string
}

// Файл редагують вручну, тож поля, яких бракує, отримують значення за замовчуванням,
// а не ламають збірку
const raw = data as unknown as Partial<SiteConfig>

export const site: SiteConfig = {
  schoolName: raw.schoolName ?? '',
  siteTitle: raw.siteTitle ?? '',
  heroTitle: raw.heroTitle ?? '',
  heroText: raw.heroText ?? '',
  heroImage: raw.heroImage,
  heroButtons: raw.heroButtons ?? [],
  sections: (raw.sections ?? [])
    .filter((s) => s && s.id)
    .map((s) => ({ ...s, icon: s.icon ?? '📄', title: s.title ?? s.id, text: s.text ?? '' })),
  steps: raw.steps ?? [],
  contacts: raw.contacts ?? '',
}
