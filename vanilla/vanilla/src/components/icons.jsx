// Minimal stroke-icon set so we don't pull in an icon library.
// Usage: <Icon name="timer" /> ; size & className pass through.
const P = {
  timer: 'M12 8v4l3 2 M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9 2h6',
  check: 'M5 12l4 4L19 7',
  tasks: 'M9 6h11 M9 12h11 M9 18h11 M4 6l1 1 2-2 M4 12l1 1 2-2 M4 18l1 1 2-2',
  cards: 'M3 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M7 4h10a2 2 0 0 1 2 2v9',
  note: 'M5 3h9l5 5v13a0 0 0 0 1 0 0H5a0 0 0 0 1 0 0z M14 3v5h5 M8 13h8 M8 17h5',
  goal: 'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M12 12m-5 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M12 12m-1 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  habit: 'M4 17l4-8 4 5 4-9 4 6 M3 21h18',
  calendar: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z M4 9h16 M8 2v4 M16 2v4',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  grade: 'M22 9L12 4 2 9l10 5 10-5z M6 11v5c0 1 2.5 3 6 3s6-2 6-3v-5',
  count: 'M4 7V5h16v2 M9 19h6 M12 5v14',
  quote: 'M7 7H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l-2 4 M19 7h-3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l-2 4',
  coffee: 'M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 9h2a2 2 0 0 1 0 4h-2 M7 2v2 M11 2v2 M15 2v2',
  dice: 'M4 4h16v16H4z M8 8h.01 M16 8h.01 M12 12h.01 M8 16h.01 M16 16h.01',
  pencil: 'M4 20h4L19 9a2 2 0 0 0-3-3L5 17z M14 6l3 3',
  home: 'M4 11l8-7 8 7 M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  plus: 'M12 5v14 M5 12h14',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  x: 'M6 6l12 12 M18 6L6 18',
  play: 'M7 5l12 7-12 7z',
  pause: 'M8 5v14 M16 5v14',
  reset: 'M3 12a9 9 0 1 0 3-6.7 M3 3v5h5',
  edit: 'M4 20h4L19 9a2 2 0 0 0-3-3L5 17z',
  flip: 'M3 12a9 9 0 0 1 15-6.7L21 8 M21 4v4h-4 M21 12a9 9 0 0 1-15 6.7L3 16 M3 20v-4h4',
}

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.8, ...rest }) {
  const d = P[name]
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true" {...rest}
    >
      {d.split(' M').map((seg, i) => (
        <path key={i} d={(i === 0 ? '' : 'M') + seg} />
      ))}
    </svg>
  )
}
