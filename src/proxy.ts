import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const AUTH_USER = 'admin'
const AUTH_PASS = 'varshnil'
const COOKIE_NAME = 'carbon_dev_auth'
const COOKIE_VALUE = 'authenticated'

function renderLockPage(pathname: string, search: string, errorMessage?: string): string {
  const currentPath = `${pathname}${search}`
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CARBON • Under Development</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #070708;
      color: #f3f3f3;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background-image: 
        radial-gradient(ellipse 60% 50% at 50% -20%, rgba(212, 175, 55, 0.15), transparent),
        radial-gradient(circle at 50% 50%, rgba(18, 18, 20, 0.8), #070708);
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #0f1013;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 38px 32px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(212, 175, 55, 0.15);
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .card::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, #d4af37, transparent);
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #d4af37;
      background: rgba(212, 175, 55, 0.08);
      border: 1px solid rgba(212, 175, 55, 0.25);
      padding: 6px 14px;
      border-radius: 999px;
      margin-bottom: 22px;
      font-weight: 600;
    }
    .title {
      font-size: 26px;
      font-weight: 700;
      letter-spacing: 3px;
      margin-bottom: 6px;
      color: #ffffff;
    }
    .subtitle {
      font-size: 13px;
      color: #8e8e93;
      letter-spacing: 0.5px;
      margin-bottom: 28px;
      line-height: 1.5;
    }
    .error {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #fca5a5;
      font-size: 13px;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 14px;
      text-align: left;
    }
    label {
      font-size: 12px;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #a0a0a5;
      font-weight: 500;
      margin-bottom: -6px;
    }
    input {
      width: 100%;
      background: #17181c;
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #fff;
      padding: 13px 14px;
      border-radius: 8px;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus {
      border-color: #d4af37;
      box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.2);
    }
    button {
      background: linear-gradient(135deg, #d4af37, #aa8522);
      color: #070708;
      border: none;
      border-radius: 8px;
      padding: 14px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      cursor: pointer;
      margin-top: 8px;
      transition: opacity 0.2s, transform 0.1s;
    }
    button:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }
    button:active {
      transform: translateY(0);
    }
    .footer-note {
      margin-top: 24px;
      font-size: 11px;
      color: #55555c;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">🔒 Under Development</div>
    <h1 class="title">CARBON</h1>
    <p class="subtitle">Jubilee Hills, Hyderabad • Detailing Studio<br>Enter development credentials to preview.</p>
    ${errorMessage ? `<div class="error">${errorMessage}</div>` : ''}
    <form method="POST" action="/api/dev-login">
      <input type="hidden" name="redirectTo" value="${encodeURIComponent(currentPath)}" />
      <div>
        <label for="username">Username</label>
        <input type="text" id="username" name="username" value="admin" required autocomplete="username" />
      </div>
      <div>
        <label for="password">Password</label>
        <input type="password" id="password" name="password" placeholder="Enter password" required autofocus autocomplete="current-password" />
      </div>
      <button type="submit">Unlock Studio Preview</button>
    </form>
    <div class="footer-note">Confidential preview for authorized personnel only.</div>
  </div>
</body>
</html>`
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // 1. Always allow authentication API endpoints
  if (pathname.startsWith('/api/dev-login') || pathname.startsWith('/api/dev-logout')) {
    return NextResponse.next()
  }

  // 2. Check for bypass/login via query parameters (e.g. ?pass=varshnil or ?user=admin&pass=varshnil)
  const passParam = request.nextUrl.searchParams.get('pass')
  const userParam = request.nextUrl.searchParams.get('user')
  if (passParam === AUTH_PASS && (!userParam || userParam.toLowerCase() === AUTH_USER)) {
    // Clone URL and remove the auth query parameters for a clean address bar
    const cleanUrl = new URL(request.url)
    cleanUrl.searchParams.delete('pass')
    cleanUrl.searchParams.delete('user')

    const response = NextResponse.redirect(cleanUrl)
    response.cookies.set(COOKIE_NAME, COOKIE_VALUE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    })
    return response
  }

  // 3. Check session cookie
  const authCookie = request.cookies.get(COOKIE_NAME)
  if (authCookie?.value === COOKIE_VALUE) {
    return NextResponse.next()
  }

  // 4. Check HTTP Basic Authentication header
  const basicAuth = request.headers.get('authorization')
  if (basicAuth) {
    const authValue = basicAuth.split(' ')[1]
    if (authValue) {
      try {
        const decoded = atob(authValue)
        const [user, ...pwdParts] = decoded.split(':')
        const pwd = pwdParts.join(':')

        if (user.trim().toLowerCase() === AUTH_USER && pwd === AUTH_PASS) {
          const response = NextResponse.next()
          // Also set cookie so subsequent requests (RSC, image fetches) are seamlessly allowed
          response.cookies.set(COOKIE_NAME, COOKIE_VALUE, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 30,
            path: '/',
          })
          return response
        }
      } catch {
        // Fall through to 401
      }
    }
  }

  // 5. Not authenticated: Return 401 with WWW-Authenticate header and branded lock page
  return new NextResponse(renderLockPage(pathname, search), {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="CARBON Studio - Development Access", charset="UTF-8"',
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    },
  })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static files with extensions (svg, png, jpg, jpeg, gif, webp, ico, woff, woff2, ttf)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
}
