/**
 * Gateway simulado. Nenhum dado de cartão é pedido, enviado ou armazenado.
 * Uma integração real substituiria `charge` por chamadas ao provedor de pagamento.
 */
import type { PaymentMethod } from '../types';

export type Scenario = 'approve' | 'decline';

export interface ChargeRequest {
  method: PaymentMethod;
  amount: number;
  scenario: Scenario;
}

export type ChargeResult = { ok: true } | { ok: false; message: string };

export const processingSteps = ['Confirmando sua reserva', 'Autorizando o pagamento simulado', 'Emitindo seus ingressos'];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const declineMessage: Record<PaymentMethod, string> = {
  pix: 'O PIX simulado expirou sem confirmação. Nenhum valor foi cobrado.',
  credit: 'O cartão de demonstração foi recusado pelo banco simulado. Nenhum valor foi cobrado.',
  debit: 'Saldo insuficiente no cartão de débito de demonstração. Nenhum valor foi cobrado.',
};

export async function charge(request: ChargeRequest, onStep: (index: number) => void): Promise<ChargeResult> {
  onStep(0);
  await wait(800);
  onStep(1);
  await wait(1200);
  if (request.amount <= 0) return { ok: false, message: 'O valor do pedido é inválido.' };
  if (request.scenario === 'decline') return { ok: false, message: declineMessage[request.method] };
  onStep(2);
  await wait(800);
  return { ok: true };
}
