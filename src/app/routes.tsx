import { lazy } from 'react';
import { Route, Routes, type Location } from 'react-router';

const Home = lazy(() => import('../pages/Home'));
const Movies = lazy(() => import('../pages/Movies'));
const MovieDetail = lazy(() => import('../pages/MovieDetail'));
const Cinemas = lazy(() => import('../pages/Cinemas'));
const CinemaDetail = lazy(() => import('../pages/CinemaDetail'));
const Experiences = lazy(() => import('../pages/Experiences'));
const Sessions = lazy(() => import('../pages/Sessions'));
const Seats = lazy(() => import('../pages/Seats'));
const TicketTypes = lazy(() => import('../pages/TicketTypes'));
const Combos = lazy(() => import('../pages/Combos'));
const BuyerData = lazy(() => import('../pages/BuyerData'));
const Checkout = lazy(() => import('../pages/Checkout'));
const Payment = lazy(() => import('../pages/Payment'));
const Confirmation = lazy(() => import('../pages/Confirmation'));
const MyTickets = lazy(() => import('../pages/MyTickets'));
const Profile = lazy(() => import('../pages/Profile'));
const NotFound = lazy(() => import('../pages/NotFound'));

export function AppRoutes({ location }: { location: Location }) {
  return (
    <Routes location={location}>
      <Route path="/" element={<Home />} />
      <Route path="/filmes" element={<Movies />} />
      <Route path="/filmes/:movieId" element={<MovieDetail />} />
      <Route path="/cinemas" element={<Cinemas />} />
      <Route path="/cinemas/:cinemaId" element={<CinemaDetail />} />
      <Route path="/experiencias" element={<Experiences />} />
      <Route path="/ingressos" element={<Sessions />} />
      <Route path="/comprar/assentos" element={<Seats />} />
      <Route path="/comprar/ingressos" element={<TicketTypes />} />
      <Route path="/comprar/combos" element={<Combos />} />
      <Route path="/comprar/dados" element={<BuyerData />} />
      <Route path="/comprar/revisao" element={<Checkout />} />
      <Route path="/comprar/pagamento" element={<Payment />} />
      <Route path="/pedido/:orderId" element={<Confirmation />} />
      <Route path="/meus-ingressos" element={<MyTickets />} />
      <Route path="/perfil" element={<Profile />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
