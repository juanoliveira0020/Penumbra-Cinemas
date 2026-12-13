import { parseDate, relativeDay, upcomingDates } from '../../utils/date';
import { longDate } from '../../utils/format';

interface Props {
  value: string;
  onChange: (date: string) => void;
  isAvailable?: (date: string) => boolean;
  days?: number;
}

/** Calendário horizontal dos próximos dias. */
export function DateRail({ value, onChange, isAvailable, days = 7 }: Props) {
  return (
    <div className="rail" role="group" aria-label="Escolha o dia">
      {upcomingDates(days).map((date) => {
        const d = parseDate(date);
        const open = isAvailable?.(date) ?? true;
        return (
          <button
            type="button"
            key={date}
            className={date === value ? 'rail__day is-selected' : 'rail__day'}
            aria-pressed={date === value}
            aria-label={longDate(date)}
            disabled={!open}
            onClick={() => onChange(date)}
          >
            <span>{relativeDay(date)}</span>
            <strong>{d.getDate()}</strong>
            <span>{d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
          </button>
        );
      })}
    </div>
  );
}
