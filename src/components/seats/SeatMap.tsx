import { Accessibility, Maximize2, Minimize2 } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import type { Seat, SeatKind, SeatLayout } from '../../types';
import { seatKindLabel, seatSurcharge } from '../../utils/pricing';
import { money } from '../../utils/format';

interface Props {
  layout: SeatLayout;
  occupied: Set<string>;
  selected: string[];
  onToggle: (seatId: string) => void;
}

export function SeatMap({ layout, occupied, selected, onToggle }: Props) {
  const [overview, setOverview] = useState(false);
  const [focus, setFocus] = useState<string>(() => layout.rows[Math.floor(layout.rows.length / 2)]?.seats[0]?.id ?? '');
  const root = useRef<HTMLDivElement>(null);

  // setas movem o foco; Enter e espaço selecionam (comportamento nativo do botão)
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, rowIndex: number, seat: Seat) => {
    const move: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    const step = move[e.key];
    if (!step) return;
    e.preventDefault();
    const row = layout.rows[rowIndex + step[0]];
    if (!row) return;
    const target = step[0] === 0
      ? row.seats[row.seats.findIndex((s) => s.id === seat.id) + step[1]]
      : [...row.seats].sort((a, b) => Math.abs(a.col - seat.col) - Math.abs(b.col - seat.col))[0];
    if (!target) return;
    setFocus(target.id);
    root.current?.querySelector<HTMLButtonElement>(`[data-seat="${target.id}"]`)?.focus();
  };

  const kinds = [...new Set(layout.rows.flatMap((r) => r.seats.map((s) => s.kind)))] as SeatKind[];

  return (
    <div className="seatmap">
      <button type="button" className="seatmap__zoom" onClick={() => setOverview((v) => !v)} aria-pressed={overview}>
        {overview ? <Maximize2 size={15} aria-hidden /> : <Minimize2 size={15} aria-hidden />}
        {overview ? 'Ampliar assentos' : 'Ver sala inteira'}
      </button>
      <div className="seatmap__scroll" tabIndex={-1}>
        <div
          ref={root}
          className={`seatmap__room seatmap__room--${layout.kind}${overview ? ' is-overview' : ''}`}
          style={{ ['--cols' as string]: layout.columns }}
        >
          <div className="screen" aria-hidden>
            <span>Tela</span>
          </div>
          {layout.rows.map((row, rowIndex) => (
            <div key={row.label} className="seatrow" role="group" aria-label={`Fileira ${row.label}`}>
              <span className="seatrow__label" aria-hidden>
                {row.label}
              </span>
              {row.seats.map((seat) => {
                const isOccupied = occupied.has(seat.id);
                const isSelected = selected.includes(seat.id);
                const pairSide = seat.pairId ? (seat.number % 2 === 1 ? ' seat--left' : ' seat--right') : '';
                const extra = seatSurcharge[seat.kind] ? `, mais ${money(seatSurcharge[seat.kind])}` : '';
                return (
                  <button
                    type="button"
                    key={seat.id}
                    data-seat={seat.id}
                    className={`seat seat--${seat.kind}${pairSide}${isOccupied ? ' is-occupied' : ''}${isSelected ? ' is-selected' : ''}`}
                    style={{ gridColumn: seat.col + 1 }}
                    aria-label={`Assento ${seat.id}, ${seatKindLabel[seat.kind]}${extra}, ${isOccupied ? 'ocupado' : isSelected ? 'selecionado' : 'disponível'}`}
                    aria-pressed={isSelected}
                    aria-disabled={isOccupied}
                    tabIndex={seat.id === focus ? 0 : -1}
                    onFocus={() => setFocus(seat.id)}
                    onKeyDown={(e) => onKeyDown(e, rowIndex, seat)}
                    onClick={() => onToggle(seat.id)}
                  >
                    {seat.kind === 'accessible' && !isSelected ? <Accessibility aria-hidden /> : <span aria-hidden>{seat.number}</span>}
                  </button>
                );
              })}
              <span className="seatrow__label" aria-hidden style={{ gridColumn: layout.columns + 2 }}>
                {row.label}
              </span>
            </div>
          ))}
        </div>
      </div>
      <ul className="legend" aria-label="Legenda">
        {kinds.map((kind) => (
          <li key={kind}>
            <i className={`seat seat--${kind}`} aria-hidden>
              {kind === 'accessible' && <Accessibility aria-hidden />}
            </i>
            {seatKindLabel[kind]}
            {seatSurcharge[kind] ? ` (+ ${money(seatSurcharge[kind])})` : ''}
          </li>
        ))}
        <li>
          <i className="seat is-selected" aria-hidden />
          Selecionado
        </li>
        <li>
          <i className="seat is-occupied" aria-hidden />
          Ocupado
        </li>
      </ul>
    </div>
  );
}
