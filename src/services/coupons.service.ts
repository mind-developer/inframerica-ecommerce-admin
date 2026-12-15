/** Coupons, from inframerica-ecommerce-api. The API stores the code upper-case and refuses a repeated one. */
import 'server-only';
import type { Id } from '@/types/common';
import type { Coupon, CouponInput, SavedCoupon } from '@/types/coupons';
import { adminRead, adminWrite } from './api/adminApi';

const notFound = 'Cupom não encontrado';
const conflicts = {
  'code-taken': 'Já existe um cupom com este código',
  'unknown-course': 'Um dos cursos escolhidos não existe mais',
  'unknown-customer': 'O cliente escolhido não existe mais',
};

/** A write always answers the row. */
const row = (c: SavedCoupon | null): SavedCoupon => {
  if (!c) throw new Error('Resposta vazia da API');
  return c;
};

export const couponsService = {
  /** Every coupon, newest first. */
  list: () => adminRead<Coupon[]>('/admin/coupons'),

  create: async (input: CouponInput) =>
    row(await adminWrite<SavedCoupon>('/admin/coupons', 'POST', { body: input, conflicts, notFound })),

  update: async (id: Id, input: CouponInput) =>
    row(await adminWrite<SavedCoupon>(`/admin/coupons/${id}`, 'PATCH', { body: input, conflicts, notFound })),

  remove: async (id: Id) => {
    await adminWrite(`/admin/coupons/${id}`, 'DELETE', { notFound });
  },
};
