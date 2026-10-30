/**
 * Helper tautan silang antara halaman Joki McGogoy dan BangBeliDM.
 *
 * Kenapa perlu file ini?
 * Halaman joki bisa di-serve dalam dua mode:
 *  1. Subdomain  -> joki.bangbelidm.com   (beda origin dengan bangbelidm.com)
 *  2. Path based -> bangbelidm.com/joki/... (satu origin)
 *
 * Di mode subdomain, middleware Next rewrite SELURUH path ke /joki/<locale>/...,
 * sehingga tautan internal "/login" atau "/dashboard" akan menjadi
 * "/joki/id-id/login" -> 404 (route itu tidak ada). Maka untuk halaman yang
 * hidup di domain utama (login, dashboard, terms, privacy) WAJIB dipakai URL
 * absolut ke origin BangBeliDM.
 *
 * Di development (localhost / 127.0.0.1) cukup pakai rute internal relatif —
 * satu origin, dan Link internal menjaga navigasi SPA tetap mulus.
 */

/** Origin BangBeliDM yang benar untuk situasi sekarang. `null` = satu origin. */
export function resolveBangbelidmOrigin(): string | null {
  if (typeof window === 'undefined') return null;

  const { protocol, hostname, port } = window.location;

  // Dev lokal: joki & BangBeliDM ngumpul di satu origin -> pakai rute internal.
  // (NEXT_PUBLIC_BANGBELIDM_URL sengaja DIABAIKAN di sini supaya tombol
  //  "← BangBeliDM" tetap navigasi SPA, bukan full page reload.)
  if (hostname === 'localhost' || hostname === '127.0.0.1') return null;

  const fromEnv = process.env.NEXT_PUBLIC_BANGBELIDM_URL?.trim();
  let candidate: string | null = null;
  if (fromEnv) {
    candidate = fromEnv.replace(/\/+$/, '');
  } else if (hostname.startsWith('joki.')) {
    // joki.bangbelidm.com -> bangbelidm.com
    const parent = hostname.slice('joki.'.length);
    candidate = port ? `${protocol}//${parent}:${port}` : `${protocol}//${parent}`;
  } else {
    // Path based (bangbelidm.com/joki/...) -> ya origin itu sendiri.
    candidate = port ? `${protocol}//${hostname}:${port}` : `${protocol}//${hostname}`;
  }

  // Normalisasi satu-origin: kalau kandidat sama dengan origin halaman ini,
  // kembalikan null supaya pemanggil memakai Link relatif (navigasi SPA tanpa
  // full reload). Berlaku untuk mode path-based maupun env yang menunjuk ke
  // host yang sama — tombol "← BangBeliDM" jadi terasa instan.
  if (!candidate || candidate === window.location.origin) return null;
  return candidate;
}

/** URL absolut halaman joki saat ini (dipakai sebagai callbackUrl). */
export function currentJokiUrl(pathname?: string): string {
  const path = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
  if (typeof window === 'undefined') return path;
  return window.location.origin + path;
}

/**
 * URL halaman login BangBeliDM yang sudah membawa callbackUrl kembali ke
 * halaman joki saat ini. Otomatis absolut kalau joki ada di subdomain.
 */
export function jokiLoginUrl(pathname?: string): string {
  const cb = encodeURIComponent(currentJokiUrl(pathname));
  const origin = resolveBangbelidmOrigin();
  return origin ? `${origin}/login?callbackUrl=${cb}` : `/login?callbackUrl=${cb}`;
}

/** URL dashboard BangBeliDM (akun yang sama dipakai di joki). */
export function bangbelidmDashboardUrl(): string | null {
  const origin = resolveBangbelidmOrigin();
  return origin ? `${origin}/dashboard` : null;
}

/** URL halaman legal BangBeliDM (terms / privacy). */
export function bangbelidmUrl(path: string): string | null {
  const origin = resolveBangbelidmOrigin();
  return origin ? `${origin}${path}` : null;
}
