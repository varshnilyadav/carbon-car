import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In | CARBON Hyderabad',
  description: 'Private development environment access.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
}

interface PageProps {
  searchParams: Promise<{
    redirectTo?: string
    error?: string
  }>
}

export default async function LoginPage({ searchParams }: PageProps) {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (token) {
    const { valid } = await verifySessionToken(token)
    if (valid) {
      redirect('/')
    }
  }

  const resolvedParams = await searchParams
  const redirectTo = resolvedParams.redirectTo || '/'
  const hasError = resolvedParams.error === 'invalid'

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#070709',
        color: '#f5f5f7',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: `
          radial-gradient(ellipse 70% 50% at 50% -10%, rgba(212, 175, 55, 0.18), transparent 70%),
          radial-gradient(circle at 50% 100%, rgba(15, 16, 20, 0.95), #070709)
        `,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          background: 'rgba(15, 16, 20, 0.94)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(212, 175, 55, 0.24)',
          borderRadius: '18px',
          padding: '42px 32px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(212, 175, 55, 0.08)',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Gold Accent Bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '15%',
            right: '15%',
            height: '2px',
            background:
              'linear-gradient(90deg, transparent, #d4af37, #f3e5ab, #d4af37, transparent)',
          }}
        />

        {/* Lock Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: '#d4af37',
            background: 'rgba(212, 175, 55, 0.08)',
            border: '1px solid rgba(212, 175, 55, 0.28)',
            padding: '7px 16px',
            borderRadius: '999px',
            marginBottom: '22px',
            fontWeight: 600,
          }}
        >
          <span>🔒</span> Private Development Access
        </div>

        {/* Brand Headline */}
        <h1
          style={{
            fontSize: '32px',
            fontWeight: 800,
            letterSpacing: '4px',
            color: '#ffffff',
            margin: '0 0 6px 0',
          }}
        >
          CARBON
        </h1>
        <p
          style={{
            fontSize: '11px',
            letterSpacing: '2.5px',
            textTransform: 'uppercase',
            color: '#d4af37',
            marginBottom: '16px',
            fontWeight: 500,
          }}
        >
          The Detailing Studio • Jubilee Hills
        </p>
        <p
          style={{
            fontSize: '13px',
            color: '#8e8e95',
            lineHeight: '1.6',
            marginBottom: '28px',
          }}
        >
          This website is under active development.
          <br />
          Please enter authorized credentials to proceed.
        </p>

        <LoginForm redirectTo={redirectTo} initialError={hasError} />

        <div
          style={{
            marginTop: '28px',
            fontSize: '11px',
            color: '#55555c',
            letterSpacing: '0.5px',
          }}
        >
          Confidential • CARBON Automotive Transformations
        </div>
      </div>
    </div>
  )
}
