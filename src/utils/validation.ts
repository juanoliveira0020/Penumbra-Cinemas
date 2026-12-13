import type { Buyer } from '../types';

export const digits = (value: string): string => value.replace(/\D/g, '');

export function maskCpf(value: string): string {
  return digits(value).slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskPhone(value: string): string {
  const d = digits(value).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const split = d.length === 11 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
}

export function isValidCpf(value: string): boolean {
  const d = digits(value);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const check = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return check(9) === Number(d[9]) && check(10) === Number(d[10]);
}

export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export type BuyerErrors = Partial<Record<keyof Buyer, string>>;

export function validateBuyer(buyer: Buyer): BuyerErrors {
  const errors: BuyerErrors = {};
  if (buyer.name.trim().split(/\s+/).filter((p) => p.length > 1).length < 2) errors.name = 'Informe nome e sobrenome.';
  if (!isValidCpf(buyer.cpf)) errors.cpf = 'CPF inválido. Confira os 11 números.';
  if (!isValidEmail(buyer.email)) errors.email = 'Digite um e-mail como nome@exemplo.com.';
  const phone = digits(buyer.phone);
  if (phone.length < 10) errors.phone = 'Informe DDD e número.';
  return errors;
}

/** Guardamos apenas o CPF mascarado no pedido. */
export function hideCpf(value: string): string {
  const d = digits(value);
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}
