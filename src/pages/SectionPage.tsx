import { Link, useParams } from 'react-router-dom'
import { site } from '../site'
import NotFoundPage from './NotFoundPage'
import Illustration from '../components/Illustration'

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
      <div className="section-head">
        <div>
          <h1 className="block__title">{section.title}</h1>
          <p>{section.text}</p>
        </div>
        {section.image && <Illustration src={section.image} className="section-head__art" />}
      </div>
      <div className="notice">Матеріали цього розділу скоро з'являться.</div>
    </section>
  )
}
