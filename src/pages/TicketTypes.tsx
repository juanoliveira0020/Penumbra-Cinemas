import { motion } from 'framer-motion';
import { Check, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { FlowShell } from '../components/checkout/FlowShell';
import { Quantity } from '../components/ui/Stepper';
import { useFlowGuard } from '../hooks/useFlowGuard';
import { useTitle } from '../hooks/useTitle';
import { useBooking } from '../store/bookingStore';
import { useUi } from '../store/uiStore';
import type { HalfCategory, HalfProof } from '../types';
import { money, plural } from '../utils/format';
import { isProofComplete } from '../utils/pricing';

const categories: HalfCategory[] = ['Estudante', 'Pessoa idosa (60+)', 'Pessoa com deficiência', 'Jovem de baixa renda (ID Jovem)'];

function Proof({ index, proof, seat }: { index: number; proof: HalfProof; seat: string }) {
  const setProof = useBooking((s) => s.setProof);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!proof.category) return setError('Escolha a categoria da meia-entrada.');
    if (proof.document.trim().length < 4) return setError('Digite ao menos 4 caracteres do comprovante. Pode ser um número inventado.');
    setError('');
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      setProof(index, { validated: true });
      useUi.getState().clearErrors();
    }, 700);
  };

  return (
    <motion.fieldset className={proof.validated ? 'proof is-valid' : 'proof'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <legend>Meia-entrada do assento {seat}</legend>
      <label className="field">
        <span>Categoria</span>
        <select value={proof.category} onChange={(e) => setProof(index, { category: e.target.value as HalfCategory | '', validated: false })}>
          <option value="">Selecione</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Número do comprovante (fictício)</span>
        <input value={proof.document} maxLength={20} placeholder="Ex.: DEMO-2026" onChange={(e) => setProof(index, { document: e.target.value, validated: false })} />
      </label>
      {proof.validated ? (
        <p className="proof__ok" role="status">
          <Check size={16} aria-hidden />
          Validado na demonstração
        </p>
      ) : (
        <button type="button" className="btn btn--ghost btn--sm" onClick={validate} disabled={checking}>
          {checking && <LoaderCircle size={15} className="spin" aria-hidden />}
          {checking ? 'Validando' : 'Validar'}
        </button>
      )}
      {error && (
        <p className="field__note proof__error" role="alert">
          {error}
        </p>
      )}
    </motion.fieldset>
  );
}

export default function TicketTypes() {
  useTitle('Ingressos');
  const navigate = useNavigate();
  const { ready, session, lines, seats } = useFlowGuard('seats');
  const halfCount = useBooking((s) => s.halfCount);
  const setHalf = useBooking((s) => s.setHalfCount);
  const proofs = useBooking((s) => s.proofs);
  const notify = useUi((s) => s.notify);

  if (!ready || !session) return null;
  const halfLines = lines.filter((l) => l.ticket === 'meia');
  const pending = proofs.slice(0, halfCount).filter((p) => !isProofComplete(p)).length;

  const next = () => {
    if (pending) return notify(`Falta validar ${plural(pending, 'meia-entrada', 'meias-entradas')}.`, 'error');
    navigate('/comprar/combos');
  };

  return (
    <FlowShell step={4} title="Inteira ou meia?" lead={`Distribua os ${plural(seats.length, 'ingresso', 'ingressos')} desta compra.`} back="/comprar/assentos" next={{ label: 'Continuar', onClick: next }}>
      <ul className="types">
        <li>
          <div>
            <h2>Inteira</h2>
            <p>{money(session.price)} por pessoa</p>
          </div>
          <Quantity label="Inteira" value={seats.length - halfCount} max={seats.length} onChange={(v) => setHalf(seats.length - v)} />
        </li>
        <li>
          <div>
            <h2>Meia-entrada</h2>
            <p>{money(session.price / 2)} por pessoa, com comprovante na entrada</p>
          </div>
          <Quantity label="Meia-entrada" value={halfCount} max={seats.length} onChange={setHalf} />
        </li>
      </ul>
      <p className="muted small">
        {seats.length} {seats.length === 1 ? 'assento escolhido' : 'assentos escolhidos'}. Para mudar a quantidade de ingressos, volte ao mapa.
      </p>
      {halfLines.length > 0 && (
        <div className="proofs">
          <p className="notice">Validação simulada: nenhum documento é consultado nem armazenado. Não use dados reais.</p>
          {halfLines.map((line, i) => proofs[i] && <Proof key={line.seat.id} index={i} proof={proofs[i]!} seat={line.seat.id} />)}
        </div>
      )}
    </FlowShell>
  );
}
