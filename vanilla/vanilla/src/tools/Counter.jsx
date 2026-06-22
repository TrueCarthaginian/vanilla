import { useMemo, useState } from 'react'
import PageHead from '../components/PageHead'

export default function Counter() {
  const [text, setText] = useState('')
  const stats = useMemo(() => {
    const trimmed = text.trim()
    const words = trimmed ? trimmed.split(/\s+/).length : 0
    const chars = text.length
    const charsNoSpace = text.replace(/\s/g, '').length
    const sentences = trimmed ? (trimmed.match(/[.!?]+(\s|$)/g) || []).length || 1 : 0
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter(Boolean).length : 0
    const readMin = Math.ceil(words / 200)
    const speakMin = Math.ceil(words / 130)
    return { words, chars, charsNoSpace, sentences, paragraphs, readMin, speakMin }
  }, [text])

  const cells = [
    ['Words', stats.words], ['Characters', stats.chars], ['No spaces', stats.charsNoSpace],
    ['Sentences', stats.sentences], ['Paragraphs', stats.paragraphs],
    ['Reading time', `${stats.readMin} min`], ['Speaking time', `${stats.speakMin} min`],
  ]

  return (
    <div>
      <PageHead eyebrow="Utilities" title="Word Counter" sub="Paste an essay or draft to see length, structure, and how long it takes to read aloud." />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', marginBottom: 18 }}>
        {cells.map(([k, v]) => (
          <div className="card" key={k} style={{ padding: 16 }}>
            <div className="muted" style={{ fontSize: 13 }}>{k}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>{v}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type your text here…" style={{ minHeight: 280, border: 0, padding: 0, fontSize: 16 }} />
      </div>
    </div>
  )
}
