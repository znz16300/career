import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EventList from '../components/EventList'
import Pagination from '../components/Pagination'
import { eventsConfig } from '../events'
import { site } from '../site'
import { useEvents } from '../useEvents'

/** Скільки минулих подій на одній сторінці. */
const PAST_PER_PAGE = 10

export default function EventsPage() {
  const section = site.sections.find((s) => s.id === 'events')
  const { loading, upcoming, past } = useEvents()
  // Одна розгорнута подія на всю сторінку: відкриття іншої згортає попередню.
  const [openKey, setOpenKey] = useState<string | null>(null)
  const formUrl = eventsConfig.googleFormUrl?.trim()

  // Минулі події — сторінками по PAST_PER_PAGE. Номер сторінки в адресі (…/events?page=2),
  // тож кнопка «Назад» у браузері й посилання на сторінку працюють.
  const [params, setParams] = useSearchParams()
  const pastHeading = useRef<HTMLHeadingElement>(null)
  const pages = Math.max(1, Math.ceil(past.length / PAST_PER_PAGE))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const pastOnPage = past.slice((page - 1) * PAST_PER_PAGE, page * PAST_PER_PAGE)
  const goToPage = (p: number) => {
    setParams(p > 1 ? { page: String(p) } : {})
    setOpenKey(null)
    pastHeading.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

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
          <h2 ref={pastHeading} className="events__heading">
            Минулі{pages > 1 && <span className="events__count"> · сторінка {page} з {pages}</span>}
          </h2>
          <EventList events={pastOnPage} past openKey={openKey} onOpenChange={setOpenKey} />
          <Pagination page={page} pages={pages} onPage={goToPage} />
        </>
      )}
    </section>
  )
}
