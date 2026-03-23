import { useState, useCallback, useEffect } from 'react'
import type { Athlete } from '@lobby-suite/content-db'
import { getAthletes } from '@lobby-suite/content-db'
import type { Difficulty } from '@lobby-suite/game-core'
import { ROLE_SLOTS } from '../services/constants'
import { PackOpening } from './PackOpening'
import { TeamSidebar } from './TeamSidebar'

const PACK_SIZE = 6
const AI_PACK_SIZE = 6

type Props = {
  difficulty: Difficulty
  onDraftComplete: (playerTeam: Athlete[], opponentTeam: Athlete[]) => void
  onQuit: () => void
}

function dealPacks(pool: Athlete[]): { playerPack: Athlete[]; aiPack: Athlete[]; remaining: Athlete[] } {
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  const playerPack = shuffled.slice(0, PACK_SIZE)
  const aiPack = shuffled.slice(PACK_SIZE, PACK_SIZE + AI_PACK_SIZE)
  const remaining = shuffled.slice(PACK_SIZE + AI_PACK_SIZE)
  return { playerPack, aiPack, remaining }
}

function aiPickFromPack(pack: Athlete[], difficulty: Difficulty, round: number): Athlete {
  if (difficulty === 'easy') {
    return pack[Math.floor(Math.random() * pack.length)]
  }

  const role = ROLE_SLOTS[round]

  if (difficulty === 'medium') {
    // Prefer captains in round 0, otherwise pick best for role
    const captains = pack.filter((a) => a.archetype === 'captain')
    if (captains.length > 0 && round === 0) {
      return captains[Math.floor(Math.random() * captains.length)]
    }
    const sorted = [...pack].sort((a, b) => {
      const aStat = a.stats[role.primaryStat] ?? 0
      const bStat = b.stats[role.primaryStat] ?? 0
      return bStat - aStat
    })
    const topN = sorted.slice(0, Math.min(3, sorted.length))
    return topN[Math.floor(Math.random() * topN.length)]
  }

  // Hard: pick the best character from the pack for this role
  const sorted = [...pack].sort((a, b) => {
    const aVal = (a.stats[role.primaryStat] ?? 0) * role.primaryMultiplier
    const bVal = (b.stats[role.primaryStat] ?? 0) * role.primaryMultiplier
    return bVal - aVal
  })
  return sorted[0]
}

export function DraftScreen({ difficulty, onDraftComplete, onQuit }: Props) {
  const [pool, setPool] = useState<Athlete[]>(() => getAthletes())
  const [round, setRound] = useState(0)
  const [playerTeam, setPlayerTeam] = useState<(Athlete | null)[]>([null, null, null, null, null])
  const [opponentTeam, setOpponentTeam] = useState<(Athlete | null)[]>([null, null, null, null, null])
  const [playerPack, setPlayerPack] = useState<Athlete[]>([])
  const [aiPicking, setAiPicking] = useState(false)
  const [aiLastPick, setAiLastPick] = useState<Athlete | null>(null)

  // Deal packs when round changes or on mount
  useEffect(() => {
    if (round >= 5) return
    const { playerPack: pp, aiPack: _ap, remaining } = dealPacks(pool)
    setPlayerPack(pp)
    // Store the AI pack and remaining in refs so we can use them on pick
    // We'll handle AI pick + pool update in handlePick
    setPool(remaining)
    // Stash AI pack in state for this round
    setAiPackForRound(_ap)
  }, [round])

  const [aiPackForRound, setAiPackForRound] = useState<Athlete[]>([])

  const handlePick = useCallback(
    (athlete: Athlete) => {
      if (aiPicking || round >= 5) return

      const newPlayerTeam = [...playerTeam]
      newPlayerTeam[round] = athlete
      setPlayerTeam(newPlayerTeam)

      // AI picks from its own pack
      setAiPicking(true)
      setTimeout(() => {
        const aiChoice = aiPickFromPack(aiPackForRound, difficulty, round)
        const newOpponentTeam = [...opponentTeam]
        newOpponentTeam[round] = aiChoice
        setAiLastPick(aiChoice)
        setOpponentTeam(newOpponentTeam)
        setAiPicking(false)

        const nextRound = round + 1
        if (nextRound >= 5) {
          setTimeout(() => {
            onDraftComplete(
              newPlayerTeam.filter(Boolean) as Athlete[],
              newOpponentTeam.filter(Boolean) as Athlete[]
            )
          }, 1500)
        } else {
          setRound(nextRound)
        }
      }, 1000)
    },
    [round, playerTeam, opponentTeam, aiPackForRound, difficulty, aiPicking, onDraftComplete]
  )

  const role = ROLE_SLOTS[round]

  return (
    <div className="min-h-screen p-4">
      <div className="flex justify-between items-center mb-4">
        <button onClick={onQuit} className="text-slate-400 text-sm hover:text-white">Quit</button>
        <div className="text-center">
          <div className="text-sm text-amber-400 font-bold">Round {Math.min(round + 1, 5)} of 5</div>
          <div className="text-xl font-black">{role?.name}</div>
          <div className="text-xs text-slate-400">{role?.description}</div>
        </div>
        <div className="text-sm text-slate-400">{pool.length + playerPack.length + aiPackForRound.length} in pool</div>
      </div>

      {aiLastPick && (
        <div className="mb-4 text-center text-sm">
          <span className="text-slate-400">AI opened their pack and drafted </span>
          <span className="text-red-400 font-bold">{aiLastPick.name}</span>
          <span className="text-slate-500"> from {aiLastPick.movie}</span>
        </div>
      )}

      <div className="grid grid-cols-[160px_1fr_160px] gap-4 max-w-6xl mx-auto">
        <TeamSidebar team={playerTeam} label="Your Team" currentRound={round} />
        <div>
          {aiPicking ? (
            <div className="text-center py-20">
              <div className="text-4xl mb-4 animate-bounce">🎴</div>
              <div className="text-slate-400 animate-pulse text-lg">AI is opening their pack...</div>
            </div>
          ) : round >= 5 ? (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">⚔️</div>
              <div className="text-amber-400 text-lg font-bold animate-pulse">
                Draft complete! Calculating battle...
              </div>
            </div>
          ) : (
            <PackOpening
              key={round}
              pack={playerPack}
              onPick={handlePick}
              roundLabel={role?.name ?? ''}
            />
          )}
        </div>
        <TeamSidebar team={opponentTeam} label="AI Team" currentRound={round} />
      </div>
    </div>
  )
}
