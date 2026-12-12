import { Link, useParams } from 'react-router-dom'
import { site } from '../site'
import { pagesOf } from '../contentPages'
import NotFoundPage from './NotFoundPage'
import Illustration from '../components/Illustration'

// Сторінка розділу: шапка з content/site.json і картки всіх сторінок
// з теки content/pages/<id розділу>/
export default function SectionPage() {
  const { sectionId } = useParams()
  const section = site.sections.find((s) => s.id === sectionId)
  if (!section) return <NotFoundPage />
  const pages = pagesOf(section.id)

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
      {pages.length === 0 ? (
        <div className="notice">Матеріали цього розділу скоро з'являться.</div>
      ) : (
        <div className="cards cards--pages">
          {pages.map((p, i) => (
            <Link
              key={p.id}
              to={`/${section.id}/${p.id}`}
              className="card reveal"
              style={{ animationDelay: `${100 + i * 60}ms` }}
            >
              {p.image && <img className="card__cover" src={p.image} alt="" loading="lazy" />}
              <h3 className="card__title">{p.title}</h3>
              {p.description && <p className="card__text">{p.description}</p>}
              <span className="card__more">Читати →</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
