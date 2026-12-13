import { Menu, Ticket, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { orderStatus } from '../../services/orderService';
import { useOrders } from '../../store/orderStore';

const items = [
  { to: '/', label: 'Home' },
  { to: '/filmes', label: 'Filmes' },
  { to: '/cinemas', label: 'Cinemas' },
  { to: '/experiencias', label: 'Experiências' },
  { to: '/ingressos', label: 'Ingressos' },
  { to: '/perfil', label: 'Perfil' },
];

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 24 28" aria-hidden="true">
        <path d="M2 27V12a10 10 0 0 1 20 0v15" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 27V12.5a3 3 0 0 1 6 0V27z" className="logo__light" />
      </svg>
      <span>Penumbra</span>
    </span>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();
  const upcoming = useOrders((s) => s.orders.filter((o) => orderStatus(o) === 'Confirmado').length);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav${solid || open ? ' nav--solid' : ''}`}>
      <Link to="/" className="nav__brand" aria-label="Penumbra Cinemas, página inicial">
        <Logo />
      </Link>
      <nav id="menu" className={open ? 'nav__links nav__links--open' : 'nav__links'} aria-label="Principal">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'is-active' : '')}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="nav__side">
        <Link to="/meus-ingressos" className="nav__tickets" aria-label={`Meus ingressos, ${upcoming} ${upcoming === 1 ? 'futuro' : 'futuros'}`}>
          <Ticket size={18} aria-hidden />
          <span>Meus ingressos</span>
          {upcoming > 0 && <b>{upcoming}</b>}
        </Link>
        <button type="button" className="icon-btn nav__burger" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Fechar menu' : 'Abrir menu'}>
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>
    </header>
  );
}
