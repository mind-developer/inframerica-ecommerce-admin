import { API_TOKEN_COOKIE } from '@/constants/session';
import { siteContentSeed } from '@/mocks/siteContent';
import { cookieJar } from '@/test/cookieJar';

// setup.ts swaps this module for the mock db; here we test the real API client.
const content = await vi.importActual<typeof import('./content.service')>('./content.service');

const json = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });
const calls: { url: string; method: string; body: unknown }[] = [];
let answer: () => Response;

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set(API_TOKEN_COOKIE, 'adm-token');
  calls.length = 0;
  answer = () => json(200, siteContentSeed);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      calls.push({
        url: String(url),
        method: init?.method ?? 'GET',
        body: init?.body && JSON.parse(String(init.body)),
      });
      return answer();
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const route = (i: number) => `${calls[i]!.method} ${calls[i]!.url.replace(/^.*\/api\/v1/, '')}`;

describe('content service (API)', () => {
  it('patches sections and sends banners to their own route', async () => {
    await content.updateSiteContent({ about: 'x' });
    await content.updateSiteContent({ banners: [] });
    expect([route(0), route(1)]).toEqual(['PATCH /admin/site-content', 'PUT /admin/site-content/banners']);
    expect(calls[0]!.body).toEqual({ about: 'x' });
    expect(calls[1]!.body).toEqual({ banners: [] });
  });

  it('resets and reads the settings', async () => {
    await content.resetSiteContent();
    answer = () => json(200, { storeClosed: true });
    expect((await content.getStoreSettings()).storeClosed).toBe(true);
    await content.updateOrderSettings({ autoCancelDays: 3 });
    expect([route(0), route(1), route(2)]).toEqual([
      'POST /admin/site-content/reset',
      'GET /admin/store-settings',
      'PATCH /admin/order-settings',
    ]);
  });

  it('turns a refusal into a message', async () => {
    answer = () => json(403, { status: 'forbidden' });
    await expect(content.updateStoreSettings({ storeClosed: true })).rejects.toThrow('permissão');
  });
});
