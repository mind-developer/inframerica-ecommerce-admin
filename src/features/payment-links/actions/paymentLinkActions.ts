'use server';

import { adminMutation } from '@/features/auth/server';
import { paymentLinksService } from '@/services/commerce.service';
import type { ActionResult } from '@/types/common';
import type { PaymentLink } from '@/types/paymentLinks';
import { paymentLinkSchema, type PaymentLinkFormValues } from '../schemas/paymentLinkSchema';

/** Creates the link as a draft, or creates and "sends" it (the e-mail is simulated). */
export async function createPaymentLink(
  values: PaymentLinkFormValues,
  sendNow: boolean,
): Promise<ActionResult<PaymentLink>> {
  const parsed = paymentLinkSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const { message: _message, ...rest } = parsed.data;
  return adminMutation('payment_links', ['payment-links'], () =>
    paymentLinksService.create({
      ...rest,
      status: sendNow ? 'sent' : 'draft',
      sentAt: sendNow ? new Date().toISOString() : null,
      paidAt: null,
    }),
  );
}

export async function sendPaymentLink(id: string): Promise<ActionResult<PaymentLink>> {
  return adminMutation('payment_links', ['payment-links'], () =>
    paymentLinksService.update(id, { status: 'sent', sentAt: new Date().toISOString() }),
  );
}

/**
 * Confirms the payment of a link. Orders now live in the API and are opened by the store's checkout;
 * registering a link as an order waits for payment links in the API (with the gateway).
 */
export async function markPaymentLinkPaid(id: string): Promise<ActionResult<PaymentLink>> {
  return adminMutation('payment_links', ['payment-links'], () =>
    paymentLinksService.update(id, { status: 'paid', paidAt: new Date().toISOString() }),
  );
}

export async function deletePaymentLink(id: string): Promise<ActionResult<unknown>> {
  return adminMutation('payment_links', ['payment-links'], () => paymentLinksService.remove(id));
}
