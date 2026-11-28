'use client'

import React, { useState } from 'react'

interface LoginFormProps {
  redirectTo: string
  initialError?: boolean
}

export default function LoginForm({ redirectTo, initialError }: LoginFormProps) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(
    initialError ? 'Invalid username or password. Please try again.' : ''
  )
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
          redirectTo,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (response.ok && data.success) {
        // Successful login, navigate to destination
        window.location.href = data.redirectTo || redirectTo || '/'
      } else {
        setError(data.error || 'Invalid username or password. Please try again.')
        setLoading(false)
      }
    } catch {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form
      method="POST"
      action="/api/auth/login"
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        textAlign: 'left',
      }}
    >
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {error && (
        <div
          role="alert"
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5',
            fontSize: '13px',
            padding: '11px 14px',
            borderRadius: '9px',
            lineHeight: '1.4',
          }}
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="login-username"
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
          id="login-username"
          name="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoFocus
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
          htmlFor="login-password"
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
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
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
              fontSize: '12px',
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
        {loading ? 'Authenticating...' : 'Sign In to Studio'}
      </button>
    </form>
  )
}
