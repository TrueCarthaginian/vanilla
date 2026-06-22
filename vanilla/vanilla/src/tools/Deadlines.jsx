import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const due = new Date(dateStr + 'T00:00:00')
  return Math.round((due - today) / 86400000)
}

export default function Deadlines() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data } = await supabase.from('deadlines').select('*').order('due_date')
    setItems(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!title.trim() || !date) return
    const { data } = await supabase.from('deadlines')
      .insert({ user_id: user.id, title: title.trim(), due_date: date }).select().single()
    if (data) { setItems((p) => [...p, data].sort((a, b) => a.due_date.localeCompare(b.due_date))); setTitle(''); setDate('') }
  }
  async function remove(id) {
    setItems((p) => p.filter((x) => x.id !== id))
    await supabase.from('deadlines').delete().eq('id', id)
  }

  return (
    <div>
      <PageHead eyebrow="Plan" title="Deadlines" sub="Keep every exam and due date in view, with a live countdown for each." />

      <form className="card" onSubmit={add} style={{ marginBottom: 20 }}>
        <div className="row wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '2 1 220px' }}>
            <label className="label">What's due</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Calculus final" />
          </div>
          <div style={{ flex: '1 1 160px' }}>
            <label className="label">Date</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Add</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : items.length === 0 ? (
        <div className="empty card"><h3>No deadlines yet</h3><p>Add an exam or assignment to start the countdown.</p></div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))' }}>
          {items.map((it) => {
            const d = daysUntil(it.due_date)
            const past = d < 0
            const soon = d >= 0 && d <= 3
            return (
              <div className="card" key={it.id}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <span className={`pill ${past ? 'clay' : soon ? 'honey' : 'accent'}`}>
                    {past ? 'Past due' : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d} days`}
                  </span>
                  <button className="icon-btn" onClick={() => remove(it.id)} aria-label="Delete"><Icon name="trash" size={16} /></button>
                </div>
                <h3 style={{ fontSize: 18, margin: '12px 0 4px' }}>{it.title}</h3>
                <div className="muted" style={{ fontSize: 13 }}>
                  {new Date(it.due_date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
