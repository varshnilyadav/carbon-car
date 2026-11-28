import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // 1. Public authentication routes and crawler control
  const isPublicRoute =
    pathname === '/login' ||
    pathname === '/logout' ||
    pathname === '/robots.txt' ||
    pathname.startsWith('/api/auth/')

  // 2. Check session token from cookie
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const { valid } = await verifySessionToken(token)

  // If already authenticated and trying to access /login, redirect to homepage
  if (valid && pathname === '/login') {
    const redirectTo = request.nextUrl.searchParams.get('redirectTo') || '/'
    const cleanRedirect =
      redirectTo.startsWith('/') && !redirectTo.startsWith('//')
        ? redirectTo
        : '/'
    const response = NextResponse.redirect(new URL(cleanRedirect, request.url))
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
  }

  // If on an allowed public route, allow request through
  if (isPublicRoute) {
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
  }

  // 3. If authenticated, allow access to the protected route
  if (valid) {
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
  }

  // 4. Not authenticated: Redirect EVERY protected route to /login
  const loginUrl = new URL('/login', request.url)
  const originalDestination = `${pathname}${search}`
  if (originalDestination && originalDestination !== '/') {
    loginUrl.searchParams.set('redirectTo', originalDestination)
  }

  const response = NextResponse.redirect(loginUrl, { status: 307 })
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
  return response
}

export const config = {
  matcher: [
    /*
     * Protect every route except:
     * - _next/static (static asset bundles)
     * - _next/image (image optimization cache)
     * - favicon, icons, and static images/fonts
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
}

export default proxy

