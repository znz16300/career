import { useState } from 'react'
import { eventMedia, formatDate, type MediaItem, type SiteEvent } from '../events'
import Lightbox from './Lightbox'

/** Ключ, за яким запам'ятовуємо, яка подія розгорнута. */
export const eventKey = (e: SiteEvent) => `${e.date}|${e.title}`

interface Props {
  events: SiteEvent[]
  past?: boolean
  /** Ключ розгорнутої події. Якщо не передано, список сам пам'ятає розгорнуту подію. */
  openKey?: string | null
  onOpenChange?: (key: string | null) => void
}

/** Скільки мініатюр показувати у згорнутій події. */
const PREVIEW = 4
/** Текст, довший за це, у згорнутому вигляді обрізається. */
const LONG_TEXT = 220

/** Ховає мініатюру, яку не вдалося завантажити (наприклад, файл на Диску закритий). */
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const tile = e.currentTarget.closest('button')
  if (tile) tile.style.display = 'none'
}

function MediaStrip({ media, limit, onPick }: { media: MediaItem[]; limit?: number; onPick: (i: number) => void }) {
  const shown = limit ? media.slice(0, limit) : media
  const rest = media.length - shown.length
  return (
    <div className="event__media">
      {shown.map((m, i) => (
        <button key={m.url} type="button" className="event__tile" onClick={() => onPick(i)} aria-label={m.kind === 'video' ? 'Переглянути відео' : 'Переглянути фото'}>
          {m.thumb ? (
            <img src={m.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={hideBroken} />
          ) : (
            <span className="event__tile-empty" />
          )}
          {m.kind === 'video' && <span className="event__play" aria-hidden>▶</span>}
          {rest > 0 && i === shown.length - 1 && <span className="event__more-count">+{rest}</span>}
        </button>
      ))}
    </div>
  )
}

export default function EventList({ events, past = false, openKey, onOpenChange }: Props) {
  const [ownOpen, setOwnOpen] = useState<string | null>(null)
  const open = openKey !== undefined ? openKey : ownOpen
  const setOpen = onOpenChange ?? setOwnOpen
  const [viewer, setViewer] = useState<{ event: SiteEvent; index: number } | null>(null)

  return (
    <>
      <ul className={`events ${past ? 'events--past' : ''}`}>
        {events.map((e) => {
          const key = eventKey(e)
          const expanded = open === key
          const media = eventMedia(e)
          const collapsible = (e.description?.length ?? 0) > LONG_TEXT || media.length > PREVIEW
          return (
            <li key={key} className={`event ${expanded ? 'event--open' : ''}`}>
              <div className="event__date">
                {e.date ? (
                  <>
                    <span className="event__day">{Number(e.date.slice(8, 10))}</span>
                    <span className="event__month">{formatDate(e.date).split(' ')[1]}</span>
                  </>
                ) : (
                  <span className="event__day">?</span>
                )}
              </div>
              <div className="event__body">
                <h3 className="event__title">{e.title}</h3>
                <p className="event__meta">
                  {formatDate(e.date)}
                  {e.time && <> · {e.time}</>}
                  {e.place && <> · {e.place}</>}
                </p>
                {e.description && (
                  <p className={`event__text ${collapsible && !expanded ? 'event__text--clamp' : ''}`}>{e.description}</p>
                )}
                {media.length > 0 && (
                  <MediaStrip
                    media={media}
                    limit={expanded ? undefined : PREVIEW}
                    onPick={(index) => setViewer({ event: e, index })}
                  />
                )}
                <div className="event__actions">
                  {collapsible && (
                    <button
                      type="button"
                      className="event__toggle"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : key)}
                    >
                      {expanded ? 'Бачити менше ▲' : 'Бачити більше ▼'}
                    </button>
                  )}
                  {e.link && (
                    <a className="event__link" href={e.link} target="_blank" rel="noreferrer">
                      Посилання →
                    </a>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {viewer && (
        <Lightbox
          items={eventMedia(viewer.event)}
          index={viewer.index}
          title={viewer.event.title}
          onIndex={(index) => setViewer({ ...viewer, index })}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  )
}
