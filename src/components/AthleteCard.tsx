import type { Athlete } from '@lobby-suite/content-db'
import { ARCHETYPE_COLORS } from '../services/constants'

type Props = {
  athlete: Athlete
  onPick?: () => void
  selected?: boolean
  compact?: boolean
}

export function AthleteCard({ athlete, onPick, selected, compact }: Props) {
  const colors = ARCHETYPE_COLORS[athlete.archetype]

  if (compact) {
    return (
      <div className={`rounded-lg border p-2 text-xs ${colors.bg} ${colors.text} ${colors.border}`}>
        <div className="font-bold truncate">{athlete.name}</div>
        <div className="text-slate-400 truncate">{athlete.movie}</div>
      </div>
    )
  }

  return (
    <button
      onClick={onPick}
      disabled={!onPick || selected}
      className={`w-full rounded-xl border-2 p-4 text-left transition-all ${colors.bg} ${colors.text} ${colors.border} ${
        selected ? 'opacity-50' : onPick ? 'hover:scale-[1.02] cursor-pointer' : ''
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="font-bold text-lg text-white">{athlete.name}</div>
          <div className="text-sm text-slate-400">{athlete.movie} ({athlete.year})</div>
        </div>
        <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full border ${colors.border} ${colors.bg} ${colors.text}`}>
          {athlete.archetype}
        </span>
      </div>
      <div className="mt-2 text-xs text-slate-400">{athlete.sport} — {athlete.actor}</div>
      <div className="mt-2 text-sm text-slate-300 line-clamp-2">{athlete.bio}</div>
      <div className="mt-1 text-xs italic text-slate-500">"{athlete.quote}"</div>
    </button>
  )
}
