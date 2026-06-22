import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GROUPS } from '../lib/tools'
import Icon from './icons'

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

export default function Layout() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="shell">
      <div className={`scrim ${open ? 'show' : ''}`} onClick={close} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand" onClick={close}>
          <Mark />
          <span className="brand-name">Vanilla<span>.</span></span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end className="nav-link" onClick={close}>
            <Icon name="home" className="nav-ico" /> Dashboard
          </NavLink>
          {GROUPS.map((g) => (
            <div key={g.label}>
              <div className="nav-group">{g.label}</div>
              {g.tools.map((t) => (
                <NavLink key={t.slug} to={`/${t.slug}`} className="nav-link" onClick={close}>
                  <Icon name={t.icon} className="nav-ico" /> {t.name}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="nav-foot">
          <div className="nav-user" title={user?.email}>{user?.email}</div>
          <button className="nav-link" style={{ width: '100%', border: 0, background: 'transparent' }} onClick={signOut}>
            <Icon name="logout" className="nav-ico" /> Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
          <Link to="/" className="brand" style={{ padding: 0 }}>
            <span className="brand-name" style={{ fontSize: 19 }}>Vanilla<span>.</span></span>
          </Link>
          <span style={{ width: 22 }} />
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
