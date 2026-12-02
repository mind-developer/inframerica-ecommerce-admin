import { BASE_PATH } from '@/constants/basePath';

/**
 * The sign-in page URL for a visitor without session; the page they asked for travels as `?redirect=`.
 * `requested` is `request.nextUrl`, whose pathname comes without the base path.
 */
export function loginRedirect(requested: { origin: string; pathname: string; search: string }): URL {
  const login = new URL(`${BASE_PATH}/login`, requested.origin);
  if (requested.pathname !== '/') login.searchParams.set('redirect', requested.pathname + requested.search);
  return login;
}
