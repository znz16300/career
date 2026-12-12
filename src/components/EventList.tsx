import { formatDate, photoSrc, videoEmbed, type SiteEvent } from '../events'

interface Props {
  events: SiteEvent[]
  past?: boolean
  /** Короткий вигляд для головної: обрізаний текст, до 3 фото, без відео. */
  compact?: boolean
}

/** Ховає фото, яке не вдалося завантажити (наприклад, файл на Диску закритий). */
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const link = e.currentTarget.closest('a')
  ;(link ?? e.currentTarget).style.display = 'none'
}

export default function EventList({ events, past = false, compact = false }: Props) {
  return (
    <ul className={`events ${past ? 'events--past' : ''} ${compact ? 'events--compact' : ''}`}>
      {events.map((e, i) => {
        const photos = compact ? e.photos?.slice(0, 3) : e.photos
        return (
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
              {photos && (
                <div className="event__photos">
                  {photos.map((url) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      <img src={photoSrc(url, 600)} alt="" loading="lazy" referrerPolicy="no-referrer" onError={hideBroken} />
                    </a>
                  ))}
                </div>
              )}
              {!compact &&
                e.videos?.map((url) => {
                  const src = videoEmbed(url)
                  return src ? (
                    <div key={url} className="event__video">
                      <iframe src={src} title={e.title} allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
                    </div>
                  ) : (
                    <a key={url} className="event__link" href={url} target="_blank" rel="noreferrer">
                      Переглянути відео →
                    </a>
                  )
                })}
              {e.link && (
                <a className="event__link" href={e.link} target="_blank" rel="noreferrer">
                  Детальніше →
                </a>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
