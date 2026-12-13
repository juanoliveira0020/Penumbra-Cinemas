import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router';
import { Reveal } from '../components/animation/Reveal';
import { Availability, Formats, MovieActions, MovieFacts, PosterLink } from '../components/movies/MovieBits';
import { ButtonLink } from '../components/ui/Button';
import { Loading } from '../components/ui/Feedback';
import { photos } from '../data/assets';
import { cinemas } from '../data/cinemas';
import { concessions } from '../data/concessions';
import { services, specialSessions } from '../data/experiences';
import { useAsync } from '../hooks/useAsync';
import { useTitle } from '../hooks/useTitle';
import { catalog, findMovie } from '../services/catalogService';
import { nextSessions } from '../services/sessionService';
import type { Movie } from '../types';
import { relativeDay } from '../utils/date';
import { clock, money } from '../utils/format';

const sections = [
  { id: 'inicio', label: 'Início' },
  { id: 'em-cartaz', label: 'Em cartaz' },
  { id: 'experiencias', label: 'Experiências' },
  { id: 'casas', label: 'Cinemas' },
];

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '16%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-12%']);
  const next = nextSessions(3);

  const line = (text: string, delay: number) => (
    <span className="mask">
      <motion.span initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay, duration: 1.1, ease: [0.19, 1, 0.22, 1] }}>
        {text}
      </motion.span>
    </span>
  );

  return (
    <section ref={ref} id="inicio" className="hero">
      <motion.div className="hero__scene" style={{ y: imageY }}>
        <motion.img
          src={photos.hero}
          alt="Sala de cinema com poltronas de couro, paredes de madeira ripada iluminadas em âmbar e a tela ao fundo"
          width={1920}
          height={1080}
          initial={{ scale: 1.16 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 9, ease: [0.16, 0.6, 0.2, 1] }}
        />
      </motion.div>
      <div className="hero__projector" aria-hidden />
      <div className="hero__shade" aria-hidden />
      <div className="hero__lights" aria-hidden />

      <motion.div className="hero__content wrap" style={{ y: textY }}>
        <h1>
          {line('A sala escurece.', 0.45)}
          {line('O filme começa.', 0.65)}
        </h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.8 }}>
          <p>Cinco casas de madeira, couro e luz baixa. Escolha o filme, a sessão e a poltrona onde quer passar as próximas duas horas.</p>
          <div className="actions">
            <ButtonLink to="/filmes">Explorar filmes</ButtonLink>
            <ButtonLink to="/ingressos" variant="ghost">
              Consultar sessões
            </ButtonLink>
          </div>
        </motion.div>
      </motion.div>

      {next.length > 0 && (
        <aside className="hero__next" aria-label="Próximas sessões">
          <h2>
            {relativeDay(next[0]!.date)} nos Jardins
          </h2>
          <ul>
            {next.map((s) => (
              <li key={s.id}>
                <Link to={`/ingressos?filme=${s.movieId}&cinema=${s.cinemaId}&data=${s.date}&sessao=${s.id}`}>
                  <strong>{clock(s.time)}</strong>
                  <span>{findMovie(s.movieId)?.title}</span>
                  <small>{s.format}</small>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <nav className="hero__dots" aria-label="Seções da página">
        {sections.map((s, i) => (
          <button type="button" key={s.id} className={i === 0 ? 'is-active' : ''} onClick={() => goTo(s.id)}>
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}

function Feature({ movie }: { movie: Movie }) {
  return (
    <article className="feature">
      <Reveal className="feature__image">
        <img src={movie.backdrop} alt="" width={1440} height={810} loading="lazy" decoding="async" />
      </Reveal>
      <div className="feature__poster">
        <PosterLink movie={movie} />
      </div>
      <div className="feature__text">
        <h3>{movie.title}</h3>
        <p className="tagline">{movie.tagline}</p>
        <MovieFacts movie={movie} />
        <p>{movie.synopsis}</p>
        <Formats movie={movie} />
        <Availability movie={movie} />
        <MovieActions movie={movie} />
      </div>
    </article>
  );
}

function Program({ movies }: { movies: Movie[] }) {
  const [first, ...rest] = movies;
  if (!first) return null;
  const pair = rest.slice(0, 2);
  const others = rest.slice(2);
  return (
    <>
      <Feature movie={first} />
      <div className="duo">
        {pair.map((movie) => (
          <article key={movie.id} className="duo__item">
            <PosterLink movie={movie} />
            <div>
              <h3>{movie.title}</h3>
              <MovieFacts movie={movie} />
              <p>{movie.synopsis}</p>
              <Formats movie={movie} />
              <Availability movie={movie} />
              <MovieActions movie={movie} size="sm" />
            </div>
          </article>
        ))}
      </div>
      <ul className="programme">
        {others.map((movie) => (
          <li key={movie.id} className="programme__row">
            <PosterLink movie={movie} />
            <div className="programme__title">
              <h3>{movie.title}</h3>
              <MovieFacts movie={movie} />
              <Formats movie={movie} />
            </div>
            <div className="programme__text">
              <p>{movie.synopsis}</p>
              <Availability movie={movie} />
              <MovieActions movie={movie} size="sm" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Home() {
  useTitle();
  const { data, error, retry } = useAsync(catalog.movies);
  const showing = data?.filter((m) => m.status === 'now').sort((a, b) => b.popularity - a.popularity);
  const soon = data?.filter((m) => m.status === 'soon');

  return (
    <>
      <Hero />

      <section id="em-cartaz" className="section wrap">
        <header className="section__head">
          <h2>Em cartaz</h2>
          <p>Oito histórias nas nossas telas esta semana.</p>
          <Link to="/filmes" className="text-link">
            Ver o catálogo completo
          </Link>
        </header>
        {error ? (
          <div className="empty">
            <p>Não foi possível carregar a programação.</p>
            <button type="button" className="btn btn--ghost" onClick={retry}>
              Tentar de novo
            </button>
          </div>
        ) : showing ? (
          <Program movies={showing} />
        ) : (
          <Loading rows={4} />
        )}
      </section>

      {soon && (
        <section className="section soon wrap" aria-labelledby="soon-title">
          <h2 id="soon-title">Próximas estreias</h2>
          <div className="soon__strip">
            {soon.map((m) => (
              <div key={m.id}>
                <PosterLink movie={m} />
                <Availability movie={m} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="experiencias" className="section experiences">
        <header className="section__head wrap">
          <h2>A noite vai além da tela</h2>
          <p>Salas VIP, poltronas que reclinam, um bar de verdade e sessões pensadas para quem precisa de outro ritmo.</p>
        </header>
        <div className="bento wrap">
          <figure className="bento__vip">
            <Reveal>
              <img src={photos.poltronas} alt="Par de poltronas reclináveis de couro com mesa lateral na Sala VIP" loading="lazy" width={1440} height={810} />
            </Reveal>
            <figcaption>
              <h3>Sala VIP Âmbar</h3>
              <p>Poucos lugares, mesa lateral individual e pedidos entregues na poltrona antes de as luzes apagarem.</p>
            </figcaption>
          </figure>
          <figure className="bento__seat">
            <Reveal>
              <img src={photos.detalhe} alt="Detalhe do couro costurado em gomos de uma poltrona" loading="lazy" width={1440} height={810} />
            </Reveal>
            <figcaption>
              <h3>Poltronas reclináveis</h3>
              <p>Couro em gomos, encosto de cabeça e apoio de braço só seu.</p>
            </figcaption>
          </figure>
          <div className="bento__agenda">
            <h3>Sessões especiais</h3>
            <dl>
              {specialSessions.map((s) => (
                <div key={s.name}>
                  <dt>
                    {s.name} <span>{s.when}</span>
                  </dt>
                  <dd>{s.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="bento__bar">
            <Reveal>
              <img src={photos.lounge} alt="Bar com três arcos iluminados, balcão de madeira frisada e banquetas de couro" loading="lazy" width={1440} height={810} />
            </Reveal>
            <figcaption>
              <h3>Experiências exclusivas no lounge</h3>
              <p>Pré-estreias com conversa, jantar e sessão e salas fechadas para o seu grupo.</p>
            </figcaption>
          </figure>
          <div className="bento__menu">
            <h3>Combos</h3>
            <ul>
              {concessions
                .filter((c) => c.category === 'Combos')
                .map((c) => (
                  <li key={c.id}>
                    <span>{c.name}</span>
                    <b>{money(c.price)}</b>
                    <small>{c.description}</small>
                  </li>
                ))}
            </ul>
          </div>
          <div className="bento__services">
            <h3>Serviços adicionais</h3>
            <ul>
              {services.map((s) => (
                <li key={s.title}>
                  <b>{s.title}</b>
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
            <ButtonLink to="/experiencias" variant="ghost" size="sm">
              Conhecer as experiências
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="casas" className="houses">
        <img src={photos.corredor} alt="" loading="lazy" width={1440} height={810} />
        <div className="wrap houses__content">
          <h2>Nossas casas</h2>
          <ul>
            {cinemas.map((c) => (
              <li key={c.id}>
                <Link to={`/cinemas/${c.id}`}>
                  <strong>{c.neighborhood}</strong>
                  <span>{c.city}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink to="/ingressos">Comprar ingressos</ButtonLink>
        </div>
      </section>
    </>
  );
}
