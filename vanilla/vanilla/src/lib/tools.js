// Central registry of the 15 study tools. Used by the sidebar and the dashboard
// so navigation and the tool grid never drift out of sync.
export const GROUPS = [
  {
    label: 'Focus',
    tools: [
      { slug: 'pomodoro', name: 'Pomodoro Timer', icon: 'timer', blurb: 'Work in focused intervals with automatic breaks.' },
      { slug: 'breaks', name: 'Break Reminder', icon: 'coffee', blurb: 'Gentle nudges to rest your eyes and stretch.' },
      { slug: 'log', name: 'Study Log', icon: 'chart', blurb: 'Track sessions and see your hours add up.' },
    ],
  },
  {
    label: 'Plan',
    tools: [
      { slug: 'tasks', name: 'Tasks', icon: 'tasks', blurb: 'A simple, fast to-do list that syncs.' },
      { slug: 'deadlines', name: 'Deadlines', icon: 'calendar', blurb: 'Count down to exams and due dates.' },
      { slug: 'goals', name: 'Goals', icon: 'goal', blurb: 'Set targets and watch your progress.' },
      { slug: 'habits', name: 'Habits', icon: 'habit', blurb: 'Build streaks one day at a time.' },
      { slug: 'matrix', name: 'Priority Matrix', icon: 'grid', blurb: 'Sort work by urgency and importance.' },
    ],
  },
  {
    label: 'Learn',
    tools: [
      { slug: 'flashcards', name: 'Flashcards', icon: 'cards', blurb: 'Build decks and quiz yourself.' },
      { slug: 'notes', name: 'Notes', icon: 'note', blurb: 'Keep your study notes in one place.' },
      { slug: 'scratchpad', name: 'Scratchpad', icon: 'pencil', blurb: 'A quick autosaving space to think.' },
    ],
  },
  {
    label: 'Utilities',
    tools: [
      { slug: 'grades', name: 'Grade Calculator', icon: 'grade', blurb: 'Compute weighted grades and GPA.' },
      { slug: 'counter', name: 'Word Counter', icon: 'count', blurb: 'Count words, characters, reading time.' },
      { slug: 'citations', name: 'Citation Maker', icon: 'quote', blurb: 'Format references in APA and MLA.' },
      { slug: 'picker', name: 'Random Picker', icon: 'dice', blurb: 'Let chance choose what to study next.' },
    ],
  },
]

export const ALL_TOOLS = GROUPS.flatMap((g) => g.tools)
