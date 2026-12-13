import { CreditCard, Landmark, QrCode, Tag } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { useCheckout } from '../hooks/useCheckout';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useTitle } from '../hooks/useTitle';
import { useBooking } from '../store/bookingStore';
import { useBuyer } from '../store/buyerStore';
import { useUi } from '../store/uiStore';
import type { PaymentMethod } from '../types';
import { clock, longDate, money } from '../utils/format';
import { coupons, isCoupon, seatKindLabel, SERVICE_FEE } from '../utils/pricing';

const methods: { id: PaymentMethod; label: string; note: string; icon: typeof QrCode }[] = [
  { id: 'pix', label: 'PIX demonstrativo', note: 'QR Code de mentira, aprovação na hora', icon: QrCode },
  { id: 'credit', label: 'Crédito demonstrativo', note: 'Cartões de teste, em até 3 vezes', icon: CreditCard },
  { id: 'debit', label: 'Débito demonstrativo', note: 'Cartão de teste, à vista', icon: Landmark },
];

function Coupon() {
  const coupon = useBooking((s) => s.coupon);
  const setCoupon = useBooking((s) => s.setCoupon);
  const concessions = useCheckout().totals.concessions;
  const notify = useUi((s) => s.notify);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const apply = (e: FormEvent) => {
    e.preventDefault();
    const code = value.trim().toUpperCase();
    if (!isCoupon(code)) return setError('Cupom não encontrado. Tente PRIMEIRASESSAO ou PIPOCA10.');
    if (code === 'PIPOCA10' && concessions < 40) return setError('PIPOCA10 vale a partir de R$ 40 na bombonière.');
    setError('');
    setValue('');
    setCoupon(code);
    notify('Desconto aplicado.', 'success');
  };

  return (
    <div className="coupon">
      {coupon && isCoupon(coupon) ? (
        <p>
          <Tag size={16} aria-hidden />
          {coupon}: {coupons[coupon].label}
          <button type="button" className="text-link" onClick={() => setCoupon(null)}>
            Remover
          </button>
        </p>
      ) : (
        <form onSubmit={apply}>
          <label className="field">
            <span>Cupom de desconto</span>
            <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="PRIMEIRASESSAO" autoCapitalize="characters" />
          </label>
          <button type="submit" className="btn btn--ghost btn--sm">
            Aplicar
          </button>
        </form>
      )}
      {error && (
        <p className="field__note proof__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Checkout() {
  useTitle('Revisão');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { ready, session, movie, cinema, room, lines, items, totals } = useFlowGuard('buyer');
  const buyer = useBuyer((s) => s.buyer);
  const notify = useUi((s) => s.notify);
  const [method, setMethod] = useState<PaymentMethod>((params.get('metodo') as PaymentMethod) || 'pix');
  const [agreed, setAgreed] = useState(false);
  if (!ready || !session || !movie || !cinema) return null;

  const next = () => {
    if (!agreed) {
      document.getElementById('agree')?.focus();
      return notify('Confirme que você entendeu que o pagamento é simulado.', 'error');
    }
    navigate(`/comprar/pagamento?metodo=${method}`);
  };

  const row = (label: string, value: string, edit?: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
      {edit && (
        <Link to={edit} className="text-link">
          Alterar
        </Link>
      )}
    </div>
  );

  return (
    <FlowShell step={7} title="Confira antes de pagar" back="/comprar/dados" next={{ label: 'Ir para o pagamento', onClick: next }}>
      <dl className="review">
        {row('Filme', movie.title, '/ingressos')}
        {row('Cinema', `${cinema.name}, ${cinema.address}`)}
        {row('Data', longDate(session.date))}
        {row('Sessão', `${clock(session.time)}, ${room?.name}, ${session.format}, ${session.language.toLowerCase()}`)}
        {row('Assentos', lines.map((l) => `${l.seat.id} (${seatKindLabel[l.seat.kind].toLowerCase()})`).join(', '), '/comprar/assentos')}
        {row('Ingressos', `${lines.filter((l) => l.ticket === 'inteira').length} inteira, ${lines.filter((l) => l.ticket === 'meia').length} meia: ${money(totals.tickets)}`, '/comprar/ingressos')}
        {row('Combos', items.length ? `${items.map((i) => `${i.qty} × ${i.product.name}`).join(', ')}: ${money(totals.concessions)}` : 'Nenhum', '/comprar/combos')}
        {totals.seatExtras > 0 && row('Assentos especiais', money(totals.seatExtras))}
        {row('Taxas', `${money(totals.fees)} (${money(SERVICE_FEE)} por ingresso)`)}
        {row('Descontos', totals.discountTotal ? `- ${money(totals.discountTotal)}` : 'Nenhum')}
        {row('Comprador', `${buyer.name}, ${buyer.email}`, '/comprar/dados')}
      </dl>
      <Coupon />
      <p className="review__total">
        Total <strong>{money(totals.total)}</strong>
      </p>

      <h2>Como você quer pagar?</h2>
      <div className="methods" role="radiogroup" aria-label="Forma de pagamento">
        {methods.map(({ id, label, note, icon: Icon }) => (
          <button type="button" role="radio" aria-checked={method === id} key={id} onClick={() => setMethod(id)}>
            <Icon size={22} aria-hidden />
            <strong>{label}</strong>
            <span>{note}</span>
          </button>
        ))}
      </div>
      <label className="check">
        <input id="agree" type="checkbox" checked={agreed} onChange={(e) => {
          setAgreed(e.target.checked);
          if (e.target.checked) useUi.getState().clearErrors();
        }} />
        <span>Entendo que este pagamento é simulado: nada será cobrado e o ingresso não vale para entrada.</span>
      </label>
    </FlowShell>
  );
}
