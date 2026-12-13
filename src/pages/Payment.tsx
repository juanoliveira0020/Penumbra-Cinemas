import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, LoaderCircle, TriangleAlert } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { Button, ButtonLink } from '../components/ui/Button';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useNow } from '../hooks/useNow';
import { useTitle } from '../hooks/useTitle';
import { buildOrder, paymentLabel } from '../services/orderService';
import { charge, processingSteps, type Scenario } from '../services/paymentService';
import { occupiedSeats } from '../services/seatService';
import { useBooking } from '../store/bookingStore';
import { useBuyer } from '../store/buyerStore';
import { useOrders } from '../store/orderStore';
import { useUi } from '../store/uiStore';
import type { PaymentMethod } from '../types';
import { money } from '../utils/format';

type Status = { kind: 'idle' } | { kind: 'processing'; step: number } | { kind: 'failed'; message: string } | { kind: 'done' };

const PIX_CODE = 'PENUMBRA-PIX-DEMONSTRATIVO-NAO-E-UM-PAGAMENTO-REAL';

function Pix({ amount, onPay }: { amount: number; onPay: (s: Scenario) => void }) {
  const notify = useUi((s) => s.notify);
  const [expires, setExpires] = useState(() => Date.now() + 5 * 60_000);
  const now = useNow();
  const left = Math.max(0, Math.ceil((expires - now) / 1000));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PIX_CODE);
      notify('Código de demonstração copiado.', 'success');
    } catch {
      notify('Não foi possível copiar. Selecione o código e copie manualmente.', 'error');
    }
  };

  return (
    <div className="pix">
      <div className="pix__qr">
        {left > 0 ? <QRCodeSVG value={PIX_CODE} size={180} bgColor="#F0E8DC" fgColor="#141312" title="QR Code PIX demonstrativo" /> : <p>Código expirado</p>}
      </div>
      <div>
        <p className="pix__amount">{money(amount)}</p>
        <p>
          {left > 0 ? `Este código vale por mais ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}.` : 'Gere um novo código para continuar.'}
        </p>
        <code className="pix__code">{PIX_CODE}</code>
        <div className="actions">
          <Button variant="ghost" size="sm" onClick={copy}>
            <Copy size={15} aria-hidden />
            Copiar código
          </Button>
          {left === 0 && (
            <Button size="sm" onClick={() => setExpires(Date.now() + 5 * 60_000)}>
              Gerar novo código
            </Button>
          )}
        </div>
        <p className="muted small">Não há banco envolvido. Use os botões abaixo para representar a resposta.</p>
        <div className="actions">
          <Button onClick={() => onPay('approve')} disabled={left === 0}>
            Simular pagamento aprovado
          </Button>
          <Button variant="quiet" onClick={() => onPay('decline')}>
            Simular falha
          </Button>
        </div>
      </div>
    </div>
  );
}

function Card({ method, amount, onPay }: { method: 'credit' | 'debit'; amount: number; onPay: (s: Scenario) => void }) {
  const [scenario, setScenario] = useState<Scenario>('approve');
  const [installments, setInstallments] = useState(1);
  return (
    <div className="card-pay">
      <p className="notice">Nenhum dado de cartão é solicitado. Escolha um cartão de teste e o resultado que ele produz.</p>
      <div className="testcards" role="radiogroup" aria-label="Cartão de teste">
        {(
          [
            ['approve', '0000', 'Aprovado'],
            ['decline', '0002', 'Recusado'],
          ] as const
        ).map(([id, end, label]) => (
          <button type="button" role="radio" aria-checked={scenario === id} key={id} className={`testcard testcard--${id}`} onClick={() => setScenario(id)}>
            <span>Penumbra, {method === 'credit' ? 'crédito' : 'débito'} de teste</span>
            <strong>•••• •••• •••• {end}</strong>
            <em>{label}</em>
          </button>
        ))}
      </div>
      {method === 'credit' && (
        <label className="select">
          <span>Parcelas</span>
          <select value={installments} onChange={(e) => setInstallments(Number(e.target.value))}>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {n} × de {money(amount / n)} sem juros
              </option>
            ))}
          </select>
        </label>
      )}
      <Button onClick={() => onPay(scenario)}>Pagar {money(amount)} (simulado)</Button>
    </div>
  );
}

export default function Payment() {
  useTitle('Pagamento');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const running = useRef(false);
  const { ready, session, lines, totals, coupon } = useFlowGuard('buyer');
  const raw = params.get('metodo');
  const method: PaymentMethod = raw === 'credit' || raw === 'debit' ? raw : 'pix';

  // depois de aprovado, a tela continua montada até a confirmação assumir
  if (status.kind !== 'done' && (!ready || !session)) return null;

  const pay = async (scenario: Scenario) => {
    if (running.current || !session) return;
    running.current = true;
    try {
      const result = await charge({ method, amount: totals.total, scenario }, (step) => setStatus({ kind: 'processing', step }));
      if (!result.ok) return setStatus({ kind: 'failed', message: result.message });

      // última checagem de disponibilidade antes de emitir
      const occupied = occupiedSeats(session, useOrders.getState().orders);
      if (lines.some((l) => occupied.has(l.seat.id))) {
        return setStatus({ kind: 'failed', message: 'Um dos assentos foi vendido enquanto você pagava. Nada foi cobrado. Volte ao mapa e escolha outro.' });
      }
      const order = buildOrder({ session, lines, cart: useBooking.getState().cart, coupon, buyer: useBuyer.getState().buyer, method });
      setStatus({ kind: 'done' });
      useBooking.setState({ placing: true });
      useOrders.getState().add(order);
      navigate(`/pedido/${order.id}`, { replace: true, state: { fresh: true } });
    } catch {
      setStatus({ kind: 'failed', message: 'A simulação parou antes de terminar. Tente de novo.' });
    } finally {
      running.current = false;
    }
  };

  return (
    <>
      {status.kind !== 'done' && (
        <FlowShell step={7} title={paymentLabel[method]} lead="Ambiente de demonstração: nenhum valor é cobrado." back={`/comprar/revisao?metodo=${method}`} locked={status.kind === 'processing'}>
          {status.kind === 'failed' ? (
            <motion.div className="failure" role="alert" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <TriangleAlert size={34} aria-hidden />
              <h2>Pagamento não aprovado</h2>
              <p>{status.message}</p>
              <div className="actions">
                <Button onClick={() => setStatus({ kind: 'idle' })}>Tentar novamente</Button>
                <ButtonLink to={`/comprar/revisao?metodo=${method}`} variant="ghost">
                  Trocar forma de pagamento
                </ButtonLink>
              </div>
            </motion.div>
          ) : method === 'pix' ? (
            <Pix amount={totals.total} onPay={pay} />
          ) : (
            <Card method={method} amount={totals.total} onPay={pay} />
          )}
        </FlowShell>
      )}
      {createPortal(
        <AnimatePresence>
          {status.kind === 'processing' && (
            <motion.div className="processing" role="alertdialog" aria-label="Processando pagamento simulado" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LoaderCircle size={46} className="spin" aria-hidden />
              <ul aria-live="assertive">
                {processingSteps.map((label, i) => (
                  <li key={label} className={i < status.step ? 'is-done' : i === status.step ? 'is-now' : ''}>
                    {i < status.step && <Check size={15} aria-hidden />}
                    {label}
                  </li>
                ))}
              </ul>
              <p>Pagamento demonstrativo</p>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
