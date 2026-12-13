import { Check } from 'lucide-react';
import { Link } from 'react-router';

export const steps = [
  { label: 'Filme', to: '/ingressos' },
  { label: 'Cinema', to: '/ingressos' },
  { label: 'Sessão', to: '/ingressos' },
  { label: 'Assentos', to: '/comprar/assentos' },
  { label: 'Ingressos', to: '/comprar/ingressos' },
  { label: 'Combos', to: '/comprar/combos' },
  { label: 'Seus dados', to: '/comprar/dados' },
  { label: 'Pagamento', to: '/comprar/revisao' },
];

export function Progress({ current }: { current: number }) {
  return (
    <nav className="progress" aria-label="Etapas da compra">
      <p className="progress__mobile">
        Etapa {current + 1} de {steps.length}: {steps[current]?.label}
      </p>
      <ol>
        {steps.map((step, i) => (
          <li key={step.label} className={i < current ? 'is-done' : i === current ? 'is-current' : ''} aria-current={i === current ? 'step' : undefined}>
            {i < current ? (
              <Link to={step.to}>
                <Check size={13} aria-hidden />
                {step.label}
              </Link>
            ) : (
              <span>
                <b>{i + 1}</b>
                {step.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
