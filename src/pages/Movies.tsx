import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Availability, Formats, MovieActions, MovieFacts, PosterLink } from '../components/movies/MovieBits';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Empty, Loading } from '../components/ui/Feedback';
import { useAsync } from '../hooks/useAsync';
import { useTitle } from '../hooks/useTitle';
import { catalog } from '../services/catalogService';
import type { Format, Movie } from '../types';

const formats: Format[] = ['2D', '3D', 'Tela Grande', 'VIP'];
const sorters: Record<string, { label: string; fn: (a: Movie, b: Movie) => number }> = {
  popular: { label: 'Mais procurados', fn: (a, b) => b.popularity - a.popularity },
  titulo: { label: 'Título (A a Z)', fn: (a, b) => a.title.localeCompare(b.title, 'pt-BR') },
  curtos: { label: 'Mais curtos primeiro', fn: (a, b) => a.duration - b.duration },
  estreia: { label: 'Data de estreia', fn: (a, b) => (a.premiereInDays ?? 0) - (b.premiereInDays ?? 0) || b.year - a.year },
};

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Movies() {
  useTitle('Filmes');
  const { data, error, retry } = useAsync(catalog.movies);
  const [params, setParams] = useSearchParams();
  const status = params.get('aba') === 'estreias' ? 'soon' : 'now';
  const query = params.get('busca') ?? '';
  const genre = params.get('genero') ?? '';
  const format = params.get('formato') ?? '';
  const sort = sorters[params.get('ordem') ?? ''] ? params.get('ordem')! : 'popular';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const genres = [...new Set(data?.flatMap((m) => m.genres) ?? [])].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const list = (data ?? [])
    .filter((m) => m.status === status)
    .filter((m) => !genre || m.genres.includes(genre))
    .filter((m) => !format || m.formats.includes(format as Format))
    .filter((m) => !query || fold(`${m.title} ${m.director} ${m.cast.map((c) => c.name).join(' ')}`).includes(fold(query)))
    .sort(sorters[sort]!.fn);
  const filtered = Boolean(query || genre || format);

  return (
    <>
      <PageHeader title="Filmes" lead="O que está nas telas agora e o que chega nas próximas semanas." />
      <div className="wrap">
        <div className="toolbar">
          <div className="tabs" role="group" aria-label="Programação">
            <button type="button" aria-pressed={status === 'now'} onClick={() => set('aba', '')}>
              Em cartaz
            </button>
            <button type="button" aria-pressed={status === 'soon'} onClick={() => set('aba', 'estreias')}>
              Próximas estreias
            </button>
          </div>
          <label className="search">
            <Search size={17} aria-hidden />
            <input type="search" value={query} onChange={(e) => set('busca', e.target.value)} placeholder="Buscar por título, direção ou elenco" aria-label="Buscar filmes" />
          </label>
          <label className="select">
            <span>Formato</span>
            <select value={format} onChange={(e) => set('formato', e.target.value)}>
              <option value="">Todos</option>
              {formats.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="select">
            <span>Ordenar</span>
            <select value={sort} onChange={(e) => set('ordem', e.target.value)}>
              {Object.entries(sorters).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="chips" role="group" aria-label="Gênero">
          <button type="button" aria-pressed={!genre} onClick={() => set('genero', '')}>
            Todos os gêneros
          </button>
          {genres.map((g) => (
            <button type="button" key={g} aria-pressed={genre === g} onClick={() => set('genero', genre === g ? '' : g)}>
              {g}
            </button>
          ))}
        </div>

        {error ? (
          <Empty title="O catálogo não carregou">
            <Button onClick={retry}>Tentar de novo</Button>
          </Empty>
        ) : !data ? (
          <Loading rows={4} />
        ) : list.length === 0 ? (
          <Empty title="Nenhum filme com esses filtros">
            <p>Tente outro termo ou limpe os filtros para ver a programação inteira.</p>
            <Button variant="ghost" onClick={() => setParams(status === 'soon' ? { aba: 'estreias' } : {}, { replace: true })}>
              Limpar filtros
            </Button>
          </Empty>
        ) : (
          <>
            <p className="count" aria-live="polite">
              {list.length} {list.length === 1 ? 'filme' : 'filmes'}
              {filtered ? ' com os filtros escolhidos' : ''}
            </p>
            <div className="wall">
              {list.map((movie) => (
                <article key={movie.id} className="wall__item">
                  <PosterLink movie={movie} />
                  <h2>{movie.title}</h2>
                  <MovieFacts movie={movie} />
                  <p className="clamp">{movie.synopsis}</p>
                  <Formats movie={movie} />
                  <Availability movie={movie} />
                  <MovieActions movie={movie} size="sm" />
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
