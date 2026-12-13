import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (value: number) => void;
}

export function Quantity({ value, min = 0, max = 20, label, onChange }: Props) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Remover: ${label}`}>
        <Minus size={16} aria-hidden />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Adicionar: ${label}`}>
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
