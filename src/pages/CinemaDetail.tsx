import { motion } from 'framer-motion';
import { Clock, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ServiceList } from '../components/cinema/ServiceList';
import { DateRail } from '../components/sessions/DateRail';
import { SessionButton } from '../components/sessions/SessionButton';
import { movies } from '../data/movies';
import { useTitle } from '../hooks/useTitle';
import { findCinema } from '../services/catalogService';
import { seatLayout, flatSeats } from '../services/seatService';
import { isOnSale, sessionsForDay } from '../services/sessionService';
import type { Session } from '../types';
import { upcomingDates } from '../utils/date';
import NotFound from './NotFound';

export default function CinemaDetail() {
  const { cinemaId } = useParams();
  const cinema = findCinema(cinemaId);
  const navigate = useNavigate();
  const [date, setDate] = useState(() => upcomingDates(2).find((d) => sessionsForDay(cinemaId ?? '', d).some((s) => isOnSale(s))) ?? upcomingDates(1)[0]!);
  const [photo, setPhoto] = useState(0);
  useTitle(cinema?.name);
  if (!cinema) return <NotFound />;

  const sessions = sessionsForDay(cinema.id, date);
  const choose = (s: Session) => navigate(`/ingressos?filme=${s.movieId}&cinema=${s.cinemaId}&data=${s.date}&sessao=${s.id}`);
  const current = cinema.photos[photo]!;

  return (
    <>
      <div className="backdrop backdrop--cinema">
        <motion.img src={cinema.cover} alt="" initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.6, ease: [0.2, 0.7, 0.1, 1] }} width={1440} height={810} />
        <div className="backdrop__title wrap">
          <h1>{cinema.name}</h1>
        </div>
      </div>

      <div className="wrap unit">
        <section className="unit__intro">
          <p className="lead">{cinema.description}</p>
          <ul className="contact">
            <li>
              <MapPin size={16} aria-hidden />
              {cinema.address}, {cinema.neighborhood}, {cinema.city}
            </li>
            <li>
              <Clock size={16} aria-hidden />
              {cinema.opening}
            </li>
            <li>
              <Phone size={16} aria-hidden />
              {cinema.phone} (fictício)
            </li>
          </ul>
        </section>

        <section className="gallery" aria-label="Fotografias">
          <figure>
            <motion.img key={current.src} src={current.src} alt={current.caption} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} width={1440} height={810} />
            <figcaption>{current.caption}</figcaption>
          </figure>
          <div className="gallery__thumbs">
            {cinema.photos.map((p, i) => (
              <button type="button" key={p.caption} aria-pressed={i === photo} aria-label={p.caption} onClick={() => setPhoto(i)}>
                <img src={p.src} alt="" loading="lazy" width={240} height={135} />
              </button>
            ))}
          </div>
        </section>

        <section className="unit__facts">
          <div>
            <h2>Salas</h2>
            <ul className="rooms">
              {cinema.rooms.map((r) => (
                <li key={r.id}>
                  <h3>{r.name}</h3>
                  <p>
                    {flatSeats(seatLayout(r.kind)).length} lugares. {r.formats.join(' e ')}.
                  </p>
                  <p className="muted">{r.features.join(', ')}.</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Serviços</h2>
            <ServiceList cinema={cinema} />
            <h2>Experiências</h2>
            <ul className="plain">
              {cinema.experiences.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="showtimes" aria-labelledby="times-title">
          <h2 id="times-title">Horários</h2>
          <DateRail value={date} onChange={setDate} />
          {movies
            .filter((m) => sessions.some((s) => s.movieId === m.id))
            .map((m) => (
              <div key={m.id} className="showtimes__cinema">
                <div className="showtimes__movie">
                  <img src={m.poster} alt="" loading="lazy" width={72} height={108} />
                  <h3>{m.title}</h3>
                </div>
                <div className="session-grid">
                  {sessions
                    .filter((s) => s.movieId === m.id)
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((s) => (
                      <SessionButton key={s.id} session={s} onSelect={choose} />
                    ))}
                </div>
              </div>
            ))}
        </section>
      </div>
    </>
  );
}
