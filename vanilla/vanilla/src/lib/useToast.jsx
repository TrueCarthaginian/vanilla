import { useCallback, useState } from 'react'

// Tiny toast: returns the element to render plus a show() trigger.
export function useToast() {
  const [msg, setMsg] = useState(null)
  const show = useCallback((text) => {
    setMsg(text)
    window.clearTimeout(show._t)
    show._t = window.setTimeout(() => setMsg(null), 2200)
  }, [])
  const node = msg ? <div className="toast">{msg}</div> : null
  return { show, node }
}
