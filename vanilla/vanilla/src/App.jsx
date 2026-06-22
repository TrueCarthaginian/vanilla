import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'

import Pomodoro from './tools/Pomodoro'
import Breaks from './tools/Breaks'
import StudyLog from './tools/StudyLog'
import Tasks from './tools/Tasks'
import Deadlines from './tools/Deadlines'
import Goals from './tools/Goals'
import Habits from './tools/Habits'
import Matrix from './tools/Matrix'
import Flashcards from './tools/Flashcards'
import Notes from './tools/Notes'
import Scratchpad from './tools/Scratchpad'
import Grades from './tools/Grades'
import Counter from './tools/Counter'
import Citations from './tools/Citations'
import Picker from './tools/Picker'

function Loader() {
  return (
    <div className="auth-wrap">
      <div className="muted">Loading Vanilla…</div>
    </div>
  )
}

export default function App() {
  const { session, loading } = useAuth()
  if (loading) return <Loader />

  if (!session) {
    return (
      <Routes>
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="pomodoro" element={<Pomodoro />} />
        <Route path="breaks" element={<Breaks />} />
        <Route path="log" element={<StudyLog />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="deadlines" element={<Deadlines />} />
        <Route path="goals" element={<Goals />} />
        <Route path="habits" element={<Habits />} />
        <Route path="matrix" element={<Matrix />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="notes" element={<Notes />} />
        <Route path="scratchpad" element={<Scratchpad />} />
        <Route path="grades" element={<Grades />} />
        <Route path="counter" element={<Counter />} />
        <Route path="citations" element={<Citations />} />
        <Route path="picker" element={<Picker />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
