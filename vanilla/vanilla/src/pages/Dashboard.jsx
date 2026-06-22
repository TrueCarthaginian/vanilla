import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GROUPS } from '../lib/tools'
import Icon from '../components/icons'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { user } = useAuth()
  const name = user?.email?.split('@')[0] || 'there'

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Dashboard</div>
        <h1 className="page-title">{greeting()}, {name}.</h1>
        <p className="page-sub">Fifteen tools to help you focus, plan, and learn. Pick one and get going.</p>
      </div>

      {GROUPS.map((g) => (
        <section key={g.label} style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', marginBottom: 14, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
            {g.label}
          </h2>
          <div className="tool-grid">
            {g.tools.map((t) => (
              <Link key={t.slug} to={`/${t.slug}`} className="tool-card">
                <div className="ico-wrap"><Icon name={t.icon} size={22} /></div>
                <h3>{t.name}</h3>
                <p>{t.blurb}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
