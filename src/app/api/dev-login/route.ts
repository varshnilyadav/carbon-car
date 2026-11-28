import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    let username = ''
    let password = ''
    let redirectTo = '/'

    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      const body = await request.json()
      username = body.username || ''
      password = body.password || ''
      redirectTo = body.redirectTo || '/'
    } else {
      const formData = await request.formData()
      username = (formData.get('username') as string) || ''
      password = (formData.get('password') as string) || ''
      redirectTo = (formData.get('redirectTo') as string) || '/'
    }

    if (username.trim().toLowerCase() === 'admin' && password === 'varshnil') {
      const response = NextResponse.redirect(new URL(redirectTo, request.url), {
        status: 303,
      })

      response.cookies.set('carbon_dev_auth', 'authenticated', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/',
      })

      return response
    }

    return new NextResponse(
      JSON.stringify({ error: 'Invalid username or password' }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch {
    return new NextResponse(
      JSON.stringify({ error: 'An error occurred during authentication' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
