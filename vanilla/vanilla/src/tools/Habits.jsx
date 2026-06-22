import { useEffect, useMemo, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const iso = (d) => d.toISOString().slice(0, 10)

function lastDays(n) {
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
    out.push(d)
  }
  return out
}

export default function Habits() {
  const { user } = useAuth()
  const [habits, setHabits] = useState([])
  const [logs, setLogs] = useState([]) // {habit_id, date}
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const days = useMemo(() => lastDays(7), [])

  async function load() {
    const [{ data: h }, { data: l }] = await Promise.all([
      supabase.from('habits').select('*').order('created_at'),
      supabase.from('habit_logs').select('habit_id,date').gte('date', iso(days[0])),
    ])
    setHabits(h || []); setLogs(l || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const has = (hid, d) => logs.some((x) => x.habit_id === hid && x.date === iso(d))

  async function addHabit(e) {
    e.preventDefault()
    if (!name.trim()) return
    const { data } = await supabase.from('habits').insert({ user_id: user.id, name: name.trim() }).select().single()
    if (data) { setHabits((p) => [...p, data]); setName('') }
  }
  async function toggle(hid, d) {
    const date = iso(d)
    if (has(hid, d)) {
      setLogs((p) => p.filter((x) => !(x.habit_id === hid && x.date === date)))
      await supabase.from('habit_logs').delete().eq('habit_id', hid).eq('date', date)
    } else {
      setLogs((p) => [...p, { habit_id: hid, date }])
      await supabase.from('habit_logs').insert({ user_id: user.id, habit_id: hid, date })
    }
  }
  async function remove(hid) {
    setHabits((p) => p.filter((x) => x.id !== hid))
    await supabase.from('habits').delete().eq('id', hid)
  }

  function streak(hid) {
    let s = 0
    for (let i = days.length - 1; i >= 0; i--) {
      if (has(hid, days[i])) s++; else break
    }
    return s
  }

  return (
    <div>
      <PageHead eyebrow="Plan" title="Habits" sub="Small daily wins compound. Tap a day to mark it done and keep the streak alive." />

      <form className="card" onSubmit={addHabit} style={{ marginBottom: 20 }}>
        <div className="row">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Review flashcards" />
          <button className="btn"><Icon name="plus" size={18} /> Add habit</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : habits.length === 0 ? (
        <div className="empty card"><h3>No habits yet</h3><p>Add one you want to do every day.</p></div>
      ) : (
        <div className="list">
          {habits.map((h) => (
            <div className="card" key={h.id} style={{ padding: 16 }}>
              <div className="row between" style={{ marginBottom: 12 }}>
                <strong>{h.name}</strong>
                <div className="row">
                  <span className="pill honey"><Icon name="habit" size={13} /> {streak(h.id)} day streak</span>
                  <button className="icon-btn" onClick={() => remove(h.id)} aria-label="Delete"><Icon name="trash" size={16} /></button>
                </div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                {days.map((d) => {
                  const on = has(h.id, d)
                  return (
                    <button key={iso(d)} onClick={() => toggle(h.id, d)} title={d.toDateString()}
                      style={{
                        flex: 1, border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 0',
                        background: on ? 'var(--accent)' : 'var(--surface)', color: on ? '#fff' : 'var(--muted)',
                        cursor: 'pointer', fontWeight: 600, fontSize: 13,
                      }}>
                      {d.toLocaleDateString(undefined, { weekday: 'narrow' })}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
