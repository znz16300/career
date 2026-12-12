import { useEffect, useState } from 'react'
import { loadEvents, todayIso, type SiteEvent } from './events'

/** Завантажує події й ділить їх на майбутні (від найближчої) та минулі (від найсвіжішої). */
export function useEvents() {
  const [events, setEvents] = useState<SiteEvent[] | null>(null)
  useEffect(() => {
    let alive = true
    loadEvents().then((list) => alive && setEvents(list))
    return () => {
      alive = false
    }
  }, [])
  const today = todayIso()
  return {
    loading: events === null,
    upcoming: (events ?? []).filter((e) => e.date >= today),
    past: (events ?? []).filter((e) => e.date < today).reverse(),
  }
}
