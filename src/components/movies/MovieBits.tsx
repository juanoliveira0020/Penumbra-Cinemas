import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { countTodaySessions } from '../../services/sessionService';
import { useProfile } from '../../store/profileStore';
import { useUi } from '../../store/uiStore';
import type { Movie, Rating } from '../../types';
import { addDays, toISODate } from '../../utils/date';
import { duration, plural, shortDate } from '../../utils/format';
import { ButtonLink } from '../ui/Button';

export function RatingBadge({ rating }: { rating: Rating }) {
  const label = rating === 'L' ? 'Livre' : `Não recomendado para menores de ${rating} anos`;
  return (
    <span className={`rating rating--${rating}`} title={label} aria-label={label} role="img">
      {rating}
    </span>
  );
}

export function MovieFacts({ movie }: { movie: Movie }) {
  return (
    <ul className="facts">
      <li>
        <RatingBadge rating={movie.rating} />
      </li>
      <li>{movie.genres.join(', ')}</li>
      <li>{duration(movie.duration)}</li>
    </ul>
  );
}

export function Formats({ movie }: { movie: Movie }) {
  return (
    <ul className="formats" aria-label="Formatos">
      {movie.formats.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
}

export const premiereDate = (movie: Movie) => toISODate(addDays(new Date(), movie.premiereInDays ?? 0));

export function Availability({ movie }: { movie: Movie }) {
  if (movie.status === 'soon') return <p className="availability">Estreia em {shortDate(premiereDate(movie))}</p>;
  const today = countTodaySessions(movie.id);
  return (
    <p className={today ? 'availability availability--open' : 'availability'}>
      {today ? `${plural(today, 'sessão', 'sessões')} ainda hoje` : 'Próximas sessões a partir de amanhã'}
    </p>
  );
}

export function MovieActions({ movie, size = 'md' }: { movie: Movie; size?: 'md' | 'sm' }) {
  return (
    <div className="actions">
      {movie.status === 'now' && (
        <ButtonLink to={`/ingressos?filme=${movie.id}`} size={size}>
          Comprar ingressos
        </ButtonLink>
      )}
      <ButtonLink to={`/filmes/${movie.id}`} variant="ghost" size={size}>
        Ver detalhes
      </ButtonLink>
    </div>
  );
}

export function FavoriteButton({ movie }: { movie: Movie }) {
  const on = useProfile((s) => s.favorites.includes(movie.id));
  const toggle = useProfile((s) => s.toggleFavorite);
  const notify = useUi((s) => s.notify);
  return (
    <button
      type="button"
      className={on ? 'fav fav--on' : 'fav'}
      aria-pressed={on}
      onClick={() => {
        toggle(movie.id);
        notify(on ? `${movie.title} saiu da sua lista.` : `${movie.title} está na sua lista.`, 'success');
      }}
    >
      <Heart size={18} aria-hidden fill={on ? 'currentColor' : 'none'} />
      {on ? 'Na sua lista' : 'Guardar na lista'}
    </button>
  );
}

export function PosterLink({ movie, eager }: { movie: Movie; eager?: boolean }) {
  return (
    <Link to={`/filmes/${movie.id}`} className="poster" aria-label={`Detalhes de ${movie.title}`}>
      <img src={movie.poster} alt="" width={720} height={1080} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <span className="poster__title">{movie.title}</span>
    </Link>
  );
}
