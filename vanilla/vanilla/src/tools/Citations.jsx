import { useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { useToast } from '../lib/useToast'

function apa(f) {
  const author = f.author ? `${f.author}. ` : ''
  const year = f.year ? `(${f.year}). ` : ''
  const title = f.title ? `${f.title}. ` : ''
  const source = f.source ? `${f.source}. ` : ''
  const url = f.url ? f.url : ''
  return `${author}${year}${title}${source}${url}`.trim()
}
function mla(f) {
  const author = f.author ? `${f.author}. ` : ''
  const title = f.title ? `"${f.title}." ` : ''
  const source = f.source ? `${f.source}, ` : ''
  const year = f.year ? `${f.year}, ` : ''
  const url = f.url ? f.url : ''
  return `${author}${title}${source}${year}${url}`.replace(/, $/, '').trim()
}

export default function Citations() {
  const { show, node } = useToast()
  const [style, setStyle] = useState('apa')
  const [f, setF] = useState({ author: '', year: '', title: '', source: '', url: '' })
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const out = style === 'apa' ? apa(f) : mla(f)

  function copy() {
    navigator.clipboard?.writeText(out)
    show('Citation copied')
  }

  const fields = [
    ['author', 'Author', 'Last, First M.'],
    ['year', 'Year', '2024'],
    ['title', 'Title', 'Title of the work'],
    ['source', 'Source / Publisher', 'Journal, site, or publisher'],
    ['url', 'URL (optional)', 'https://…'],
  ]

  return (
    <div>
      <PageHead eyebrow="Utilities" title="Citation Maker" sub="Fill in the details and get a formatted reference. Always double-check against your assignment's exact style guide." />
      <div className="row" style={{ marginBottom: 18 }}>
        <button className={`btn sm ${style === 'apa' ? '' : 'ghost'}`} onClick={() => setStyle('apa')}>APA</button>
        <button className={`btn sm ${style === 'mla' ? '' : 'ghost'}`} onClick={() => setStyle('mla')}>MLA</button>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', alignItems: 'start' }}>
        <div className="card">
          {fields.map(([k, label, ph]) => (
            <div className="field" key={k}>
              <label className="label">{label}</label>
              <input className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} />
            </div>
          ))}
        </div>
        <div className="card">
          <div className="label">{style.toUpperCase()} reference</div>
          <div style={{ minHeight: 120, padding: '14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', lineHeight: 1.6 }}>
            {out || <span className="muted">Your citation will appear here.</span>}
          </div>
          <button className="btn soft full" onClick={copy} disabled={!out} style={{ marginTop: 14 }}>
            <Icon name="quote" size={16} /> Copy citation
          </button>
        </div>
      </div>
      {node}
    </div>
  )
}
