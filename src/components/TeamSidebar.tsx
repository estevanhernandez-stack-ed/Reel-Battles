import type { Athlete } from '@lobby-suite/content-db'
import { ROLE_SLOTS } from '../services/constants'
import { AthleteCard } from './AthleteCard'

type Props = {
  team: (Athlete | null)[]
  label: string
  currentRound: number
}

export function TeamSidebar({ team, label, currentRound }: Props) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-bold text-slate-400 uppercase">{label}</div>
      {ROLE_SLOTS.map((role, i) => (
        <div key={role.id} className={`rounded-lg p-2 border ${i === currentRound ? 'border-amber-500 bg-amber-500/5' : 'border-transparent'}`}>
          <div className="text-xs text-slate-500 mb-1">{role.name}</div>
          {team[i] ? (
            <AthleteCard athlete={team[i]!} compact />
          ) : (
            <div className="text-xs text-slate-600 italic py-2">Empty</div>
          )}
        </div>
      ))}
    </div>
  )
}
