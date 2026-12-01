import { paymentLinksService } from './commerce.service';
import { resetDb } from './mock/db';

beforeEach(() => resetDb());

describe('paymentLinksService.create', () => {
  it('generates the public URL from the id', async () => {
    const l = await paymentLinksService.create({
      customerId: 'cli-1',
      email: 'a@x.com',
      description: 'X',
      amount: 10,
      status: 'draft',
      sentAt: null,
      paidAt: null,
    });
    expect(l.url).toBe(`https://pay.inframerica.aero/pay/${l.id.slice(4)}`);
  });
});
