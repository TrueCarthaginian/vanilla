import { useEffect, useRef, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../lib/useToast'

const MODES = {
  focus: { label: 'Focus', min: 25 },
  short: { label: 'Short break', min: 5 },
  long: { label: 'Long break', min: 15 },
}

export default function Pomodoro() {
  const { user } = useAuth()
  const { show, node } = useToast()
  const [mode, setMode] = useState('focus')
  const [lengths, setLengths] = useState({ focus: 25, short: 5, long: 15 })
  const [left, setLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [rounds, setRounds] = useState(0)
  const tick = useRef(null)

  // reset countdown whenever the mode or its configured length changes
  useEffect(() => {
    setRunning(false)
    setLeft(lengths[mode] * 60)
  }, [mode, lengths])

  useEffect(() => {
    if (!running) return
    tick.current = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(tick.current)
  }, [running])

  useEffect(() => {
    if (left > 0) return
    setRunning(false)
    if (mode === 'focus') {
      logSession(lengths.focus)
      const next = (rounds + 1) % 4 === 0 ? 'long' : 'short'
      setRounds((r) => r + 1)
      show('Focus session done — time for a break.')
      setMode(next)
    } else {
      show('Break over — back to it.')
      setMode('focus')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  async function logSession(minutes) {
    if (!user) return
    await supabase.from('study_sessions').insert({
      user_id: user.id, subject: 'Pomodoro', duration_minutes: minutes,
    })
  }

  const mm = String(Math.floor(Math.max(left, 0) / 60)).padStart(2, '0')
  const ss = String(Math.max(left, 0) % 60).padStart(2, '0')

  return (
    <div>
      <PageHead eyebrow="Focus" title="Pomodoro Timer"
        sub="Work in focused intervals separated by short breaks. Completed focus sessions are saved to your Study Log." />

      <div className="card card-pad-lg" style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
        <div className="row" style={{ justifyContent: 'center', marginBottom: 24 }}>
          {Object.entries(MODES).map(([k, v]) => (
            <button key={k} className={`btn sm ${mode === k ? '' : 'ghost'}`} onClick={() => setMode(k)}>
              {v.label}
            </button>
          ))}
        </div>

        <div className="timer-display" aria-live="polite">{mm}:{ss}</div>

        <div className="row" style={{ justifyContent: 'center', marginTop: 28 }}>
          <button className="btn" style={{ minWidth: 120 }} onClick={() => setRunning((r) => !r)}>
            <Icon name={running ? 'pause' : 'play'} size={18} /> {running ? 'Pause' : 'Start'}
          </button>
          <button className="btn ghost" onClick={() => { setRunning(false); setLeft(lengths[mode] * 60) }}>
            <Icon name="reset" size={18} /> Reset
          </button>
        </div>

        <p className="muted" style={{ marginTop: 20 }}>
          {rounds} focus {rounds === 1 ? 'session' : 'sessions'} completed today
        </p>
      </div>

      <div className="card" style={{ maxWidth: 520, margin: '18px auto 0' }}>
        <h3 style={{ fontSize: 16, marginBottom: 14 }}>Interval lengths (minutes)</h3>
        <div className="row wrap">
          {Object.keys(lengths).map((k) => (
            <div key={k} style={{ flex: '1 1 120px' }}>
              <label className="label">{MODES[k].label}</label>
              <input className="input" type="number" min={1} max={120} value={lengths[k]}
                onChange={(e) => setLengths((p) => ({ ...p, [k]: Math.max(1, Number(e.target.value) || 1) }))} />
            </div>
          ))}
        </div>
      </div>
      {node}
    </div>
  )
}
