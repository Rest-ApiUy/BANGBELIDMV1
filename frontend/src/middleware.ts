import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const locales = ['id-id']
const defaultLocale = 'id-id'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hostname = request.headers.get('host') || ''

  // Exclude static files, API routes, and NextAuth routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/') || pathname === '/api' ||
    pathname.includes('.') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // =============================================
  // SUBDOMAIN ROUTING: joki.bangbelidm.com
  // Untuk development lokal, gunakan header x-forwarded-host atau query ?subdomain=joki
  // =============================================
  const isJokiSubdomain =
    hostname.startsWith('joki.') ||
    hostname === 'joki.bangbelidm.com' ||
    hostname === 'joki.localhost' ||
    request.nextUrl.searchParams.get('_subdomain') === 'joki'

  if (isJokiSubdomain) {
    // Jangan rewrite kalau sudah di path /joki
    if (!pathname.startsWith('/joki')) {
      // Pastikan ada locale
      const pathnameHasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
      )

      if (pathnameHasLocale) {
        // /id-id/something → /joki/id-id/something
        const url = request.nextUrl.clone()
        url.pathname = `/joki${pathname}`
        return NextResponse.rewrite(url)
      } else {
        // / atau /something → /joki/id-id/something
        const url = request.nextUrl.clone()
        url.pathname = `/joki/${defaultLocale}${pathname === '/' ? '' : pathname}`
        return NextResponse.rewrite(url)
      }
    }
    return NextResponse.next()
  }

  // =============================================
  // DEFAULT: bangbelidm.com — locale routing
  // =============================================

  // PENTING: route joki membawa locale-nya sendiri (/joki/id-id/...).
  // Tanpa guard ini, /joki/id-id dianggap "tanpa locale" lalu di-prefix
  // menjadi /id-id/joki/id-id → salah render (yang muncul malah homepage
  // utama BangBeliDM, bukan halaman joki).
  // /joki (tanpa locale) → arahkan ke locale default supaya tidak 404
  if (pathname === '/joki') {
    const url = request.nextUrl.clone()
    url.pathname = `/joki/${defaultLocale}`
    return NextResponse.redirect(url)
  }
  if (pathname.startsWith('/joki/')) return NextResponse.next()

  // Check if the pathname already has a locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return NextResponse.next()

  // Redirect to default locale if missing
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: [
    '/((?!api/|_next/static|_next/image|favicon.ico).*)',
  ],
}
