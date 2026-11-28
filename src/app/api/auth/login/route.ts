import { NextRequest, NextResponse } from 'next/server'
import {
  validateCredentials,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
} from '@/lib/auth'

function sanitizeRedirect(target: string | null | undefined): string {
  if (!target || typeof target !== 'string') return '/'
  const clean = target.trim()
  if (clean.startsWith('/') && !clean.startsWith('//')) {
    return clean
  }
  return '/'
}

export async function POST(request: NextRequest) {
  try {
    let username = ''
    let password = ''
    let redirectTo = '/'

    const contentType = request.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')

    if (isJson) {
      const body = await request.json()
      username = body.username || ''
      password = body.password || ''
      redirectTo = sanitizeRedirect(body.redirectTo)
    } else {
      const formData = await request.formData()
      username = (formData.get('username') as string) || ''
      password = (formData.get('password') as string) || ''
      redirectTo = sanitizeRedirect(formData.get('redirectTo') as string)
    }

    const isValid = validateCredentials(username, password)

    if (!isValid) {
      if (isJson) {
        return NextResponse.json(
          { error: 'Invalid username or password' },
          { status: 401 }
        )
      }

      const redirectUrl = new URL('/login', request.url)
      redirectUrl.searchParams.set('error', 'invalid')
      if (redirectTo && redirectTo !== '/') {
        redirectUrl.searchParams.set('redirectTo', redirectTo)
      }
      return NextResponse.redirect(redirectUrl, { status: 303 })
    }

    const token = await createSessionToken(username.trim())

    if (isJson) {
      const response = NextResponse.json({ success: true, redirectTo })
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE,
        path: '/',
      })
      return response
    }

    const redirectTarget = new URL(redirectTo, request.url)
    const response = NextResponse.redirect(redirectTarget, { status: 303 })
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json(
      { error: 'Authentication failed due to a server error' },
      { status: 500 }
    )
  }
}
