import { Link } from 'react-router-dom'
import EventList from './EventList'
import { useEvents } from '../useEvents'

/** Блок «Найближчі події» для головної сторінки: до трьох подій, або нічого, якщо їх немає. */
export default function UpcomingEvents() {
  const { upcoming } = useEvents()
  if (!upcoming.length) return null
  return (
    <section className="container block">
      <h2 className="block__title">Найближчі події</h2>
      <EventList events={upcoming.slice(0, 3)} compact />
      <Link to="/events" className="card__more">
        Усі події →
      </Link>
    </section>
  )
}
