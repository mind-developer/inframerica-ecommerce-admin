import { API_TOKEN_COOKIE } from '@/constants/session';
import { couponsSeed } from '@/mocks/coupons';
import { cookieJar } from '@/test/cookieJar';

// setup.ts swaps this module for the mock db; here we test the real API client.
const { couponsService } = await vi.importActual<typeof import('./coupons.service')>('./coupons.service');

const json = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });
const { id: _id, createdAt: _c, uses: _u, ...input } = couponsSeed[0]!;
const calls: { url: string; method: string; body: unknown }[] = [];
let answer: Response;

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set(API_TOKEN_COOKIE, 'adm-token');
  calls.length = 0;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      calls.push({
        url: String(url),
        method: init?.method ?? 'GET',
        body: init?.body && JSON.parse(String(init.body)),
      });
      return answer;
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe('couponsService (API)', () => {
  it('lists, creates, updates and removes', async () => {
    answer = json(200, couponsSeed);
    expect(await couponsService.list()).toHaveLength(couponsSeed.length);
    answer = json(201, couponsSeed[0]);
    await couponsService.create(input);
    answer = json(200, couponsSeed[0]);
    await couponsService.update('cup-1', input);
    answer = json(204);
    await couponsService.remove('cup-1');
    expect(calls.map((c) => c.method)).toEqual(['GET', 'POST', 'PATCH', 'DELETE']);
    expect(calls[2]).toMatchObject({ url: expect.stringMatching(/\/admin\/coupons\/cup-1$/), body: input });
  });

  it('explains the refusals', async () => {
    answer = json(409, { status: 'code-taken' });
    await expect(couponsService.create(input)).rejects.toThrow('Já existe um cupom com este código');
    answer = json(409, { status: 'unknown-customer' });
    await expect(couponsService.create(input)).rejects.toThrow('O cliente escolhido não existe mais');
    answer = json(404, { status: 'not-found' });
    await expect(couponsService.remove('nope')).rejects.toThrow('Cupom não encontrado');
  });
});
