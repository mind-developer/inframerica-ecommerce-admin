'use server';

import { adminMutation } from '@/features/auth/server';
import { couponsService } from '@/services/coupons.service';
import type { ActionResult } from '@/types/common';
import type { CouponInput, SavedCoupon } from '@/types/coupons';
import { couponSchema, type CouponFormValues } from '../schemas/couponSchema';

export async function saveCoupon(id: string | null, values: CouponFormValues): Promise<ActionResult<SavedCoupon>> {
  const parsed = couponSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const { validUntil, customerId, ...rest } = parsed.data;
  const input: CouponInput = { ...rest, validUntil: validUntil || null, customerId: customerId || null };
  return adminMutation('coupons', ['coupons'], () =>
    id ? couponsService.update(id, input) : couponsService.create(input),
  );
}

export async function deleteCoupon(id: string): Promise<ActionResult<unknown>> {
  return adminMutation('coupons', ['coupons'], () => couponsService.remove(id));
}
