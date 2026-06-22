import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const QUADS = [
  { key: 'do', title: 'Do now', sub: 'Urgent & important', color: 'var(--accent)' },
  { key: 'schedule', title: 'Schedule', sub: 'Important, not urgent', color: 'var(--honey)' },
  { key: 'delegate', title: 'Delegate', sub: 'Urgent, not important', color: '#6E8FB0' },
  { key: 'drop', title: 'Drop', sub: 'Neither', color: 'var(--muted)' },
]

export default function Matrix() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [quad, setQuad] = useState('do')
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data } = await supabase.from('matrix_items').select('*').order('created_at')
    setItems(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!text.trim()) return
    const { data } = await supabase.from('matrix_items')
      .insert({ user_id: user.id, text: text.trim(), quadrant: quad }).select().single()
    if (data) { setItems((p) => [...p, data]); setText('') }
  }
  async function move(it, q) {
    setItems((p) => p.map((x) => x.id === it.id ? { ...x, quadrant: q } : x))
    await supabase.from('matrix_items').update({ quadrant: q }).eq('id', it.id)
  }
  async function remove(id) {
    setItems((p) => p.filter((x) => x.id !== id))
    await supabase.from('matrix_items').delete().eq('id', id)
  }

  return (
    <div>
      <PageHead eyebrow="Plan" title="Priority Matrix"
        sub="Sort what's on your plate by urgency and importance, so you spend effort where it counts." />

      <form className="card" onSubmit={add} style={{ marginBottom: 20 }}>
        <div className="row wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '2 1 200px' }}>
            <label className="label">Add an item</label>
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Finish lab report" />
          </div>
          <div style={{ flex: '1 1 150px' }}>
            <label className="label">Quadrant</label>
            <select className="select" value={quad} onChange={(e) => setQuad(e.target.value)}>
              {QUADS.map((q) => <option key={q.key} value={q.key}>{q.title}</option>)}
            </select>
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Add</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
          {QUADS.map((q) => (
            <div className="card" key={q.key} style={{ borderTop: `3px solid ${q.color}` }}>
              <div style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 17 }}>{q.title}</h3>
                <div className="muted" style={{ fontSize: 13 }}>{q.sub}</div>
              </div>
              <div className="list">
                {items.filter((i) => i.quadrant === q.key).map((i) => (
                  <div className="li" key={i.id} style={{ padding: '10px 12px' }}>
                    <span className="li-text" style={{ fontSize: 14 }}>{i.text}</span>
                    <select className="select" value={i.quadrant} onChange={(e) => move(i, e.target.value)}
                      style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }} aria-label="Move">
                      {QUADS.map((x) => <option key={x.key} value={x.key}>{x.title}</option>)}
                    </select>
                    <button className="icon-btn" onClick={() => remove(i.id)} aria-label="Delete"><Icon name="trash" size={15} /></button>
                  </div>
                ))}
                {items.filter((i) => i.quadrant === q.key).length === 0 && (
                  <p className="muted" style={{ fontSize: 13, padding: '6px 2px' }}>Nothing here yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
