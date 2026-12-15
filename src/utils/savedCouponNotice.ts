import type { SavedCoupon } from '@/types/coupons';

type Notice = [title: string, message: string | undefined, kind: 'success' | 'warning'];

/** Toast after saving a coupon: what was done and, for a customer's coupon, whether the e-mail really left. */
export function savedCouponNotice({ emailSent }: Pick<SavedCoupon, 'emailSent'>, done: string): Notice {
  if (emailSent === undefined) return [done, undefined, 'success'];
  return emailSent
    ? [done, 'O cliente foi avisado por e-mail.', 'success']
    : [done, 'Não foi possível avisar o cliente por e-mail. Informe o código por outro canal.', 'warning'];
}
