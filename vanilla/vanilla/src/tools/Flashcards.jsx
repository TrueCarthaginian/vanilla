import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import Icon from '../components/icons'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Flashcards() {
  const { user } = useAuth()
  const [decks, setDecks] = useState([])
  const [active, setActive] = useState(null)
  const [cards, setCards] = useState([])
  const [deckName, setDeckName] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadDecks() {
    const { data } = await supabase.from('flashcard_decks').select('*, flashcards(count)').order('created_at')
    setDecks(data || []); setLoading(false)
  }
  useEffect(() => { loadDecks() }, [])

  async function openDeck(deck) {
    setActive(deck)
    const { data } = await supabase.from('flashcards').select('*').eq('deck_id', deck.id).order('created_at')
    setCards(data || [])
  }

  async function addDeck(e) {
    e.preventDefault()
    if (!deckName.trim()) return
    const { data } = await supabase.from('flashcard_decks').insert({ user_id: user.id, name: deckName.trim() }).select('*, flashcards(count)').single()
    if (data) { setDecks((p) => [...p, data]); setDeckName('') }
  }
  async function removeDeck(id) {
    setDecks((p) => p.filter((d) => d.id !== id))
    await supabase.from('flashcard_decks').delete().eq('id', id)
  }

  if (active) return <Deck deck={active} cards={cards} setCards={setCards} userId={user.id} onBack={() => { setActive(null); loadDecks() }} />

  return (
    <div>
      <PageHead eyebrow="Learn" title="Flashcards" sub="Build decks and quiz yourself. Active recall is one of the most effective ways to study." />

      <form className="card" onSubmit={addDeck} style={{ marginBottom: 20 }}>
        <div className="row">
          <input className="input" value={deckName} onChange={(e) => setDeckName(e.target.value)} placeholder="New deck name, e.g. Spanish verbs" />
          <button className="btn"><Icon name="plus" size={18} /> Create deck</button>
        </div>
      </form>

      {loading ? <p className="muted">Loading…</p> : decks.length === 0 ? (
        <div className="empty card"><h3>No decks yet</h3><p>Create your first deck above.</p></div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))' }}>
          {decks.map((d) => (
            <div className="tool-card" key={d.id} style={{ cursor: 'pointer' }} onClick={() => openDeck(d)}>
              <div className="row between">
                <div className="ico-wrap"><Icon name="cards" size={22} /></div>
                <button className="icon-btn" onClick={(e) => { e.stopPropagation(); removeDeck(d.id) }} aria-label="Delete deck">
                  <Icon name="trash" size={16} />
                </button>
              </div>
              <h3>{d.name}</h3>
              <p>{d.flashcards?.[0]?.count ?? 0} cards</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Deck({ deck, cards, setCards, userId, onBack }) {
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [studying, setStudying] = useState(false)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  async function addCard(e) {
    e.preventDefault()
    if (!front.trim() || !back.trim()) return
    const { data } = await supabase.from('flashcards')
      .insert({ user_id: userId, deck_id: deck.id, front: front.trim(), back: back.trim() }).select().single()
    if (data) { setCards((p) => [...p, data]); setFront(''); setBack('') }
  }
  async function removeCard(id) {
    setCards((p) => p.filter((c) => c.id !== id))
    await supabase.from('flashcards').delete().eq('id', id)
  }

  if (studying && cards.length) {
    const c = cards[idx]
    return (
      <div>
        <button className="btn ghost sm" onClick={() => setStudying(false)} style={{ marginBottom: 18 }}>← Back to deck</button>
        <PageHead eyebrow={`${idx + 1} of ${cards.length}`} title={deck.name} />
        <div className="card card-pad-lg" onClick={() => setFlipped((f) => !f)}
          style={{ minHeight: 240, display: 'grid', placeItems: 'center', textAlign: 'center', cursor: 'pointer', maxWidth: 560, margin: '0 auto' }}>
          <div>
            <div className="pill" style={{ marginBottom: 16 }}>{flipped ? 'Answer' : 'Question'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, lineHeight: 1.3 }}>
              {flipped ? c.back : c.front}
            </div>
            <p className="muted" style={{ marginTop: 18, fontSize: 13 }}><Icon name="flip" size={13} /> tap to flip</p>
          </div>
        </div>
        <div className="row between" style={{ maxWidth: 560, margin: '18px auto 0' }}>
          <button className="btn ghost" disabled={idx === 0} onClick={() => { setIdx((i) => i - 1); setFlipped(false) }}>Previous</button>
          <button className="btn" disabled={idx === cards.length - 1} onClick={() => { setIdx((i) => i + 1); setFlipped(false) }}>Next</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <button className="btn ghost sm" onClick={onBack} style={{ marginBottom: 18 }}>← All decks</button>
      <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <PageHead eyebrow="Flashcards" title={deck.name} />
        {cards.length > 0 && (
          <button className="btn" onClick={() => { setStudying(true); setIdx(0); setFlipped(false) }}>
            <Icon name="play" size={16} /> Study {cards.length}
          </button>
        )}
      </div>

      <form className="card" onSubmit={addCard} style={{ margin: '8px 0 20px' }}>
        <div className="row wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label className="label">Front (question)</label>
            <input className="input" value={front} onChange={(e) => setFront(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label className="label">Back (answer)</label>
            <input className="input" value={back} onChange={(e) => setBack(e.target.value)} />
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Add card</button>
        </div>
      </form>

      {cards.length === 0 ? (
        <div className="empty card"><h3>No cards yet</h3><p>Add your first card above, then hit study.</p></div>
      ) : (
        <div className="list">
          {cards.map((c) => (
            <div className="li" key={c.id}>
              <div className="li-text"><strong>{c.front}</strong><div className="muted" style={{ fontSize: 13 }}>{c.back}</div></div>
              <button className="icon-btn" onClick={() => removeCard(c.id)} aria-label="Delete"><Icon name="trash" size={17} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
