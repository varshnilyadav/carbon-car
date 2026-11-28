import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const AUTH_USER = 'admin'
const AUTH_PASS = 'varshnil'
const COOKIE_NAME = 'carbon_dev_auth'
const COOKIE_VALUE = 'authenticated'

function renderLockPage(pathname: string, search: string): string {
  const currentPath = `${pathname}${search}`
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CARBON • Website Locked</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #070709;
      color: #f5f5f7;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background-image: 
        radial-gradient(ellipse 70% 50% at 50% -10%, rgba(212, 175, 55, 0.16), transparent 70%),
        radial-gradient(circle at 50% 100%, rgba(15, 16, 20, 0.9), #070709);
    }
    .card {
      width: 100%;
      max-width: 430px;
      background: rgba(15, 16, 20, 0.94);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(212, 175, 55, 0.22);
      border-radius: 18px;
      padding: 40px 32px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(212, 175, 55, 0.08);
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .card::before {
      content: "";
      position: absolute;
      top: 0;
      left: 15%;
      right: 15%;
      height: 2px;
      background: linear-gradient(90deg, transparent, #d4af37, #f3e5ab, #d4af37, transparent);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #d4af37;
      background: rgba(212, 175, 55, 0.08);
      border: 1px solid rgba(212, 175, 55, 0.28);
      padding: 7px 16px;
      border-radius: 999px;
      margin-bottom: 24px;
      font-weight: 600;
    }
    .title {
      font-size: 30px;
      font-weight: 800;
      letter-spacing: 4px;
      color: #ffffff;
      margin-bottom: 6px;
    }
    .studio {
      font-size: 11px;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #d4af37;
      margin-bottom: 16px;
      font-weight: 500;
    }
    .subtitle {
      font-size: 13px;
      color: #8e8e95;
      line-height: 1.6;
      margin-bottom: 28px;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      text-align: left;
    }
    label {
      display: block;
      font-size: 11px;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #a0a0a8;
      margin-bottom: 7px;
      font-weight: 600;
    }
    input {
      width: 100%;
      background: #14151a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #ffffff;
      padding: 13px 14px;
      border-radius: 9px;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus {
      border-color: #d4af37;
      box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.2);
    }
    button {
      margin-top: 8px;
      background: linear-gradient(135deg, #d4af37 0%, #aa8522 100%);
      color: #070709;
      border: none;
      border-radius: 9px;
      padding: 14px;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      cursor: pointer;
      transition: transform 0.15s, opacity 0.15s;
      box-shadow: 0 4px 18px rgba(212, 175, 55, 0.25);
    }
    button:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }
    .footer-note {
      margin-top: 28px;
      font-size: 11px;
      color: #55555c;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">🔒 Website Locked</div>
    <h1 class="title">CARBON</h1>
    <div class="studio">The Detailing Studio • Jubilee Hills</div>
    <p class="subtitle">This website is currently under active development.<br>Enter credentials below to unlock the studio preview.</p>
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
      <button type="submit">Unlock Website</button>
    </form>
    <div class="footer-note">Confidential • CARBON Automotive Transformations</div>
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

  // 2. Check for 1-click bypass/login via query parameters (e.g. ?pass=varshnil or ?user=admin&pass=varshnil)
  const passParam = request.nextUrl.searchParams.get('pass')
  const userParam = request.nextUrl.searchParams.get('user')
  if (passParam === AUTH_PASS && (!userParam || userParam.toLowerCase() === AUTH_USER)) {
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

  // 3. Check HTTP Basic Authentication header (if sent by client/browser)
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
        // Fall through
      }
    }
  }

  // 4. Check session cookie
  const authCookie = request.cookies.get(COOKIE_NAME)
  if (authCookie?.value === COOKIE_VALUE) {
    return NextResponse.next()
  }

  // 5. If requesting an API route while not authenticated, return 401 JSON
  if (pathname.startsWith('/api/')) {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized: Website locked' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // 6. For ALL page routes: return the standalone Lock Screen directly with 401 status.
  // This completely stops any page content, SSG HTML, or internal data from reaching the browser.
  return new NextResponse(renderLockPage(pathname, search), {
    status: 401,
    headers: {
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
     * - favicon.ico, fonts, and assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf)$).*)',
  ],
}
