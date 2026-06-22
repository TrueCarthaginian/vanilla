import { useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'

export default function Picker() {
  const [raw, setRaw] = useState('Math\nHistory\nBiology\nSpanish')
  const [result, setResult] = useState(null)
  const [rolling, setRolling] = useState(false)

  const options = raw.split('\n').map((s) => s.trim()).filter(Boolean)

  function pick() {
    if (!options.length) return
    setRolling(true); setResult(null)
    let count = 0
    const id = setInterval(() => {
      setResult(options[Math.floor(Math.random() * options.length)])
      if (++count > 12) { clearInterval(id); setRolling(false) }
    }, 70)
  }

  return (
    <div>
      <PageHead eyebrow="Utilities" title="Random Picker" sub="Can't decide what to tackle first? List the options and let Vanilla choose." />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', alignItems: 'start' }}>
        <div className="card">
          <label className="label">Options (one per line)</label>
          <textarea className="textarea" value={raw} onChange={(e) => setRaw(e.target.value)} style={{ minHeight: 200 }} />
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>{options.length} options</p>
        </div>
        <div className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 240 }}>
          <div className="ico-wrap" style={{ margin: '0 auto 16px' }}><Icon name="dice" size={24} /></div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, minHeight: 44, opacity: rolling ? 0.6 : 1 }}>
            {result || <span className="muted" style={{ fontSize: 18 }}>Ready when you are</span>}
          </div>
          <button className="btn" onClick={pick} disabled={!options.length || rolling} style={{ marginTop: 22, alignSelf: 'center' }}>
            <Icon name="dice" size={18} /> {rolling ? 'Choosing…' : 'Pick one'}
          </button>
        </div>
      </div>
    </div>
  )
}
