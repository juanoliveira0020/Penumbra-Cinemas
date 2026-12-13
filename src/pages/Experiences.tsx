import { Reveal } from '../components/animation/Reveal';
import { PageHeader } from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { photos } from '../data/assets';
import { concessions } from '../data/concessions';
import { services, signature, specialSessions } from '../data/experiences';
import { useTitle } from '../hooks/useTitle';
import { money } from '../utils/format';

export default function Experiences() {
  useTitle('Experiências');
  return (
    <>
      <PageHeader title="Experiências" lead="O filme é o centro da noite. Em volta dele, cuidamos da poltrona, do copo na mão e do tempo para ir embora sem pressa." />

      <div className="scenes">
        {signature.map((s) => (
          <section key={s.id} className="scene">
            <Reveal className="scene__image">
              <img src={s.image} alt="" loading="lazy" width={1440} height={810} />
            </Reveal>
            <div className="scene__text wrap">
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <ButtonLink to="/cinemas" variant="ghost" size="sm">
                Ver onde encontrar
              </ButtonLink>
            </div>
          </section>
        ))}
      </div>

      <section className="section wrap agenda">
        <h2>Sessões especiais</h2>
        <ul>
          {specialSessions.map((s) => (
            <li key={s.name}>
              <span>{s.when}</span>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap menu">
        <figure>
          <img src={photos.bar} alt="Balcão do bar com taças e prateleiras iluminadas" loading="lazy" width={1440} height={810} />
        </figure>
        <div>
          <h2>Do bar para a poltrona</h2>
          <ul>
            {concessions.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <b>{money(c.price)}</b>
                <small>{c.description}</small>
              </li>
            ))}
          </ul>
          <p className="muted">Os itens são escolhidos durante a compra do ingresso.</p>
        </div>
      </section>

      <section className="section wrap extras">
        <h2>Serviços adicionais</h2>
        <ul>
          {services.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
        <ButtonLink to="/ingressos">Comprar ingressos</ButtonLink>
      </section>
    </>
  );
}
