/** In-memory stand-in for `services/orders.service` (the API), over the mock db's orders. `test/setup.ts` installs it. */
import { getDb } from '@/services/mock/db';
import { nowIso } from '@/services/mock/table';
import type { Id } from '@/types/common';

const table = () => getDb().orders;

export const ordersService = {
  list: async () => table().all(),
  get: async (id: Id) => table().find(id),
  setStatus: async (id: Id, status: 'paid' | 'failed' | 'refunded', reason?: string) =>
    table().update(id, {
      status,
      ...(status === 'paid' ? { paidAt: nowIso() } : {}),
      ...(status === 'refunded' ? { canceledAt: nowIso(), cancellationReason: reason } : {}),
    }),
};
