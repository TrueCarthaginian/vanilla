import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Goals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState([])
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState(10)
  const [unit, setUnit] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data } = await supabase.from('goals').select('*').order('created_at', { ascending: false })
    setGoals(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!title.trim()) return
    const { data } = await supabase.from('goals')
      .insert({ user_id: user.id, title: title.trim(), target: Number(target) || 1, progress: 0, unit: unit.trim() || null })
      .select().single()
    if (data) { setGoals((g) => [data, ...g]); setTitle(''); setTarget(10); setUnit('') }
  }
  async function step(g, delta) {
    const progress = Math.max(0, Math.min(g.target, (g.progress || 0) + delta))
    setGoals((p) => p.map((x) => x.id === g.id ? { ...x, progress } : x))
    await supabase.from('goals').update({ progress }).eq('id', g.id)
  }
  async function remove(id) {
    setGoals((p) => p.filter((x) => x.id !== id))
    await supabase.from('goals').delete().eq('id', id)
  }

  return (
    <div>
      <PageHead eyebrow="Plan" title="Goals" sub="Break big ambitions into a number you can chip away at." />

      <form className="card" onSubmit={add} style={{ marginBottom: 20 }}>
        <div className="row wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '2 1 200px' }}>
            <label className="label">Goal</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Read research papers" />
          </div>
          <div style={{ flex: '1 1 90px' }}>
            <label className="label">Target</label>
            <input className="input" type="number" min={1} value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 110px' }}>
            <label className="label">Unit (optional)</label>
            <input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="papers" />
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Add</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : goals.length === 0 ? (
        <div className="empty card"><h3>No goals yet</h3><p>Set a measurable target above.</p></div>
      ) : (
        <div className="grid">
          {goals.map((g) => {
            const pct = Math.round(((g.progress || 0) / g.target) * 100)
            const done = pct >= 100
            return (
              <div className="card" key={g.id}>
                <div className="row between">
                  <h3 style={{ fontSize: 17 }}>{g.title}</h3>
                  <button className="icon-btn" onClick={() => remove(g.id)} aria-label="Delete"><Icon name="trash" size={16} /></button>
                </div>
                <div className="row between" style={{ margin: '10px 0 6px' }}>
                  <span className={`pill ${done ? 'accent' : ''}`}>{g.progress || 0} / {g.target} {g.unit || ''}</span>
                  <span className="muted">{pct}%</span>
                </div>
                <div className="bar"><span style={{ width: `${Math.min(pct, 100)}%` }} /></div>
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn ghost sm" onClick={() => step(g, -1)}>−1</button>
                  <button className="btn soft sm" onClick={() => step(g, 1)}>+1</button>
                  {done && <span className="pill accent" style={{ marginLeft: 'auto' }}><Icon name="check" size={13} /> Complete</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
