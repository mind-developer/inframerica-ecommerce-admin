import 'server-only';
import type { Concessionaire } from '@/types/concessionaires';
import type { Customer, CustomerInput } from '@/types/customers';
import type { Order, OrderInput } from '@/types/orders';
import type { PaymentLink, PaymentLinkInput } from '@/types/paymentLinks';
import { createCrudService } from './mock/crud';
import { getDb } from './mock/db';
import { latency, newId, nowIso } from './mock/table';

export const customersService = createCrudService<Customer, CustomerInput>(
  () => getDb().customers,
  (input) => ({ ...input, createdAt: nowIso().slice(0, 10) }),
  'cli',
);

export const ordersService = createCrudService<Order, OrderInput>(
  () => getDb().orders,
  (input) => ({ ...input, createdAt: nowIso() }),
  'pag',
);

const PAY_BASE = 'https://pay.inframerica.aero/pay';

/** Payment links: the server generates the public URL. */
export const paymentLinksService = {
  ...createCrudService<PaymentLink, PaymentLinkInput>(
    () => getDb().paymentLinks,
    (input) => ({ ...input, url: '', createdAt: nowIso() }),
    'lnk',
  ),
  async create(input: PaymentLinkInput): Promise<PaymentLink> {
    await latency();
    const id = newId('lnk');
    return getDb().paymentLinks.insert({ ...input, id, url: `${PAY_BASE}/${id.slice(4)}`, createdAt: nowIso() });
  },
};

export async function listConcessionaires(): Promise<Concessionaire[]> {
  await latency();
  return getDb().concessionaires.all();
}
