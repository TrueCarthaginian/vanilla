import { useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'

const GPA_MAP = { 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2, 'C-': 1.7, 'D': 1, 'F': 0 }

export default function Grades() {
  const [tab, setTab] = useState('weighted')
  return (
    <div>
      <PageHead eyebrow="Utilities" title="Grade Calculator" sub="Work out a weighted course grade, or your term GPA." />
      <div className="row" style={{ marginBottom: 18 }}>
        <button className={`btn sm ${tab === 'weighted' ? '' : 'ghost'}`} onClick={() => setTab('weighted')}>Weighted grade</button>
        <button className={`btn sm ${tab === 'gpa' ? '' : 'ghost'}`} onClick={() => setTab('gpa')}>GPA</button>
      </div>
      {tab === 'weighted' ? <Weighted /> : <GPA />}
    </div>
  )
}

function Weighted() {
  const [rows, setRows] = useState([
    { name: 'Midterm', score: 85, weight: 30 },
    { name: 'Final', score: 78, weight: 40 },
    { name: 'Homework', score: 95, weight: 30 },
  ])
  const set = (i, k, v) => setRows((p) => p.map((r, j) => j === i ? { ...r, [k]: v } : r))
  const add = () => setRows((p) => [...p, { name: '', score: 0, weight: 0 }])
  const del = (i) => setRows((p) => p.filter((_, j) => j !== i))

  const totalW = rows.reduce((s, r) => s + (Number(r.weight) || 0), 0)
  const grade = totalW ? rows.reduce((s, r) => s + (Number(r.score) || 0) * (Number(r.weight) || 0), 0) / totalW : 0

  return (
    <div className="card">
      <div className="list">
        {rows.map((r, i) => (
          <div className="row" key={i} style={{ gap: 8 }}>
            <input className="input" style={{ flex: '2 1 120px' }} value={r.name} placeholder="Component"
              onChange={(e) => set(i, 'name', e.target.value)} />
            <input className="input" style={{ flex: '1 1 70px' }} type="number" value={r.score} placeholder="Score %"
              onChange={(e) => set(i, 'score', e.target.value)} />
            <input className="input" style={{ flex: '1 1 70px' }} type="number" value={r.weight} placeholder="Weight %"
              onChange={(e) => set(i, 'weight', e.target.value)} />
            <button className="icon-btn" onClick={() => del(i)} aria-label="Remove"><Icon name="trash" size={18} /></button>
          </div>
        ))}
      </div>
      <button className="btn ghost sm" onClick={add} style={{ marginTop: 12 }}><Icon name="plus" size={16} /> Add component</button>
      <hr className="divider" />
      <div className="row between">
        <div className="muted">Weights total {totalW}%{totalW !== 100 && ' (not 100%)'}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{grade.toFixed(1)}%</div>
      </div>
    </div>
  )
}

function GPA() {
  const [rows, setRows] = useState([
    { name: 'Course 1', grade: 'A', credits: 3 },
    { name: 'Course 2', grade: 'B+', credits: 4 },
  ])
  const set = (i, k, v) => setRows((p) => p.map((r, j) => j === i ? { ...r, [k]: v } : r))
  const add = () => setRows((p) => [...p, { name: '', grade: 'A', credits: 3 }])
  const del = (i) => setRows((p) => p.filter((_, j) => j !== i))

  const totalC = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0)
  const gpa = totalC ? rows.reduce((s, r) => s + GPA_MAP[r.grade] * (Number(r.credits) || 0), 0) / totalC : 0

  return (
    <div className="card">
      <div className="list">
        {rows.map((r, i) => (
          <div className="row" key={i} style={{ gap: 8 }}>
            <input className="input" style={{ flex: '2 1 120px' }} value={r.name} placeholder="Course"
              onChange={(e) => set(i, 'name', e.target.value)} />
            <select className="select" style={{ flex: '1 1 80px' }} value={r.grade} onChange={(e) => set(i, 'grade', e.target.value)}>
              {Object.keys(GPA_MAP).map((g) => <option key={g}>{g}</option>)}
            </select>
            <input className="input" style={{ flex: '1 1 70px' }} type="number" min={0} value={r.credits} placeholder="Credits"
              onChange={(e) => set(i, 'credits', e.target.value)} />
            <button className="icon-btn" onClick={() => del(i)} aria-label="Remove"><Icon name="trash" size={18} /></button>
          </div>
        ))}
      </div>
      <button className="btn ghost sm" onClick={add} style={{ marginTop: 12 }}><Icon name="plus" size={16} /> Add course</button>
      <hr className="divider" />
      <div className="row between">
        <div className="muted">{totalC} credits</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{gpa.toFixed(2)} <span style={{ fontSize: 15 }} className="muted">/ 4.0</span></div>
      </div>
    </div>
  )
}
