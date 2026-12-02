import { loginRedirect } from './loginRedirect';

/** What the proxy gets from `request.nextUrl`: the path without the base path. */
const at = (path: string) => {
  const url = new URL(path, 'http://localhost');
  return { origin: url.origin, pathname: url.pathname, search: url.search };
};

describe('loginRedirect', () => {
  it('keeps where the visitor was heading, query included', () => {
    const url = loginRedirect(at('/clientes?id=7'));
    expect(url.pathname).toBe('/admin/login');
    expect(url.searchParams.get('redirect')).toBe('/clientes?id=7');
  });

  it('adds no destination for the dashboard', () => {
    expect(loginRedirect(at('/')).href).toBe('http://localhost/admin/login');
  });
});
