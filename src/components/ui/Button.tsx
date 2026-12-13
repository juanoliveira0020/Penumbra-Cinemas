import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type Variant = 'primary' | 'ghost' | 'quiet';

const cls = (variant: Variant, size: 'md' | 'sm', extra?: string) =>
  ['btn', `btn--${variant}`, size === 'sm' ? 'btn--sm' : '', extra ?? ''].filter(Boolean).join(' ');

interface Common {
  variant?: Variant;
  size?: 'md' | 'sm';
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cls(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant = 'primary', size = 'md', to, className, children }: Common & { to: string; className?: string }) {
  return (
    <Link to={to} className={cls(variant, size, className)}>
      {children}
    </Link>
  );
}
