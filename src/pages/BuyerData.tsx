import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useTitle } from '../hooks/useTitle';
import { useBuyer } from '../store/buyerStore';
import { useProfile } from '../store/profileStore';
import type { Buyer } from '../types';
import { maskCpf, maskPhone, validateBuyer } from '../utils/validation';

export default function BuyerData() {
  useTitle('Seus dados');
  const navigate = useNavigate();
  const { ready } = useFlowGuard('tickets');
  const buyer = useBuyer((s) => s.buyer);
  const setBuyer = useBuyer((s) => s.setBuyer);
  const [touched, setTouched] = useState<Partial<Record<keyof Buyer, boolean>>>({});
  if (!ready) return null;

  const errors = validateBuyer(buyer);
  const shown = (key: keyof Buyer) => (touched[key] ? errors[key] : undefined);
  const touch = (key: keyof Buyer) => setTouched((t) => ({ ...t, [key]: true }));

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    setTouched({ name: true, cpf: true, email: true, phone: true });
    const first = (['name', 'cpf', 'email', 'phone'] as const).find((k) => errors[k]);
    if (first) document.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    else navigate('/comprar/revisao');
  };

  const fill = () => {
    const { name, email } = useProfile.getState();
    // CPF de teste, com dígitos válidos e sem titular
    setBuyer({ name, email, cpf: '111.444.777-35', phone: '(11) 90000-0000' });
    setTouched({});
  };

  return (
    <FlowShell step={6} title="Quem vai receber o ingresso?" lead="Ficam apenas neste navegador, enquanto a aba estiver aberta." back="/comprar/combos" next={{ label: 'Revisar pedido', onClick: () => submit() }}>
      <p className="notice">Esta é uma demonstração. Prefira dados fictícios.</p>
      <Button variant="ghost" size="sm" onClick={fill}>
        Preencher com dados de exemplo
      </Button>
      <form className="form" onSubmit={submit} noValidate>
        <Field name="name" label="Nome completo" autoComplete="name" value={buyer.name} error={shown('name')} onChange={(e) => setBuyer({ name: e.target.value })} onBlur={() => touch('name')} />
        <Field name="cpf" label="CPF" inputMode="numeric" placeholder="000.000.000-00" value={buyer.cpf} error={shown('cpf')} onChange={(e) => setBuyer({ cpf: maskCpf(e.target.value) })} onBlur={() => touch('cpf')} />
        <Field name="email" label="E-mail" type="email" autoComplete="email" value={buyer.email} error={shown('email')} onChange={(e) => setBuyer({ email: e.target.value })} onBlur={() => touch('email')} />
        <Field name="phone" label="Telefone" type="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={buyer.phone} error={shown('phone')} onChange={(e) => setBuyer({ phone: maskPhone(e.target.value) })} onBlur={() => touch('phone')} />
        <button type="submit" hidden />
      </form>
    </FlowShell>
  );
}
