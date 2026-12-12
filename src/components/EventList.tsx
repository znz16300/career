import { formatDate, type SiteEvent } from '../events'

export default function EventList({ events, past = false }: { events: SiteEvent[]; past?: boolean }) {
  return (
    <ul className={`events ${past ? 'events--past' : ''}`}>
      {events.map((e, i) => (
        <li key={`${e.date}-${e.title}-${i}`} className="event">
          <div className="event__date">
            <span className="event__day">{Number(e.date.slice(8, 10))}</span>
            <span className="event__month">{formatDate(e.date).split(' ')[1]}</span>
          </div>
          <div className="event__body">
            <h3 className="event__title">{e.title}</h3>
            <p className="event__meta">
              {formatDate(e.date)}
              {e.time && <> · {e.time}</>}
              {e.place && <> · {e.place}</>}
            </p>
            {e.description && <p className="event__text">{e.description}</p>}
            {e.link && (
              <a className="event__link" href={e.link} target="_blank" rel="noreferrer">
                Детальніше →
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
