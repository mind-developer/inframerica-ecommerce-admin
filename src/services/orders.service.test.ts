import type { ApiOrder } from './orders.service';

// setup.ts swaps this module for the mock db; here we test the real mapping.
const { toOrder } = await vi.importActual<typeof import('./orders.service')>('./orders.service');

describe('toOrder', () => {
  it('turns seats into one line per course and keeps net and gross apart', () => {
    const api: ApiOrder = {
      id: 'o-1',
      number: 'INF-12345678',
      customerId: 'c-1',
      customerName: 'ACME',
      status: 'pending',
      method: null,
      serviceType: 'training',
      subtotal: 300,
      discount: 30,
      total: 270,
      couponCode: 'X',
      createdAt: '2026-12-10T10:00:00.000Z',
      paidAt: null,
      canceledAt: null,
      cancellationReason: null,
      seats: [
        { courseId: 'a', title: 'AVSEC', pricePaid: 100 },
        { courseId: 'a', title: 'AVSEC', pricePaid: 100 },
        { courseId: 'b', title: 'NR-10', pricePaid: 100 },
      ],
    };
    const order = toOrder(api);
    expect(order).toMatchObject({
      reference: 'INF-12345678',
      customerName: 'ACME',
      amount: 270,
      subtotal: 300,
      discountAmount: 30,
      method: 'pix',
      description: 'AVSEC — 2 vagas + NR-10 — 1 vaga',
      items: [
        { courseId: 'a', quantity: 2, unitPrice: 100 },
        { courseId: 'b', quantity: 1, unitPrice: 100 },
      ],
    });
  });
});
