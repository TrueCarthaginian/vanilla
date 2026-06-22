import { useEffect, useMemo, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../lib/useToast'

export default function StudyLog() {
  const { user } = useAuth()
  const { show, node } = useToast()
  const [rows, setRows] = useState([])
  const [subject, setSubject] = useState('')
  const [minutes, setMinutes] = useState(30)
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data } = await supabase.from('study_sessions')
      .select('*').order('created_at', { ascending: false }).limit(100)
    setRows(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!subject.trim()) return
    const { error } = await supabase.from('study_sessions').insert({
      user_id: user.id, subject: subject.trim(), duration_minutes: Number(minutes) || 0,
    })
    if (error) return show(error.message)
    setSubject(''); setMinutes(30); show('Session logged'); load()
  }

  async function remove(id) {
    await supabase.from('study_sessions').delete().eq('id', id)
    setRows((r) => r.filter((x) => x.id !== id))
  }

  const totalMin = rows.reduce((s, r) => s + (r.duration_minutes || 0), 0)

  // last 7 days, oldest -> newest
  const week = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
      days.push({ key: d.toDateString(), label: d.toLocaleDateString(undefined, { weekday: 'short' }), min: 0 })
    }
    rows.forEach((r) => {
      const k = new Date(r.created_at).toDateString()
      const day = days.find((x) => x.key === k)
      if (day) day.min += r.duration_minutes || 0
    })
    return days
  }, [rows])
  const peak = Math.max(60, ...week.map((d) => d.min))

  return (
    <div>
      <PageHead eyebrow="Focus" title="Study Log"
        sub="Record what you study and for how long. Pomodoro sessions land here automatically." />

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', marginBottom: 22 }}>
        <div className="card"><div className="muted" style={{ fontSize: 13 }}>Total time</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{Math.floor(totalMin / 60)}h {totalMin % 60}m</div></div>
        <div className="card"><div className="muted" style={{ fontSize: 13 }}>Sessions</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{rows.length}</div></div>
        <div className="card"><div className="muted" style={{ fontSize: 13 }}>This week</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{Math.round(week.reduce((s, d) => s + d.min, 0) / 60 * 10) / 10}h</div></div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <h3 style={{ fontSize: 16, marginBottom: 18 }}>Last 7 days</h3>
        <div className="row" style={{ alignItems: 'flex-end', height: 140, gap: 14 }}>
          {week.map((d) => (
            <div key={d.key} style={{ flex: 1, textAlign: 'center' }}>
              <div title={`${d.min} min`} style={{
                height: `${(d.min / peak) * 110}px`, minHeight: 4, borderRadius: 8,
                background: d.min ? 'var(--accent)' : 'var(--surface-2)', transition: 'height .3s',
              }} />
              <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <form className="card" onSubmit={add} style={{ marginBottom: 22 }}>
        <h3 style={{ fontSize: 16, marginBottom: 14 }}>Log a session</h3>
        <div className="row wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '2 1 200px' }}>
            <label className="label">Subject</label>
            <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Organic Chemistry" />
          </div>
          <div style={{ flex: '1 1 120px' }}>
            <label className="label">Minutes</label>
            <input className="input" type="number" min={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Log</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : rows.length === 0 ? (
        <div className="empty card"><h3>No sessions yet</h3><p>Log your first study block above.</p></div>
      ) : (
        <div className="list">
          {rows.map((r) => (
            <div className="li" key={r.id}>
              <div className="li-text">
                <strong>{r.subject}</strong>
                <div className="muted" style={{ fontSize: 13 }}>{new Date(r.created_at).toLocaleString()}</div>
              </div>
              <span className="pill accent">{r.duration_minutes} min</span>
              <button className="icon-btn" onClick={() => remove(r.id)} aria-label="Delete"><Icon name="trash" size={18} /></button>
            </div>
          ))}
        </div>
      )}
      {node}
    </div>
  )
}
