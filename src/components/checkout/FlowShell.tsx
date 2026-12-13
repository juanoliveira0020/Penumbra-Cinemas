import { useIsPresent } from 'framer-motion';
import { ChevronLeft, ChevronUp, Timer } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCheckout } from '../../hooks/useCheckout';
import { useNow } from '../../hooks/useNow';
import { useBooking } from '../../store/bookingStore';
import { useUi } from '../../store/uiStore';
import { money } from '../../utils/format';
import { Button } from '../ui/Button';
import { OrderTicket } from './OrderTicket';
import { Progress } from './Progress';

interface Props {
  step: number;
  title: string;
  lead?: string;
  back: string;
  next?: { label: string; onClick: () => void; disabled?: boolean };
  children: ReactNode;
  locked?: boolean;
}

function HoldTimer() {
  const expires = useBooking((s) => s.holdExpiresAt);
  const release = useBooking((s) => s.releaseSeats);
  const notify = useUi((s) => s.notify);
  const navigate = useNavigate();
  const present = useIsPresent();
  const now = useNow();
  const left = expires ? Math.max(0, Math.floor((expires - now) / 1000)) : null;

  useEffect(() => {
    if (!present || !expires || Date.now() < expires) return;
    release();
    notify('O tempo de reserva acabou. Escolha os assentos novamente.', 'error');
    navigate('/comprar/assentos', { replace: true });
  }, [present, expires, now, release, notify, navigate]);

  if (left === null) return null;
  return (
    <p className={left < 60 ? 'hold hold--ending' : 'hold'} role="timer">
      <Timer size={15} aria-hidden />
      Assentos reservados por {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </p>
  );
}

export function FlowShell({ step, title, lead, back, next, children, locked }: Props) {
  const { totals, seats } = useCheckout();
  const [open, setOpen] = useState(false);

  return (
    <div className="flow wrap">
      <Progress current={step} />
      <div className="flow__grid">
        <section className="flow__main">
          {!locked && (
            <Link to={back} className="back">
              <ChevronLeft size={16} aria-hidden />
              Voltar
            </Link>
          )}
          <h1>{title}</h1>
          {lead && <p className="flow__lead">{lead}</p>}
          {children}
        </section>
        <aside className={open ? 'flow__aside is-open' : 'flow__aside'}>
          <HoldTimer />
          <div className="flow__ticket">
            <OrderTicket />
          </div>
          <div className="flow__bar">
            <button type="button" className="flow__total" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              <span>
                {seats.length ? `${seats.length} ${seats.length === 1 ? 'assento' : 'assentos'}` : 'Resumo'}
                <ChevronUp size={14} aria-hidden />
              </span>
              <strong>{money(totals.total)}</strong>
            </button>
            {next && (
              <Button onClick={next.onClick} disabled={next.disabled} className="flow__next">
                {next.label}
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
