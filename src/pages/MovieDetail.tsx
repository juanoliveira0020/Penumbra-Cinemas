import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Availability, FavoriteButton, Formats, MovieFacts, premiereDate } from '../components/movies/MovieBits';
import { TrailerModal } from '../components/movies/TrailerModal';
import { DateRail } from '../components/sessions/DateRail';
import { SessionButton } from '../components/sessions/SessionButton';
import { Button, ButtonLink } from '../components/ui/Button';
import { cinemas, cities } from '../data/cinemas';
import { useTitle } from '../hooks/useTitle';
import { findMovie } from '../services/catalogService';
import { firstAvailableDate, isOnSale, movieSessions } from '../services/sessionService';
import { useProfile } from '../store/profileStore';
import type { Movie, Session } from '../types';
import { longDate } from '../utils/format';
import NotFound from './NotFound';

function Showtimes({ movie }: { movie: Movie }) {
  const navigate = useNavigate();
  const preferred = useProfile((s) => s.city);
  const [city, setCity] = useState(preferred);
  const [date, setDate] = useState(() => firstAvailableDate(movie.id));
  const local = cinemas.filter((c) => c.city === city);
  const open = (d: string) => local.some((c) => movieSessions(movie.id, c.id, d).some((s) => isOnSale(s)));
  const choose = (s: Session) => navigate(`/ingressos?filme=${movie.id}&cinema=${s.cinemaId}&data=${s.date}&sessao=${s.id}`);

  return (
    <section className="showtimes wrap" id="sessoes" aria-labelledby="sessions-title">
      <h2 id="sessions-title">Cinemas e sessões</h2>
      <div className="chips" role="group" aria-label="Cidade">
        {cities.map((c) => (
          <button type="button" key={c} aria-pressed={c === city} onClick={() => setCity(c)}>
            {c}
          </button>
        ))}
      </div>
      <DateRail value={date} onChange={setDate} isAvailable={open} />
      {local.map((cinema) => {
        const sessions = movieSessions(movie.id, cinema.id, date);
        return (
          <div key={cinema.id} className="showtimes__cinema">
            <div>
              <h3>{cinema.name}</h3>
              <p>
                {cinema.address}, {cinema.neighborhood}
              </p>
            </div>
            {sessions.length ? (
              <div className="session-grid">
                {sessions.map((s) => (
                  <SessionButton key={s.id} session={s} onSelect={choose} />
                ))}
              </div>
            ) : (
              <p className="muted">Sem sessões deste filme em {longDate(date)}. Experimente outro dia.</p>
            )}
          </div>
        );
      })}
    </section>
  );
}

export default function MovieDetail() {
  const { movieId } = useParams();
  const movie = findMovie(movieId);
  const [trailer, setTrailer] = useState(false);
  useTitle(movie?.title);
  if (!movie) return <NotFound />;

  return (
    <>
      <div className="backdrop">
        <motion.img src={movie.backdrop} alt="" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.2, 0.7, 0.1, 1] }} width={1440} height={810} />
        <button type="button" className="backdrop__play" onClick={() => setTrailer(true)}>
          <span>
            <Play size={22} aria-hidden fill="currentColor" />
          </span>
          Assistir ao teaser
        </button>
      </div>
      <div className="detail wrap">
        <div className="detail__poster">
          <img src={movie.poster} alt={`Pôster de ${movie.title}`} width={720} height={1080} />
        </div>
        <div className="detail__text">
          <h1>{movie.title}</h1>
          <p className="tagline">{movie.tagline}</p>
          <MovieFacts movie={movie} />
          <p className="detail__synopsis">{movie.synopsis}</p>
          <Availability movie={movie} />
          <div className="actions">
            {movie.status === 'now' ? (
              <ButtonLink to={`/ingressos?filme=${movie.id}`}>Comprar ingressos</ButtonLink>
            ) : (
              <p className="notice">Vendas abrem perto da estreia, em {longDate(premiereDate(movie))}.</p>
            )}
            <Button variant="ghost" onClick={() => setTrailer(true)}>
              Ver teaser
            </Button>
            <FavoriteButton movie={movie} />
          </div>
        </div>
        <dl className="credits">
          <div>
            <dt>Direção</dt>
            <dd>{movie.director}</dd>
          </div>
          <div className="credits__cast">
            <dt>Elenco</dt>
            {movie.cast.map((c) => (
              <dd key={c.name}>
                {c.name} <span>{c.role}</span>
              </dd>
            ))}
          </div>
          <div>
            <dt>Origem</dt>
            <dd>
              {movie.country}, {movie.year}
            </dd>
          </div>
          <div>
            <dt>Idiomas</dt>
            <dd>{movie.languages.join(', ')}</dd>
          </div>
          <div>
            <dt>Formatos disponíveis</dt>
            <dd>
              <Formats movie={movie} />
            </dd>
          </div>
        </dl>
      </div>
      {movie.status === 'now' && <Showtimes key={movie.id} movie={movie} />}
      {trailer && <TrailerModal movie={movie} onClose={() => setTrailer(false)} />}
    </>
  );
}
