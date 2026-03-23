import type { Athlete } from '@lobby-suite/content-db'
import { AthleteCard } from './AthleteCard'

type Props = {
  pool: Athlete[]
  onPick: (athlete: Athlete) => void
}

export function DraftBoard({ pool, onPick }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2">
      {pool.map((athlete) => (
        <AthleteCard
          key={athlete.id}
          athlete={athlete}
          onPick={() => onPick(athlete)}
        />
      ))}
    </div>
  )
}
