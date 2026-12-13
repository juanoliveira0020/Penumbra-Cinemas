import { useNavigate } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { SeatMap } from '../components/seats/SeatMap';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useTitle } from '../hooks/useTitle';
import { occupiedSeats, toggleSeat } from '../services/seatService';
import { useBooking } from '../store/bookingStore';
import { useOrders } from '../store/orderStore';
import { useUi } from '../store/uiStore';
import { MAX_SEATS } from '../utils/pricing';

export default function Seats() {
  useTitle('Assentos');
  const navigate = useNavigate();
  const { ready, session, layout, room, movie } = useFlowGuard('session');
  const selected = useBooking((s) => s.seats);
  const setSeats = useBooking((s) => s.setSeats);
  const orders = useOrders((s) => s.orders);
  const notify = useUi((s) => s.notify);

  if (!ready || !session || !layout || !movie) return null;
  const occupied = occupiedSeats(session, orders);

  const onToggle = (seatId: string) => {
    const result = toggleSeat(layout, occupied, useBooking.getState().seats, seatId);
    if (result.error) notify(result.error, 'error');
    else setSeats(result.seats);
  };

  return (
    <FlowShell
      step={3}
      title="Escolha seus lugares"
      lead={`${room?.name}. Até ${MAX_SEATS} assentos por pedido. A namoradeira é vendida em par.`}
      back={`/ingressos?filme=${session.movieId}&cinema=${session.cinemaId}&data=${session.date}&sessao=${session.id}`}
      next={{ label: 'Continuar', disabled: selected.length === 0, onClick: () => navigate('/comprar/ingressos') }}
    >
      <SeatMap layout={layout} occupied={occupied} selected={selected} onToggle={onToggle} />
    </FlowShell>
  );
}
