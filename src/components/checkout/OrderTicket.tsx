import { AnimatePresence, motion } from 'framer-motion';
import { useCheckout } from '../../hooks/useCheckout';
import { clock, longDate, money } from '../../utils/format';

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <motion.div className={strong ? 'line line--total' : 'line'} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
      <span>{label}</span>
      <span>{value}</span>
    </motion.div>
  );
}

/** O resumo do pedido é o próprio ingresso, preenchido conforme as escolhas. */
export function OrderTicket() {
  const { session, movie, cinema, room, seats, lines, items, totals } = useCheckout();
  if (!session || !movie || !cinema) return null;
  const full = lines.filter((l) => l.ticket === 'inteira');
  const half = lines.filter((l) => l.ticket === 'meia');
  const sum = (list: typeof lines) => list.reduce((t, l) => t + l.price, 0);

  return (
    <div className="stub stub--summary">
      <div className="stub__main">
        <header className="stub__brand">
          <span>Seu ingresso</span>
          <span>{session.format}</span>
        </header>
        <h3>{movie.title}</h3>
        <p className="stub__when">
          {longDate(session.date)}, às {clock(session.time)}
        </p>
        <p className="stub__small">
          {cinema.name}, {room?.name}, {session.language.toLowerCase()}
        </p>
        <div className="stub__chips" aria-label="Assentos escolhidos">
          <AnimatePresence initial={false}>
            {seats.length === 0 ? (
              <span key="none" className="stub__none">
                Nenhum assento escolhido
              </span>
            ) : (
              seats.map((s) => (
                <motion.b key={s.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                  {s.id}
                </motion.b>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="stub__tear" aria-hidden />
      <div className="stub__lines">
        <AnimatePresence initial={false}>
          {full.length > 0 && <Line key="full" label={`${full.length} × inteira`} value={money(sum(full))} />}
          {half.length > 0 && <Line key="half" label={`${half.length} × meia`} value={money(sum(half))} />}
          {totals.seatExtras > 0 && <Line key="extra" label="Assentos especiais" value={money(totals.seatExtras)} />}
          {items.map((i) => (
            <Line key={i.product.id} label={`${i.qty} × ${i.product.name}`} value={money(i.qty * i.product.price)} />
          ))}
          {totals.fees > 0 && <Line key="fees" label="Taxa de serviço" value={money(totals.fees)} />}
          {totals.discounts.map((d) => (
            <Line key={d.label} label={d.label} value={`- ${money(d.amount)}`} />
          ))}
        </AnimatePresence>
        <div className="line line--total" aria-live="polite">
          <span>Total</span>
          <span>{money(totals.total)}</span>
        </div>
      </div>
    </div>
  );
}
