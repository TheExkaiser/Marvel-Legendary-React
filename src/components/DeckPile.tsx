import { useState } from 'react'
import type { CardData } from '../engine/types'
import { useMediaQuery } from '../useMediaQuery'

// Rewers próbujemy wczytać w tej kolejności; jeśli oba pliki zawiodą, pokazujemy gradient
const BACK_SOURCES = ['cardback.webp', 'cardback.png']
const EDGE_COLORS = ['#f4eedb', '#a6a49d'] // na przemian jasny i ciemny = wrażenie stosu kartek
const MAX_THICKNESS = 9 // px
const MOBILE_DECK_QUERY = '(max-width: 600px), (max-height: 500px) and (orientation: landscape)'

export function DeckPile({
  count,
  deckId,
  topCard,
  onClick,
  label,
  highlight,
  className,
  showCount = true,
}: {
  count: number
  deckId?: string
  topCard?: CardData
  onClick?: () => void
  label?: string
  highlight?: 'buy' | 'attack' // obrys: złoty = stać nas na kupno, czerwony = stać nas na atak
  className?: string
  showCount?: boolean
}) {
  const [srcIndex, setSrcIndex] = useState(0)
  const compactEdges = useMediaQuery(MOBILE_DECK_QUERY)

  // Pusta talia: przerywany kontur zamiast rewersu
  if (count === 0) {
    return (
      <div
        className={['deck-pile', 'deck-empty', className, onClick ? 'clickable' : ''].filter(Boolean).join(' ')}
        data-deck-id={deckId}
        onClick={onClick}
      >
        {showCount && <span className="deck-count">0</span>}
        {label && <div className="deck-label">{label}</div>}
      </div>
    )
  }

  // Grubość zależy od liczby kart: mała talia jest cienka, duża gruba
  const thickness = Math.min(compactEdges ? 4 : MAX_THICKNESS, 2 + Math.ceil(count / 5))

  // Białe "ścianki" z lewej i od dołu: kolejne cienie przesunięte o 1 px w lewo i w dół
  const edges = Array.from({ length: thickness }, (_, i) => {
    const step = i + 1
    return `${-step}px ${step}px 0 ${EDGE_COLORS[step % 2]}`
  })
  const dropShadow = `${-thickness - 2}px ${thickness + 10}px 24px rgba(0, 0, 0, 0.5)`

  return (
<div
  className={['deck-pile', className, onClick ? 'clickable' : '', highlight ? `highlight-${highlight}` : ''].filter(Boolean).join(' ')}
  data-deck-id={deckId}
  onClick={onClick}
>
      <div className="deck-face" style={{ boxShadow: [...edges, dropShadow].join(', ') }}>
        {topCard ? (
  topCard.img ? (
    <img src={topCard.img} alt={topCard.name} />
  ) : (
    <div className="deck-back-fallback">
      <strong>{topCard.name}</strong>
    </div>
  )
) : srcIndex < BACK_SOURCES.length ? (
  <img
    src={`${import.meta.env.BASE_URL}${BACK_SOURCES[srcIndex]}`}
    alt=""
    onError={() => setSrcIndex(srcIndex + 1)}
  />
) : (
  <div className="deck-back-fallback" />
)}
        {showCount && <span className="deck-count">{count}</span>}
      </div>
      {label && <div className="deck-label">{label}</div>}
    </div>
  )
}
