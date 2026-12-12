import { useState } from 'react'
import { Link } from 'react-router-dom'
import EventList from '../components/EventList'
import { eventsConfig } from '../events'
import { site } from '../site'
import { useEvents } from '../useEvents'

export default function EventsPage() {
  const section = site.sections.find((s) => s.id === 'events')
  const { loading, upcoming, past } = useEvents()
  // Одна розгорнута подія на всю сторінку: відкриття іншої згортає попередню.
  const [openKey, setOpenKey] = useState<string | null>(null)
  const formUrl = eventsConfig.googleFormUrl?.trim()

  return (
    <section className="container block">
      <p className="breadcrumbs">
        <Link to="/">Головна</Link> / {section?.title ?? 'Події'}
      </p>
      <div className="events-head">
        <h1 className="block__title">
          <span aria-hidden>{section?.icon ?? '📅'}</span> {section?.title ?? 'Події'}
        </h1>
        {formUrl && (
          <a className="btn btn--dark" href={formUrl} target="_blank" rel="noreferrer">
            + Запропонувати подію
          </a>
        )}
      </div>
      {section && <p>{section.text}</p>}

      <h2 className="events__heading">Найближчі</h2>
      {loading ? (
        <p className="notice">Завантаження подій…</p>
      ) : upcoming.length ? (
        <EventList events={upcoming} openKey={openKey} onOpenChange={setOpenKey} />
      ) : (
        <p className="notice">Наразі запланованих подій немає. Зазирніть сюди пізніше!</p>
      )}

      {past.length > 0 && (
        <>
          <h2 className="events__heading">Минулі</h2>
          <EventList events={past} past openKey={openKey} onOpenChange={setOpenKey} />
        </>
      )}
    </section>
  )
}
