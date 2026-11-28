'use client'

import React, { useState } from 'react'

export default function WebsiteLockGate() {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/dev-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
          redirectTo: window.location.pathname + window.location.search,
        }),
      })

      if (res.ok) {
        window.location.reload()
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.error || 'Incorrect username or password. Please try again.')
        setLoading(false)
      }
    } catch {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        backgroundColor: '#070709',
        backgroundImage: `
          radial-gradient(ellipse 70% 50% at 50% -10%, rgba(212, 175, 55, 0.16), transparent 70%),
          radial-gradient(circle at 50% 100%, rgba(15, 16, 20, 0.9), #070709)
        `,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        color: '#f5f5f7',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          background: 'rgba(15, 16, 20, 0.92)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(212, 175, 55, 0.22)',
          borderRadius: '18px',
          padding: '40px 32px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(212, 175, 55, 0.08)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Gold Accent Bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '15%',
            right: '15%',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, #d4af37, #f3e5ab, #d4af37, transparent)',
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
            marginBottom: '24px',
            fontWeight: 600,
          }}
        >
          <span style={{ fontSize: '12px' }}>🔒</span> Website Locked
        </div>

        {/* Brand Headline */}
        <h1
          style={{
            fontSize: '30px',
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
          This website is currently under active development.
          <br />
          Enter credentials below to unlock the studio preview.
        </p>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
              fontSize: '13px',
              padding: '11px 14px',
              borderRadius: '9px',
              marginBottom: '20px',
              textAlign: 'left',
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
          <div>
            <label
              htmlFor="lock-username"
              style={{
                display: 'block',
                fontSize: '11px',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                color: '#a0a0a8',
                marginBottom: '7px',
                fontWeight: 600,
              }}
            >
              Username
            </label>
            <input
              id="lock-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              style={{
                width: '100%',
                background: '#14151a',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '13px 14px',
                borderRadius: '9px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#d4af37')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)')}
            />
          </div>

          <div>
            <label
              htmlFor="lock-password"
              style={{
                display: 'block',
                fontSize: '11px',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                color: '#a0a0a8',
                marginBottom: '7px',
                fontWeight: 600,
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="lock-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoFocus
                autoComplete="current-password"
                style={{
                  width: '100%',
                  background: '#14151a',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  padding: '13px 44px 13px 14px',
                  borderRadius: '9px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#d4af37')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#71717a',
                  cursor: 'pointer',
                  fontSize: '13px',
                  padding: '4px',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '8px',
              background: loading
                ? '#554418'
                : 'linear-gradient(135deg, #d4af37 0%, #aa8522 100%)',
              color: '#070709',
              border: 'none',
              borderRadius: '9px',
              padding: '14px',
              fontSize: '13px',
              fontWeight: 800,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'transform 0.15s, opacity 0.15s',
              boxShadow: '0 4px 18px rgba(212, 175, 55, 0.25)',
            }}
            onMouseEnter={(e) => {
              if (!loading) (e.target as HTMLElement).style.opacity = '0.92'
            }}
            onMouseLeave={(e) => {
              if (!loading) (e.target as HTMLElement).style.opacity = '1'
            }}
          >
            {loading ? 'Verifying...' : 'Unlock Website'}
          </button>
        </form>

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
