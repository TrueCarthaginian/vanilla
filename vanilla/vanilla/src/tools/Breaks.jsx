import { useEffect, useRef, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { useToast } from '../lib/useToast'

const TIPS = [
  'Look 20 feet away for 20 seconds to rest your eyes.',
  'Stand up and stretch your back and shoulders.',
  'Drink some water — hydration helps focus.',
  'Take five slow breaths before the next round.',
  'Walk around for a minute to reset your mind.',
]

export default function Breaks() {
  const { show, node } = useToast()
  const [every, setEvery] = useState(30) // minutes
  const [on, setOn] = useState(false)
  const [left, setLeft] = useState(30 * 60)
  const [tip, setTip] = useState(TIPS[0])
  const timer = useRef(null)

  useEffect(() => { setLeft(every * 60) }, [every])

  useEffect(() => {
    if (!on) return
    timer.current = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(timer.current)
  }, [on])

  useEffect(() => {
    if (left > 0) return
    const t = TIPS[Math.floor(Math.random() * TIPS.length)]
    setTip(t)
    show('Time for a break — ' + t)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Vanilla — break time', { body: t })
    }
    setLeft(every * 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  function toggle() {
    if (!on && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    setOn((v) => !v)
  }

  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div>
      <PageHead eyebrow="Focus" title="Break Reminder"
        sub="Set an interval and Vanilla will nudge you to rest. Long stretches without a break hurt focus more than they help." />

      <div className="card card-pad-lg" style={{ textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
        <div className="timer-display" style={{ fontSize: 'clamp(44px,11vw,80px)' }}>{mm}:{ss}</div>
        <p className="muted" style={{ marginTop: 8 }}>until your next break</p>

        <div className="field" style={{ maxWidth: 220, margin: '22px auto 16px' }}>
          <label className="label">Remind me every (minutes)</label>
          <input className="input" type="number" min={1} max={180} value={every}
            onChange={(e) => setEvery(Math.max(1, Number(e.target.value) || 1))} />
        </div>

        <button className="btn" onClick={toggle} style={{ minWidth: 140 }}>
          <Icon name={on ? 'pause' : 'play'} size={18} /> {on ? 'Pause' : 'Start reminders'}
        </button>

        <div className="pill accent" style={{ marginTop: 22 }}><Icon name="coffee" size={14} /> {tip}</div>
      </div>
      {node}
    </div>
  )
}
