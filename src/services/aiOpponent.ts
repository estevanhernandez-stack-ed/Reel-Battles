import type { Athlete } from '@lobby-suite/content-db'
import type { Difficulty } from '@lobby-suite/game-core'
import { ROLE_SLOTS } from './constants'

export function aiPick(
  pool: Athlete[],
  difficulty: Difficulty,
  round: number,
  playerTeam: Athlete[]
): Athlete {
  if (difficulty === 'easy') return pickRandom(pool)
  if (difficulty === 'medium') return pickArchetypeAware(pool, round)
  return pickCounterDraft(pool, round, playerTeam)
}

function pickRandom(pool: Athlete[]): Athlete {
  return pool[Math.floor(Math.random() * pool.length)]
}

function pickArchetypeAware(pool: Athlete[], round: number): Athlete {
  const role = ROLE_SLOTS[round]

  // Prefer captains for synergy bonus in first round
  const captains = pool.filter((a) => a.archetype === 'captain')
  if (captains.length > 0 && round === 0) {
    return captains[Math.floor(Math.random() * captains.length)]
  }

  // Avoid stacking villains
  const nonVillains = pool.filter((a) => a.archetype !== 'villain')
  const candidates = nonVillains.length > 0 ? nonVillains : pool

  // Pick someone with good stats for the role's primary stat
  const sorted = [...candidates].sort((a, b) => {
    const aStat = a.stats[role.primaryStat] ?? 0
    const bStat = b.stats[role.primaryStat] ?? 0
    return bStat - aStat
  })

  // Pick from top 5 with some randomness
  const topN = sorted.slice(0, Math.min(5, sorted.length))
  return topN[Math.floor(Math.random() * topN.length)]
}

function pickCounterDraft(pool: Athlete[], round: number, playerTeam: Athlete[]): Athlete {
  const role = ROLE_SLOTS[round]
  const playerArchetypes = playerTeam.map((a) => a.archetype)

  // If player doesn't have a captain yet, grab one to deny synergy
  if (!playerArchetypes.includes('captain')) {
    const captains = pool.filter((a) => a.archetype === 'captain')
    if (captains.length > 0 && Math.random() > 0.3) {
      return captains[Math.floor(Math.random() * captains.length)]
    }
  }

  // Target high-value characters for the current role
  const sorted = [...pool].sort((a, b) => {
    const aVal = (a.stats[role.primaryStat] ?? 0) * role.primaryMultiplier
    const bVal = (b.stats[role.primaryStat] ?? 0) * role.primaryMultiplier
    return bVal - aVal
  })

  return sorted[0]
}
