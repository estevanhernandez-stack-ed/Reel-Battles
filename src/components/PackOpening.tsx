import { useState } from 'react'
import type { Athlete } from '@lobby-suite/content-db'
import { ARCHETYPE_COLORS } from '../services/constants'

type Props = {
  pack: Athlete[]
  onPick: (athlete: Athlete) => void
  roundLabel: string
}

export function PackOpening({ pack, onPick, roundLabel }: Props) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [allRevealed, setAllRevealed] = useState(false)

  const handleReveal = (index: number) => {
    const next = new Set(revealed)
    next.add(index)
    setRevealed(next)
    if (next.size === pack.length) {
      setAllRevealed(true)
    }
  }

  const handleRevealAll = () => {
    setRevealed(new Set(pack.map((_, i) => i)))
    setAllRevealed(true)
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-sm text-slate-400 mb-1">Your pack for</div>
        <div className="text-lg font-bold text-amber-400">{roundLabel}</div>
        {!allRevealed && (
          <button
            onClick={handleRevealAll}
            className="mt-3 px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-lg hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20"
          >
            Open Pack
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {pack.map((athlete, i) => {
          const isRevealed = revealed.has(i)
          const colors = ARCHETYPE_COLORS[athlete.archetype]

          if (!isRevealed) {
            // Face-down card
            return (
              <button
                key={athlete.id}
                onClick={() => handleReveal(i)}
                className="rounded-xl border-2 border-slate-600 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-center hover:border-amber-500 hover:from-slate-700 hover:to-slate-800 transition-all cursor-pointer group"
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🎬</div>
                <div className="text-xs text-slate-500">Tap to reveal</div>
              </button>
            )
          }

          // Revealed card — pickable if all are revealed
          return (
            <button
              key={athlete.id}
              onClick={() => allRevealed && onPick(athlete)}
              disabled={!allRevealed}
              className={`rounded-xl border-2 p-4 text-left transition-all ${colors.bg} ${colors.border} ${
                allRevealed ? 'hover:scale-[1.03] cursor-pointer hover:ring-2 hover:ring-amber-500' : 'cursor-default'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full border ${colors.border} ${colors.text}`}>
                  {athlete.archetype}
                </span>
              </div>
              <div className="font-bold text-white text-sm">{athlete.name}</div>
              <div className="text-xs text-slate-400 mt-0.5">{athlete.movie} ({athlete.year})</div>
              <div className="text-xs text-slate-500 mt-1">{athlete.sport} — {athlete.actor}</div>
              <div className="text-xs text-slate-400 mt-2 line-clamp-2">{athlete.bio}</div>
            </button>
          )
        })}
      </div>

      {allRevealed && (
        <div className="text-center text-xs text-amber-400 animate-pulse">
          Pick your {roundLabel}!
        </div>
      )}
    </div>
  )
}
