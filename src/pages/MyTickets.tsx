import { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { DigitalTicket } from '../components/tickets/DigitalTicket';
import { Button, ButtonLink } from '../components/ui/Button';
import { Empty } from '../components/ui/Feedback';
import { Modal } from '../components/ui/Modal';
import { useTitle } from '../hooks/useTitle';
import { findMovie } from '../services/catalogService';
import { canCancel, orderStatus } from '../services/orderService';
import { useOrders } from '../store/orderStore';
import { useUi } from '../store/uiStore';
import type { Order } from '../types';
import { parseDate } from '../utils/date';
import { clock, longDate, money } from '../utils/format';

const startOf = (o: Order) => parseDate(o.session.date, o.session.time).getTime();

function Detail({ order, onClose }: { order: Order; onClose: () => void }) {
  const cancel = useOrders((s) => s.cancel);
  const notify = useUi((s) => s.notify);
  const [confirming, setConfirming] = useState(false);
  return (
    <Modal title={`Pedido ${order.id}`} onClose={onClose}>
      <DigitalTicket order={order} />
      <dl className="review">
        <div>
          <dt>Endereço</dt>
          <dd>{order.session.cinemaAddress}</dd>
        </div>
        <div>
          <dt>Comprado em</dt>
          <dd>{new Date(order.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</dd>
        </div>
        <div>
          <dt>Comprador</dt>
          <dd>
            {order.buyer.name}, CPF {order.buyer.cpfMasked}
          </dd>
        </div>
        <div>
          <dt>Combos</dt>
          <dd>{order.concessions.length ? order.concessions.map((c) => `${c.qty} × ${c.name}`).join(', ') : 'Nenhum'}</dd>
        </div>
      </dl>
      {canCancel(order) &&
        (confirming ? (
          <div className="cancel">
            <p>Cancelar o pedido {order.id} libera os assentos. Não dá para desfazer.</p>
            <div className="actions">
              <Button
                size="sm"
                onClick={() => {
                  cancel(order.id);
                  notify('Pedido cancelado. Os assentos foram liberados.', 'success');
                  setConfirming(false);
                }}
              >
                Cancelar pedido
              </Button>
              <Button variant="quiet" size="sm" onClick={() => setConfirming(false)}>
                Manter ingresso
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="quiet" size="sm" onClick={() => setConfirming(true)}>
            Quero cancelar este pedido
          </Button>
        ))}
    </Modal>
  );
}

export default function MyTickets() {
  useTitle('Meus ingressos');
  const orders = useOrders((s) => s.orders);
  const [tab, setTab] = useState<'next' | 'past'>('next');
  const [openId, setOpenId] = useState<string | null>(null);
  const upcoming = orders.filter((o) => orderStatus(o) === 'Confirmado').sort((a, b) => startOf(a) - startOf(b));
  const past = orders.filter((o) => orderStatus(o) !== 'Confirmado').sort((a, b) => startOf(b) - startOf(a));
  const list = tab === 'next' ? upcoming : past;
  const open = orders.find((o) => o.id === openId);

  return (
    <>
      <PageHeader title="Meus ingressos" lead="Salvos neste navegador. Continuam aqui depois de recarregar a página." />
      <div className="wrap tickets">
        <div className="tabs" role="group" aria-label="Período">
          <button type="button" aria-pressed={tab === 'next'} onClick={() => setTab('next')}>
            Próximos ({upcoming.length})
          </button>
          <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>
            Histórico ({past.length})
          </button>
        </div>
        {list.length === 0 ? (
          <Empty title={tab === 'next' ? 'Nenhuma sessão marcada' : 'Seu histórico está vazio'}>
            <p>{tab === 'next' ? 'Quando você comprar, o ingresso com QR Code aparece aqui.' : 'Sessões assistidas ou canceladas ficam guardadas aqui.'}</p>
            <ButtonLink to="/ingressos">Escolher uma sessão</ButtonLink>
          </Empty>
        ) : (
          <ul className="ticket-list">
            {list.map((o) => {
              const status = orderStatus(o);
              return (
                <li key={o.id} className={`ticket-row ticket-row--${status.toLowerCase()}`}>
                  <img src={findMovie(o.session.movieId)?.poster} alt="" width={96} height={144} loading="lazy" />
                  <div>
                    <span className="badge">{status}</span>
                    <h2>{o.session.movieTitle}</h2>
                    <p>
                      {longDate(o.session.date)}, às {clock(o.session.time)}
                    </p>
                    <p className="muted">
                      {o.session.cinemaName}. {o.seats.length === 1 ? 'Assento' : 'Assentos'} {o.seats.map((s) => s.id).join(', ')}.
                    </p>
                    <p className="muted small">
                      {o.id}, {money(o.totals.total)}
                      {o.sample ? ' (pedido de exemplo)' : ''}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setOpenId(o.id)}>
                    Detalhes e QR
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {open && <Detail order={open} onClose={() => setOpenId(null)} />}
    </>
  );
}
