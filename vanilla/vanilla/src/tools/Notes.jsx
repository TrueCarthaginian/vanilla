import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../lib/useToast'

export default function Notes() {
  const { user } = useAuth()
  const { show, node } = useToast()
  const [notes, setNotes] = useState([])
  const [sel, setSel] = useState(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('notes').select('*').order('updated_at', { ascending: false })
    setNotes(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  function pick(n) { setSel(n); setTitle(n.title || ''); setBody(n.content || '') }
  function blank() { setSel({ id: null }); setTitle(''); setBody('') }

  async function save() {
    if (!title.trim() && !body.trim()) return
    setSaving(true)
    const payload = { user_id: user.id, title: title.trim() || 'Untitled', content: body, updated_at: new Date().toISOString() }
    if (sel?.id) {
      await supabase.from('notes').update(payload).eq('id', sel.id)
    } else {
      const { data } = await supabase.from('notes').insert(payload).select().single()
      if (data) setSel(data)
    }
    setSaving(false); show('Saved'); load()
  }
  async function remove() {
    if (!sel?.id) { blank(); return }
    await supabase.from('notes').delete().eq('id', sel.id)
    setSel(null); setTitle(''); setBody(''); load()
  }

  return (
    <div>
      <PageHead eyebrow="Learn" title="Notes" sub="Capture and keep your study notes — they sync across every device you sign in on." />

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,260px) 1fr', alignItems: 'start' }}>
        <div className="card" style={{ padding: 14 }}>
          <button className="btn full" onClick={blank} style={{ marginBottom: 12 }}><Icon name="plus" size={18} /> New note</button>
          {loading ? <p className="muted" style={{ padding: 6 }}>Loading…</p> : notes.length === 0 ? (
            <p className="muted" style={{ padding: 6, fontSize: 14 }}>No notes yet.</p>
          ) : (
            <div className="list">
              {notes.map((n) => (
                <button key={n.id} onClick={() => pick(n)} className="nav-link"
                  style={{ textAlign: 'left', width: '100%', border: 0, background: sel?.id === n.id ? 'var(--accent-soft)' : 'transparent' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title || 'Untitled'}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {sel ? (
          <div className="card">
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title"
              style={{ fontFamily: 'var(--font-display)', fontSize: 20, border: 0, padding: '4px 0', marginBottom: 8 }} />
            <hr className="divider" style={{ margin: '4px 0 14px' }} />
            <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)}
              placeholder="Start writing…" style={{ minHeight: 320, border: 0, padding: 0 }} />
            <div className="row between" style={{ marginTop: 16 }}>
              <button className="btn ghost danger" onClick={remove}><Icon name="trash" size={16} /> Delete</button>
              <button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        ) : (
          <div className="empty card"><h3>Pick a note</h3><p>Select a note on the left, or start a new one.</p></div>
        )}
      </div>
      {node}
    </div>
  )
}
