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

export interface SiteConfig {
  schoolName: string
  siteTitle: string
  heroTitle: string
  heroText: string
  heroImage?: string
  sections: Section[]
  steps: Step[]
  contacts: string
}

export const site: SiteConfig = data
