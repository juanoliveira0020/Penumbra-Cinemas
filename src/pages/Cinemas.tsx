import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '../components/animation/Reveal';
import { ServiceList } from '../components/cinema/ServiceList';
import { PageHeader } from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { Empty, Loading } from '../components/ui/Feedback';
import { cities } from '../data/cinemas';
import { useAsync } from '../hooks/useAsync';
import { useTitle } from '../hooks/useTitle';
import { catalog } from '../services/catalogService';
import { plural } from '../utils/format';

export default function Cinemas() {
  useTitle('Cinemas');
  const { data, error } = useAsync(catalog.cinemas);
  const [city, setCity] = useState('');
  const list = data?.filter((c) => !city || c.city === city);

  return (
    <>
      <PageHeader title="Cinemas" lead="Cinco casas, cada uma com sua arquitetura, seu bar e seu ritmo." />
      <div className="wrap">
        <div className="chips" role="group" aria-label="Filtrar por cidade">
          {['', ...cities].map((c) => (
            <button type="button" key={c} aria-pressed={c === city} onClick={() => setCity(c)}>
              {c || 'Todas as cidades'}
            </button>
          ))}
        </div>
        {error && <Empty title="Não foi possível carregar os cinemas">Recarregue a página.</Empty>}
        {!list && !error && <Loading />}
        <div className="houses-list">
          {list?.map((c) => (
            <article key={c.id} className="house">
              <Reveal className="house__image">
                <img src={c.cover} alt={`Ambiente do ${c.name}`} loading="lazy" width={1440} height={810} />
              </Reveal>
              <div className="house__text">
                <h2>{c.name}</h2>
                <p className="house__address">
                  <MapPin size={15} aria-hidden />
                  {c.address}, {c.neighborhood}, {c.city}
                </p>
                <p>{c.description}</p>
                <p className="muted">
                  {plural(c.rooms.length, 'sala', 'salas')}. {c.opening}.
                </p>
                <ServiceList cinema={c} />
                <div className="actions">
                  <ButtonLink to={`/cinemas/${c.id}`} variant="ghost" size="sm">
                    Conhecer a casa
                  </ButtonLink>
                  <ButtonLink to={`/ingressos?cinema=${c.id}`} size="sm">
                    Ver sessões
                  </ButtonLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
