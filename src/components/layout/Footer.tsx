import { Link } from 'react-router';
import { cinemas } from '../../data/cinemas';
import { Logo } from '../navigation/Navbar';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <Logo />
          <p>Plataforma demonstrativa. Filmes, cinemas, pessoas e preços são fictícios e nenhum pagamento é processado.</p>
        </div>
        <div>
          <h2>Casas</h2>
          {cinemas.map((c) => (
            <Link key={c.id} to={`/cinemas/${c.id}`}>
              {c.neighborhood}, {c.city}
            </Link>
          ))}
        </div>
        <div>
          <h2>Sua visita</h2>
          <Link to="/ingressos">Comprar ingressos</Link>
          <Link to="/meus-ingressos">Meus ingressos</Link>
          <Link to="/experiencias">Experiências</Link>
          <Link to="/perfil">Perfil</Link>
        </div>
      </div>
    </footer>
  );
}
