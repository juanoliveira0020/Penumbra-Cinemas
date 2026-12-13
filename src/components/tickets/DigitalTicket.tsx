import { QRCodeSVG } from 'qrcode.react';
import { orderStatus, qrPayload } from '../../services/orderService';
import type { Order } from '../../types';
import { clock, longDate, money, plural } from '../../utils/format';

/** Ingresso digital: papel creme, canhoto destacável e QR demonstrativo. */
export function DigitalTicket({ order }: { order: Order }) {
  const status = orderStatus(order);
  const s = order.session;
  return (
    <article className={`stub stub--digital stub--${status.toLowerCase()}`} aria-label={`Ingresso ${order.id}`}>
      <div className="stub__main">
        <header className="stub__brand">
          <span>Penumbra Cinemas</span>
          <span className="stub__status">{status}</span>
        </header>
        <h3>{s.movieTitle}</h3>
        <p className="stub__when">
          {longDate(s.date)}, às {clock(s.time)}
        </p>
        <dl className="stub__grid">
          <div>
            <dt>Cinema</dt>
            <dd>{s.cinemaName}</dd>
          </div>
          <div>
            <dt>Sala</dt>
            <dd>{s.roomName}</dd>
          </div>
          <div>
            <dt>{order.seats.length === 1 ? 'Assento' : 'Assentos'}</dt>
            <dd className="stub__seats">{order.seats.map((x) => x.id).join(', ')}</dd>
          </div>
          <div>
            <dt>Sessão</dt>
            <dd>
              {s.format}, {s.language.toLowerCase()}
            </dd>
          </div>
        </dl>
        <p className="stub__small">
          {plural(order.seats.filter((x) => x.ticket === 'inteira').length, 'inteira', 'inteiras')},{' '}
          {plural(order.seats.filter((x) => x.ticket === 'meia').length, 'meia', 'meias')}. Total {money(order.totals.total)} no {order.payment.label}.
        </p>
      </div>
      <div className="stub__tear" aria-hidden />
      <div className="stub__qr">
        <QRCodeSVG value={qrPayload(order)} size={156} bgColor="#F0E8DC" fgColor="#141312" level="M" title={`QR Code demonstrativo do pedido ${order.id}`} />
        <strong>{order.id}</strong>
        <small>QR demonstrativo, sem validade para entrada</small>
      </div>
    </article>
  );
}
