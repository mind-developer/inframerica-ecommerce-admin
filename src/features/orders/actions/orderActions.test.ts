import { getDb, resetDb } from '@/services/mock/db';
import { ordersService } from '@/services/orders.service';
import { cookieJar } from '@/test/cookieJar';
import { signInAs } from '@/test/session';
import { cancelOrder, confirmPayment, setStudentCohort } from './orderActions';

// Customers come from the API; here, the mock db's.
vi.mock('@/services/customers.service', () => ({
  getCustomer: async (id: string) => getDb().customers.find(id),
}));

const NOW = new Date('2026-04-25T12:00:00Z');

beforeEach(() => {
  resetDb();
  cookieJar.clear();
  signInAs('usr-0');
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('cancelOrder', () => {
  it('requires a reason', async () => {
    expect(await cancelOrder('pag-7', ' ')).toEqual({
      ok: false,
      error: 'Informe a justificativa antes de confirmar.',
    });
  });

  it('cancels a recently paid order and records reason and date', async () => {
    const r = await cancelOrder('pag-7', 'Pedido em duplicidade');
    expect(r).toEqual({ ok: true, data: { email: 'joao.pereira@gmail.com' } });
    expect(await ordersService.get('pag-7')).toMatchObject({
      status: 'refunded',
      cancellationReason: 'Pedido em duplicidade',
      canceledAt: NOW.toISOString(),
    });
  });

  it('blocks pending orders, already canceled ones and expired windows', async () => {
    expect((await cancelOrder('pag-4', 'x')).ok).toBe(false);
    // pag-9 has no items, so it inherits the customer's students; a started training is reported first.
    expect((await cancelOrder('pag-9', 'x')).ok).toBe(false);
    expect((await cancelOrder('pag-3', 'x')).ok).toBe(false);
  });
});

describe('setStudentCohort', () => {
  it('requires a reason and blocks a student whose training started', async () => {
    expect((await setStudentCohort('mat-2', null, '')).ok).toBe(false);
    expect(await setStudentCohort('mat-1', null, 'troca')).toEqual({
      ok: false,
      error: 'Curso já iniciado — não é possível alterar o vínculo.',
    });
  });

  it('unlinks within the 15-day window', async () => {
    getDb().enrollments.update('mat-2', { linkedAt: '2026-04-20T12:00:00Z' });
    expect((await setStudentCohort('mat-2', null, 'pessoa saiu da empresa')).ok).toBe(true);
    expect(getDb().enrollments.find('mat-2')).toMatchObject({ cohortId: null, status: 'pending' });
  });

  it('refuses a full cohort, unless the student already has the seat (#64)', async () => {
    getDb().enrollments.update('mat-2', { linkedAt: '2026-04-20T12:00:00Z', cohortId: null, status: 'pending' });
    const taken = getDb()
      .enrollments.all()
      .filter((e) => e.cohortId === 'tur-2').length;
    getDb().cohorts.update('tur-2', { totalSeats: taken });
    expect(await setStudentCohort('mat-2', 'tur-2', 'troca')).toEqual({
      ok: false,
      error: 'Esta turma não tem vagas livres.',
    });
    expect(getDb().enrollments.find('mat-2')?.cohortId).toBeNull();
    getDb().cohorts.update('tur-2', { totalSeats: taken + 1 });
    expect((await setStudentCohort('mat-2', 'tur-2', 'troca')).ok).toBe(true);
    expect((await setStudentCohort('mat-2', 'tur-2', 'confirmar')).ok).toBe(true);
  });

  it('refuses a cohort that no longer exists', async () => {
    getDb().enrollments.update('mat-2', { linkedAt: '2026-04-20T12:00:00Z' });
    expect(await setStudentCohort('mat-2', 'nope', 'troca')).toEqual({ ok: false, error: 'Turma não encontrada.' });
  });
});

describe('confirmPayment', () => {
  it('confirms a pending order and stamps the payment date', async () => {
    expect((await confirmPayment('pag-4')).ok).toBe(true);
    expect(await ordersService.get('pag-4')).toMatchObject({ status: 'paid', paidAt: NOW.toISOString() });
  });

  it('only for pending orders', async () => {
    expect(await confirmPayment('pag-7')).toEqual({ ok: false, error: 'Este pedido não está aguardando pagamento.' });
  });
});
