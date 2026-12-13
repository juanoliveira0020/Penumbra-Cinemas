import { findRoom } from '../../services/catalogService';
import { flatSeats, layoutFor, occupiedSeats } from '../../services/seatService';
import { isOnSale } from '../../services/sessionService';
import { useOrders } from '../../store/orderStore';
import type { Session } from '../../types';
import { clock, money } from '../../utils/format';

interface Props {
  session: Session;
  selected?: boolean;
  onSelect: (session: Session) => void;
}

export function SessionButton({ session, selected, onSelect }: Props) {
  const orders = useOrders((s) => s.orders);
  const room = findRoom(session.cinemaId, session.roomId);
  const open = isOnSale(session);
  const total = flatSeats(layoutFor(session)).length;
  const free = total - occupiedSeats(session, orders).size;
  const status = !open ? 'Encerrada' : free === 0 ? 'Esgotada' : free / total < 0.62 ? 'Poucos lugares' : `${free} lugares`;

  return (
    <button
      type="button"
      className={selected ? 'session is-selected' : 'session'}
      aria-pressed={selected}
      disabled={!open || free === 0}
      onClick={() => onSelect(session)}
    >
      <strong>{clock(session.time)}</strong>
      <span>
        {session.format}, {session.language.toLowerCase()}
      </span>
      <span>{room?.name}</span>
      <span className="session__foot">
        <b>{money(session.price)}</b>
        <em>{status}</em>
      </span>
    </button>
  );
}
