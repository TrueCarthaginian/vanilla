import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Tasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data } = await supabase.from('tasks')
      .select('*').order('done').order('created_at', { ascending: false })
    setTasks(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    setText('')
    const { data } = await supabase.from('tasks')
      .insert({ user_id: user.id, title, done: false, priority: false }).select().single()
    if (data) setTasks((t) => [data, ...t])
  }

  async function toggle(t) {
    setTasks((p) => p.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))
    await supabase.from('tasks').update({ done: !t.done }).eq('id', t.id)
  }
  async function star(t) {
    setTasks((p) => p.map((x) => x.id === t.id ? { ...x, priority: !x.priority } : x))
    await supabase.from('tasks').update({ priority: !t.priority }).eq('id', t.id)
  }
  async function remove(id) {
    setTasks((p) => p.filter((x) => x.id !== id))
    await supabase.from('tasks').delete().eq('id', id)
  }

  const shown = tasks
    .filter((t) => filter === 'all' || (filter === 'active' ? !t.done : t.done))
    .sort((a, b) => (b.priority - a.priority))
  const left = tasks.filter((t) => !t.done).length

  return (
    <div>
      <PageHead eyebrow="Plan" title="Tasks" sub="A fast, no-friction to-do list. Star the things that matter most." />

      <form className="card" onSubmit={add} style={{ marginBottom: 18 }}>
        <div className="row">
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" />
          <button className="btn"><Icon name="plus" size={18} /> Add</button>
        </div>
      </form>

      <div className="row between" style={{ marginBottom: 14 }}>
        <span className="muted">{left} {left === 1 ? 'task' : 'tasks'} left</span>
        <div className="row">
          {['all', 'active', 'done'].map((f) => (
            <button key={f} className={`btn sm ${filter === f ? 'soft' : 'ghost'}`} onClick={() => setFilter(f)}
              style={{ textTransform: 'capitalize' }}>{f}</button>
          ))}
        </div>
      </div>

      {loading ? <p className="muted">Loading…</p> : shown.length === 0 ? (
        <div className="empty card"><h3>Nothing here</h3><p>Add a task to get started.</p></div>
      ) : (
        <div className="list">
          {shown.map((t) => (
            <div className={`li ${t.done ? 'done' : ''}`} key={t.id}>
              <button className={`check ${t.done ? 'on' : ''}`} onClick={() => toggle(t)} aria-label="Toggle done">
                {t.done && <Icon name="check" size={14} />}
              </button>
              <span className="li-text">{t.title}</span>
              <button className="icon-btn" onClick={() => star(t)} aria-label="Prioritize"
                style={{ color: t.priority ? 'var(--honey)' : 'var(--muted)' }}>
                <Icon name="goal" size={18} />
              </button>
              <button className="icon-btn" onClick={() => remove(t.id)} aria-label="Delete"><Icon name="trash" size={18} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
