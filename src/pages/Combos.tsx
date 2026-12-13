import { useNavigate } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { Loading } from '../components/ui/Feedback';
import { Quantity } from '../components/ui/Stepper';
import { useAsync } from '../hooks/useAsync';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useTitle } from '../hooks/useTitle';
import { catalog } from '../services/catalogService';
import { useBooking } from '../store/bookingStore';
import type { ConcessionCategory } from '../types';
import { money } from '../utils/format';

const order: ConcessionCategory[] = ['Combos', 'Pipoca', 'Bebidas', 'Extras'];

export default function Combos() {
  useTitle('Combos');
  const navigate = useNavigate();
  const { ready, totals, items } = useFlowGuard('tickets');
  const cart = useBooking((s) => s.cart);
  const setQty = useBooking((s) => s.setQty);
  const { data } = useAsync(catalog.concessions);
  if (!ready) return null;

  return (
    <FlowShell
      step={5}
      title="Algo para acompanhar?"
      lead="Retire no balcão ou, na Sala VIP, receba na poltrona. Esta etapa é opcional."
      back="/comprar/ingressos"
      next={{ label: items.length ? 'Continuar' : 'Seguir sem combos', onClick: () => navigate('/comprar/dados') }}
    >
      {!data ? (
        <Loading />
      ) : (
        order.map((category) => (
          <section key={category} className="shop">
            <h2>{category}</h2>
            <ul>
              {data
                .filter((p) => p.category === category)
                .map((p) => (
                  <li key={p.id} className={cart[p.id] ? 'is-in' : ''}>
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                    </div>
                    <b>{money(p.price)}</b>
                    <Quantity label={p.name} value={cart[p.id] ?? 0} onChange={(v) => setQty(p.id, v)} />
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
      <p className="subtotal" aria-live="polite">
        Subtotal da bombonière <strong>{money(totals.concessions)}</strong>
      </p>
    </FlowShell>
  );
}
