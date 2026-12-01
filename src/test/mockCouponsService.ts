/**
 * In-memory stand-in for `services/coupons.service` (the API), over the mock db's seed coupons.
 * Like the API: the code goes upper-case, a repeated one is refused, and uses start at zero.
 * `test/setup.ts` installs it for every test; `coupons.service.test.ts` tests the real one.
 */
import { createCrudService } from '@/services/mock/crud';
import { getDb } from '@/services/mock/db';
import { nowIso } from '@/services/mock/table';
import type { Id } from '@/types/common';
import type { CouponInput, Coupon } from '@/types/coupons';

const crud = createCrudService<Coupon, CouponInput>(
  () => getDb().coupons,
  (input) => ({ ...input, uses: 0, createdAt: nowIso() }),
  'cup',
);

const normalized = async (input: CouponInput, id?: Id) => {
  const code = input.code.trim().toUpperCase();
  if ((await crud.list()).some((c) => c.code === code && c.id !== id))
    throw new Error('Já existe um cupom com este código');
  return { ...input, code };
};

export const couponsService = {
  list: crud.list,
  create: async (input: CouponInput) => crud.create(await normalized(input)),
  update: async (id: Id, input: CouponInput) => crud.update(id, await normalized(input, id)),
  remove: async (id: Id) => {
    await crud.remove(id);
  },
};
