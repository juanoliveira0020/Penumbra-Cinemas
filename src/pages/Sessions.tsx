import { Check, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Progress } from '../components/checkout/Progress';
import { ServiceList } from '../components/cinema/ServiceList';
import { MovieFacts } from '../components/movies/MovieBits';
import { DateRail } from '../components/sessions/DateRail';
import { SessionButton } from '../components/sessions/SessionButton';
import { Button, ButtonLink } from '../components/ui/Button';
import { Loading } from '../components/ui/Feedback';
import { cinemas, cities } from '../data/cinemas';
import { useAsync } from '../hooks/useAsync';
import { useTitle } from '../hooks/useTitle';
import { catalog, findCinema, findMovie, findRoom } from '../services/catalogService';
import { firstAvailableDate, isOnSale, movieSessions } from '../services/sessionService';
import { useBooking } from '../store/bookingStore';
import { useProfile } from '../store/profileStore';
import type { Movie, Session } from '../types';
import { upcomingDates } from '../utils/date';
import { clock, longDate, money } from '../utils/format';

const periods = [
  { id: '', label: 'O dia todo', test: () => true },
  { id: 'tarde', label: 'Tarde', test: (t: string) => t < '18:00' },
  { id: 'noite', label: 'Noite', test: (t: string) => t >= '18:00' },
];

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function MoviePicker({ onPick }: { onPick: (movie: Movie) => void }) {
  const { data } = useAsync(catalog.movies);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const showing = data?.filter((m) => m.status === 'now') ?? [];
  const genres = [...new Set(showing.flatMap((m) => m.genres))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const list = showing.filter((m) => (!genre || m.genres.includes(genre)) && fold(m.title).includes(fold(query)));

  return (
    <>
      <div className="toolbar">
        <label className="search">
          <Search size={17} aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar filme em cartaz" aria-label="Buscar filme em cartaz" />
        </label>
        <label className="select">
          <span>Gênero</span>
          <select value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">Todos</option>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      {!data && <Loading />}
      {data && list.length === 0 && <p className="muted">Nenhum filme em cartaz com esse nome. Limpe a busca para ver todos.</p>}
      <div className="picker">
        {list.map((m) => (
          <button type="button" key={m.id} className="picker__item" onClick={() => onPick(m)} aria-label={`Escolher ${m.title}`}>
            <img src={m.poster} alt="" loading="lazy" width={240} height={360} />
            <span>{m.title}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export default function Sessions() {
  useTitle('Ingressos');
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const startSession = useBooking((s) => s.startSession);
  const preferredCity = useProfile((s) => s.city);

  const movie = findMovie(params.get('filme') ?? undefined);
  const movieOk = movie?.status === 'now' ? movie : undefined;
  const cinema = findCinema(params.get('cinema') ?? undefined);
  const [city, setCity] = useState(cinema?.city ?? preferredCity);
  const requestedDate = params.get('data');
  const date = requestedDate && upcomingDates(7).includes(requestedDate) ? requestedDate : movieOk ? firstAvailableDate(movieOk.id, cinema?.id) : upcomingDates(1)[0]!;

  const [language, setLanguage] = useState('');
  const [format, setFormat] = useState('');
  const [roomName, setRoomName] = useState('');
  const [period, setPeriod] = useState('');

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const all = movieOk && cinema ? movieSessions(movieOk.id, cinema.id, date) : [];
  const selected = all.find((s) => s.id === params.get('sessao') && isOnSale(s));
  const list = all.filter(
    (s) =>
      (!language || s.language === language) &&
      (!format || s.format === format) &&
      (!roomName || findRoom(s.cinemaId, s.roomId)?.name === roomName) &&
      periods.find((p) => p.id === period)!.test(s.time),
  );
  const options = (get: (s: Session) => string) => [...new Set(all.map(get))].sort();
  const step = !movieOk ? 0 : !cinema ? 1 : 2;

  const select = (label: string, value: string, set: (v: string) => void, values: string[]) => (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Todos</option>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );

  const proceed = () => {
    if (!selected) return;
    startSession(selected.id);
    navigate('/comprar/assentos');
  };

  return (
    <div className="flow wrap flow--sessions">
      <Progress current={step} />
      <h1>Ingressos</h1>

      <section className="stage" aria-labelledby="stage-movie">
        <h2 id="stage-movie">{movieOk ? 'Filme escolhido' : 'Qual filme?'}</h2>
        {movie && !movieOk && <p className="notice">{movie.title} ainda não está à venda. Escolha um filme em cartaz.</p>}
        {movieOk ? (
          <div className="chosen">
            <img src={movieOk.poster} alt="" width={96} height={144} />
            <div>
              <h3>{movieOk.title}</h3>
              <MovieFacts movie={movieOk} />
              <div className="actions">
                <Button variant="quiet" size="sm" onClick={() => update({ filme: null, sessao: null, data: null })}>
                  Trocar filme
                </Button>
                <ButtonLink to={`/filmes/${movieOk.id}`} variant="quiet" size="sm">
                  Ver detalhes
                </ButtonLink>
              </div>
            </div>
          </div>
        ) : (
          <MoviePicker onPick={(m) => update({ filme: m.id, sessao: null, data: null })} />
        )}
      </section>

      {movieOk && (
        <section className="stage" aria-labelledby="stage-cinema">
          <h2 id="stage-cinema">Onde você quer assistir?</h2>
          <div className="chips" role="group" aria-label="Cidade">
            {cities.map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={c === city}
                onClick={() => {
                  setCity(c);
                  if (cinema && cinema.city !== c) update({ cinema: null, sessao: null });
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="units" role="radiogroup" aria-label="Unidade">
            {cinemas
              .filter((c) => c.city === city)
              .map((c) => (
                <button type="button" role="radio" aria-checked={c.id === cinema?.id} key={c.id} className="unit-option" onClick={() => update({ cinema: c.id, sessao: null })}>
                  <img src={c.cover} alt="" loading="lazy" width={320} height={180} />
                  <span>
                    <strong>{c.name}</strong>
                    <span>
                      <MapPin size={14} aria-hidden />
                      {c.address}, {c.neighborhood}
                    </span>
                    <small>{c.opening}</small>
                  </span>
                  <i aria-hidden>{c.id === cinema?.id && <Check size={16} />}</i>
                </button>
              ))}
          </div>
          {cinema && cinema.city === city && (
            <div className="unit-info">
              <p>{cinema.description}</p>
              <ServiceList cinema={cinema} />
            </div>
          )}
        </section>
      )}

      {movieOk && cinema && (
        <section className="stage" aria-labelledby="stage-session">
          <h2 id="stage-session">Quando?</h2>
          <DateRail value={date} onChange={(d) => update({ data: d, sessao: null })} isAvailable={(d) => movieSessions(movieOk.id, cinema.id, d).some((s) => isOnSale(s))} />
          <div className="filters">
            {select('Idioma', language, setLanguage, options((s) => s.language))}
            {select('Formato', format, setFormat, options((s) => s.format))}
            {select('Sala', roomName, setRoomName, options((s) => findRoom(s.cinemaId, s.roomId)?.name ?? ''))}
            <label className="select">
              <span>Horário</span>
              <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                {periods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {list.length ? (
            <div className="session-grid">
              {list.map((s) => (
                <SessionButton key={s.id} session={s} selected={s.id === selected?.id} onSelect={(x) => update({ sessao: x.id, data: x.date })} />
              ))}
            </div>
          ) : (
            <p className="muted">
              {all.length ? 'Nenhuma sessão com esses filtros. Volte algum deles para "Todos".' : `Sem sessões em ${longDate(date)} nesta unidade. Escolha outro dia ou outra casa.`}
            </p>
          )}
          <p className="muted small">Valores da inteira. Antes das 17h custa menos e às quartas há 30% de desconto.</p>
        </section>
      )}

      {selected && movieOk && cinema && (
        <div className="dock">
          <div>
            <strong>
              {clock(selected.time)}, {longDate(selected.date)}
            </strong>
            <span>
              {findRoom(selected.cinemaId, selected.roomId)?.name}, {selected.format}, {money(selected.price)}
            </span>
          </div>
          <Button onClick={proceed}>Escolher assentos</Button>
        </div>
      )}
    </div>
  );
}
