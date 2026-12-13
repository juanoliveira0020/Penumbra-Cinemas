import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '../components/layout/PageHeader';
import { PosterLink } from '../components/movies/MovieBits';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { cities } from '../data/cinemas';
import { movies } from '../data/movies';
import { useTitle } from '../hooks/useTitle';
import { orderStatus } from '../services/orderService';
import { useBooking } from '../store/bookingStore';
import { useBuyer } from '../store/buyerStore';
import { useOrders } from '../store/orderStore';
import { useProfile } from '../store/profileStore';
import { useUi } from '../store/uiStore';
import { plural } from '../utils/format';
import { isValidEmail } from '../utils/validation';

export default function Profile() {
  useTitle('Perfil');
  const profile = useProfile();
  const orders = useOrders((s) => s.orders);
  const notify = useUi((s) => s.notify);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const nameError = name.trim().length < 2 ? 'Informe como quer ser chamado.' : undefined;
  const emailError = isValidEmail(email) ? undefined : 'Digite um e-mail como nome@exemplo.com.';
  const valid = orders.filter((o) => !o.cancelledAt);
  const favorites = movies.filter((m) => profile.favorites.includes(m.id));

  const save = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (nameError || emailError) return;
    profile.update({ name: name.trim(), email: email.trim() });
    notify('Perfil salvo.', 'success');
  };

  const erase = () => {
    useOrders.getState().restore();
    useBooking.getState().reset();
    useBuyer.getState().clear();
    profile.reset();
    setName(useProfile.getState().name);
    setEmail(useProfile.getState().email);
    setConfirming(false);
    notify('Dados da demonstração apagados.', 'success');
  };

  return (
    <>
      <PageHeader title={profile.name} lead="Área demonstrativa, sem login. Tudo fica salvo apenas neste navegador." />
      <div className="wrap profile">
        <ul className="profile__stats">
          <li>
            <strong>{valid.length}</strong>
            {valid.length === 1 ? 'pedido' : 'pedidos'}
          </li>
          <li>
            <strong>{valid.filter((o) => orderStatus(o) === 'Utilizado').length}</strong>
            {valid.filter((o) => orderStatus(o) === 'Utilizado').length === 1 ? 'sessão assistida' : 'sessões assistidas'}
          </li>
          <li>
            <strong>{valid.reduce((n, o) => n + o.seats.length, 0)}</strong>
            {valid.reduce((n, o) => n + o.seats.length, 0) === 1 ? 'poltrona reservada' : 'poltronas reservadas'}
          </li>
          <li>
            <Link to="/meus-ingressos" className="text-link">
              Abrir meus ingressos
            </Link>
          </li>
        </ul>

        <section>
          <h2>Seus dados</h2>
          <form className="form" onSubmit={save} noValidate>
            <Field label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={submitted ? nameError : undefined} />
            <Field label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={submitted ? emailError : undefined} />
            <div>
              <Button type="submit">Salvar perfil</Button>
            </div>
          </form>
        </section>

        <section>
          <h2>Preferências</h2>
          <label className="field">
            <span>Cidade preferida</span>
            <select value={profile.city} onChange={(e) => profile.update({ city: e.target.value })}>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={profile.reducedMotion} onChange={(e) => profile.update({ reducedMotion: e.target.checked })} />
            <span>Reduzir animações neste navegador</span>
          </label>
        </section>

        <section className="profile__list">
          <h2>Minha lista</h2>
          {favorites.length ? (
            <>
              <p className="muted">{plural(favorites.length, 'filme guardado', 'filmes guardados')}.</p>
              <div className="soon__strip">
                {favorites.map((m) => (
                  <div key={m.id}>
                    <PosterLink movie={m} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="muted">
              Sua lista está vazia. Abra um filme no <Link to="/filmes">catálogo</Link> e toque em "Guardar na lista".
            </p>
          )}
        </section>

        <section>
          <h2>Dados da demonstração</h2>
          {confirming ? (
            <div className="cancel">
              <p>Isso apaga pedidos, lista, reserva em andamento e perfil salvos neste navegador.</p>
              <div className="actions">
                <Button size="sm" onClick={erase}>
                  Apagar tudo
                </Button>
                <Button size="sm" variant="quiet" onClick={() => setConfirming(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
              Apagar dados salvos
            </Button>
          )}
        </section>
      </div>
    </>
  );
}
