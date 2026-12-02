import { asset as kitAsset, resolve as kitResolve } from '$app/paths';
import type { AssetPath, PathnameWithSearchOrHash, RouteIdWithSearchOrHash } from '$app/types';

export type InternalHref = `/${PathnameWithSearchOrHash}` | RouteIdWithSearchOrHash;

// Content stores canonical absolute URLs, including their trailing slashes and query strings.
export function resolve(href: InternalHref) {
  return kitResolve(...([href.slice(1)] as Parameters<typeof kitResolve>));
}

export function asset(path: string) {
  return kitAsset(path.replace(/^\//, '') as AssetPath);
}

export function isInternalHref(href: string): href is InternalHref {
  return href.startsWith('/');
}

export function normalizePathname(pathname: string) {
  const path = pathname.split(/[?#]/)[0] || '/';

  return path === '/' ? path : path.replace(/\/+$/, '');
}

export function isNavigationItemActive({
  currentHash,
  currentPathname,
  href,
}: {
  currentHash: string;
  currentPathname: string;
  href: string;
}) {
  if (href.startsWith('/#')) {
    return currentPathname === '/' && currentHash === href.slice(1);
  }

  const currentPath = normalizePathname(currentPathname);
  const targetPath = normalizePathname(href);

  return (
    currentPath === targetPath || (targetPath !== '/' && currentPath.startsWith(`${targetPath}/`))
  );
}
