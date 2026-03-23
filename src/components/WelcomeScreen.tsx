import { DifficultyPicker } from '@lobby-suite/game-core'
import type { Difficulty } from '@lobby-suite/game-core'
import { getAthleteCount } from '@lobby-suite/content-db'

type Props = {
  difficulty: Difficulty
  onDifficultyChange: (d: Difficulty) => void
  onStart: () => void
  record: { wins: number; losses: number; draws: number }
}

export function WelcomeScreen({ difficulty, onDifficultyChange, onStart, record }: Props) {
  const totalGames = record.wins + record.losses + record.draws
  const athleteCount = getAthleteCount()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-red-500 mb-1">
        Reel Battles
      </h1>
      <p className="text-xl text-slate-400 font-bold mb-2">The LineUp</p>
      <p className="text-slate-500 mb-8 text-center max-w-sm">
        Draft 5 movie athletes. Battle an AI opponent. Earn your dynasty.
      </p>

      <div className="w-full max-w-md space-y-6">
        <DifficultyPicker
          value={difficulty}
          onChange={onDifficultyChange}
          descriptions={{
            easy: 'AI picks randomly',
            medium: 'AI builds synergies',
            hard: 'AI counter-drafts you',
          }}
        />

        <div className="text-center text-sm text-slate-500">
          {athleteCount} athletes in the draft pool
        </div>

        {totalGames > 0 && (
          <div className="flex justify-center gap-6 text-sm">
            <div><span className="text-green-400 font-bold">{record.wins}</span> <span className="text-slate-500">W</span></div>
            <div><span className="text-red-400 font-bold">{record.losses}</span> <span className="text-slate-500">L</span></div>
            <div><span className="text-slate-400 font-bold">{record.draws}</span> <span className="text-slate-500">D</span></div>
          </div>
        )}

        <button
          onClick={onStart}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-red-500 text-white font-bold text-lg hover:from-amber-400 hover:to-red-400 transition-all"
        >
          Start Draft
        </button>
      </div>
    </div>
  )
}
