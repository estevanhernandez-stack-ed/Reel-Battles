import { useState } from 'react'
import { useGameState, useLocalStorage } from '@lobby-suite/game-core'
import type { Difficulty } from '@lobby-suite/game-core'
import type { Athlete } from '@lobby-suite/content-db'
import { WelcomeScreen } from './components/WelcomeScreen'
import { DraftScreen } from './components/DraftScreen'
import { ResultsScreen } from './components/ResultsScreen'
import { resolveBattle, type BattleResult } from './services/battleEngine'

type GamePhaseExtended = 'menu' | 'drafting' | 'results'

export default function App() {
  const [phase, setPhase] = useState<GamePhaseExtended>('menu')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null)
  const [record, setRecord] = useLocalStorage('reel-battles-record', { wins: 0, losses: 0, draws: 0 })

  const handleStart = () => setPhase('drafting')

  const handleDraftComplete = (playerTeam: Athlete[], opponentTeam: Athlete[]) => {
    const result = resolveBattle(playerTeam, opponentTeam)
    setBattleResult(result)

    setRecord((prev) => ({
      wins: prev.wins + (result.winner === 'player' ? 1 : 0),
      losses: prev.losses + (result.winner === 'opponent' ? 1 : 0),
      draws: prev.draws + (result.winner === 'tie' ? 1 : 0),
    }))

    setPhase('results')
  }

  const handlePlayAgain = () => {
    setBattleResult(null)
    setPhase('drafting')
  }

  const handleMenu = () => {
    setBattleResult(null)
    setPhase('menu')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {phase === 'menu' && (
        <WelcomeScreen
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          onStart={handleStart}
          record={record}
        />
      )}
      {phase === 'drafting' && (
        <DraftScreen
          difficulty={difficulty}
          onDraftComplete={handleDraftComplete}
          onQuit={handleMenu}
        />
      )}
      {phase === 'results' && battleResult && (
        <ResultsScreen
          battle={battleResult}
          onPlayAgain={handlePlayAgain}
          onMenu={handleMenu}
        />
      )}
    </div>
  )
}
