import { useEffect, useRef, useState } from 'react'
import PageHead from '../components/PageHead'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Scratchpad() {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [status, setStatus] = useState('Loading…')
  const timer = useRef(null)
  const first = useRef(true)

  useEffect(() => {
    supabase.from('scratchpad').select('content').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { setText(data?.content || ''); setStatus('Saved'); first.current = true })
  }, [user.id])

  // debounced autosave
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setStatus('Saving…')
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      await supabase.from('scratchpad').upsert(
        { user_id: user.id, content: text, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
      setStatus('Saved')
    }, 700)
    return () => clearTimeout(timer.current)
  }, [text, user.id])

  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div>
      <PageHead eyebrow="Learn" title="Scratchpad" sub="One always-on space to dump thoughts, work a problem, or draft an idea. It saves itself." />
      <div className="card">
        <div className="row between" style={{ marginBottom: 12 }}>
          <span className="pill accent">{status}</span>
          <span className="muted" style={{ fontSize: 13 }}>{words} words</span>
        </div>
        <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Think out loud here…" style={{ minHeight: 'min(60vh, 460px)', border: 0, padding: 0, fontSize: 16 }} />
      </div>
    </div>
  )
}
