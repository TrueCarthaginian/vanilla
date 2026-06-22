import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isConfigured } from '../lib/supabase'

function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2F6F5E" />
      <path d="M16 5c4.5 2 6 6 5 11s-4 8.5-5 11c-1-2.5-4-6-5-11S11.5 7 16 5z" fill="#FBF6EC" />
      <path d="M16 6.5v20" stroke="#2F6F5E" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="16" cy="16" r="1.3" fill="#E0A33C" />
    </svg>
  )
}

export default function Auth({ mode }) {
  const isSignup = mode === 'signup'
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setErr(''); setOk('')
    if (!isConfigured) {
      setErr('Supabase isn’t configured yet. Add your keys to a .env file and restart.')
      return
    }
    setBusy(true)
    const fn = isSignup ? signUp : signIn
    const { data, error } = await fn(email.trim(), password)
    setBusy(false)
    if (error) { setErr(error.message); return }
    if (isSignup && !data.session) {
      setOk('Check your inbox to confirm your email, then sign in.')
      return
    }
    navigate('/')
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-head">
          <div className="brand">
            <Mark />
            <span className="brand-name">Vanilla<span>.</span></span>
          </div>
          <p className="muted">{isSignup ? 'Create your study workspace.' : 'Welcome back to your workspace.'}</p>
        </div>

        <div className="card card-pad-lg">
          {err && <div className="alert err">{err}</div>}
          {ok && <div className="alert ok">{ok}</div>}
          <form onSubmit={onSubmit}>
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input id="email" className="input" type="email" required autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
            </div>
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <input id="password" className="input" type="password" required minLength={6}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
            </div>
            <button className="btn full" disabled={busy}>
              {busy ? 'One moment…' : isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="auth-switch">
          {isSignup ? 'Already have an account? ' : 'New here? '}
          <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create one'}</Link>
        </p>
      </div>
    </div>
  )
}
