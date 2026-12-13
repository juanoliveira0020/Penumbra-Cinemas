import { Accessibility, Armchair, Car, Sofa, Volume2, Wine, type LucideIcon } from 'lucide-react';
import type { Cinema, ServiceKey } from '../../types';

const icons: Record<ServiceKey, LucideIcon> = { bar: Wine, parking: Car, access: Accessibility, lounge: Sofa, recliner: Armchair, sound: Volume2 };

export function ServiceList({ cinema }: { cinema: Cinema }) {
  return (
    <ul className="services">
      {cinema.services.map((s) => {
        const Icon = icons[s.key];
        return (
          <li key={s.key}>
            <Icon size={17} aria-hidden />
            {s.label}
          </li>
        );
      })}
    </ul>
  );
}
