import { Link } from 'react-router-dom'
import { site } from '../site'
import UpcomingEvents from '../components/UpcomingEvents'

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero__wrap">
        <div className="hero__inner">
          <p className="hero__eyebrow">{site.schoolName} · профорієнтація</p>
          <h1 className="hero__title">{site.heroTitle}</h1>
          <p className="hero__text">{site.heroText}</p>
          <div className="hero__actions">
            <Link to={`/${site.sections[0].id}`} className="btn btn--primary">
              Почати з тестів
            </Link>
            <Link to={`/${site.sections[1].id}`} className="btn btn--ghost">
              Переглянути професії
            </Link>
          </div>
        </div>
          <img className="hero__logo" src="./logo.svg" alt={site.schoolName} />
        </div>
      </section>

      <section className="container block">
        <h2 className="block__title">Розділи сайту</h2>
        <div className="cards">
          {site.sections.map((s) => (
            <Link key={s.id} to={`/${s.id}`} className="card">
              <span className="card__icon" aria-hidden>{s.icon}</span>
              <h3 className="card__title">{s.title}</h3>
              <p className="card__text">{s.text}</p>
              <span className="card__more">Перейти →</span>
            </Link>
          ))}
        </div>
      </section>

      <UpcomingEvents />

      <section className="container block">
        <h2 className="block__title">Як обрати професію: три кроки</h2>
        <ol className="steps">
          {site.steps.map((step, i) => (
            <li key={step.title} className="step">
              <span className="step__num">{i + 1}</span>
              <div>
                <h3 className="step__title">{step.title}</h3>
                <p className="step__text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
