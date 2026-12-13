import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useParams } from 'react-router';
import { DigitalTicket } from '../components/tickets/DigitalTicket';
import { ButtonLink } from '../components/ui/Button';
import { Empty } from '../components/ui/Feedback';
import { useTitle } from '../hooks/useTitle';
import { useBooking } from '../store/bookingStore';
import { useOrders } from '../store/orderStore';
import { money } from '../utils/format';

export default function Confirmation() {
  useTitle('Pedido confirmado');
  const { orderId } = useParams();
  const order = useOrders((s) => s.orders.find((o) => o.id === orderId));

  // a reserva só é limpa quando o ingresso já está na tela
  useEffect(() => {
    if (order && useBooking.getState().sessionId === order.sessionId) useBooking.getState().reset();
  }, [order]);

  if (!order) {
    return (
      <div className="wrap page-loading">
        <Empty title="Pedido não encontrado">
          <p>Este pedido não está salvo neste navegador.</p>
          <ButtonLink to="/meus-ingressos">Ver meus ingressos</ButtonLink>
        </Empty>
      </div>
    );
  }

  return (
    <div className="confirm wrap">
      <header>
        <svg viewBox="0 0 64 64" className="confirm__seal" aria-hidden>
          <motion.circle cx="32" cy="32" r="29" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} />
          <path d="M19 33l9 9 18-19" />
        </svg>
        <h1>{order.cancelledAt ? 'Pedido cancelado' : 'Sua poltrona está esperando'}</h1>
        <p>
          Pedido <strong>{order.id}</strong> confirmado. Pagamento demonstrativo de {money(order.totals.total)}; nada foi cobrado.
        </p>
      </header>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: [0.19, 1, 0.22, 1] }}>
        <DigitalTicket order={order} />
      </motion.div>
      <dl className="review confirm__details">
        <div>
          <dt>Endereço</dt>
          <dd>{order.session.cinemaAddress}</dd>
        </div>
        <div>
          <dt>Combos</dt>
          <dd>{order.concessions.length ? order.concessions.map((c) => `${c.qty} × ${c.name}`).join(', ') : 'Nenhum'}</dd>
        </div>
        <div>
          <dt>Comprador</dt>
          <dd>
            {order.buyer.name}, CPF {order.buyer.cpfMasked}
          </dd>
        </div>
        <div>
          <dt>Confirmação</dt>
          <dd>Numa versão real, seguiria para {order.buyer.email}. Aqui nenhum e-mail é enviado.</dd>
        </div>
      </dl>
      <div className="actions">
        <ButtonLink to="/meus-ingressos">Ver meus ingressos</ButtonLink>
        <ButtonLink to="/" variant="ghost">
          Voltar ao início
        </ButtonLink>
      </div>
    </div>
  );
}
