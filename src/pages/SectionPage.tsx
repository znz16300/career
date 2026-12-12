import { Link, useParams } from 'react-router-dom'
import { site } from '../site'
import NotFoundPage from './NotFoundPage'

// Тимчасова сторінка розділу. На наступному кроці тут з'явиться список
// матеріалів, які автоматично збиратимуться з теки content/.
export default function SectionPage() {
  const { sectionId } = useParams()
  const section = site.sections.find((s) => s.id === sectionId)
  if (!section) return <NotFoundPage />

  return (
    <section className="container block">
      <p className="breadcrumbs">
        <Link to="/">Головна</Link> / {section.title}
      </p>
      <h1 className="block__title">
        <span aria-hidden>{section.icon}</span> {section.title}
      </h1>
      <p>{section.text}</p>
      <div className="notice">Матеріали цього розділу скоро з'являться.</div>
    </section>
  )
}
