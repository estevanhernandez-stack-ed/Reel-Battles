import type { Athlete } from '@lobby-suite/content-db'
import { STAT_WEIGHTS, WILDCARD_WEIGHT, ROLE_SLOTS, SYNERGIES, type RoleSlot, type SynergyDef } from './constants'

export type ScoredAthlete = {
  athlete: Athlete
  role: RoleSlot
  baseScore: number
  roleBonus: number
  totalScore: number
}

export type MatchupResult = {
  role: RoleSlot
  player: ScoredAthlete
  opponent: ScoredAthlete
  winner: 'player' | 'opponent' | 'tie'
  margin: number
}

export type ActiveSynergy = {
  synergy: SynergyDef
  active: boolean
}

export type BattleResult = {
  playerTeam: ScoredAthlete[]
  opponentTeam: ScoredAthlete[]
  matchups: MatchupResult[]
  playerSynergies: ActiveSynergy[]
  opponentSynergies: ActiveSynergy[]
  playerTotal: number
  opponentTotal: number
  winner: 'player' | 'opponent' | 'tie'
  insights: string[]
  mvp: { team: 'player' | 'opponent'; athlete: ScoredAthlete }
}

export function scoreAthlete(athlete: Athlete, role: RoleSlot): ScoredAthlete {
  let baseScore = 0
  for (const [stat, weight] of Object.entries(STAT_WEIGHTS)) {
    baseScore += (athlete.stats[stat as keyof typeof STAT_WEIGHTS] ?? 0) * weight
  }
  baseScore += athlete.wildcardValue * WILDCARD_WEIGHT

  let roleBonus = 0
  roleBonus += (athlete.stats[role.primaryStat] ?? 0) * role.primaryMultiplier
  if (role.secondaryStat === 'wildcard') {
    roleBonus += athlete.wildcardValue * role.secondaryMultiplier
  } else {
    roleBonus += (athlete.stats[role.secondaryStat] ?? 0) * role.secondaryMultiplier
  }

  return {
    athlete,
    role,
    baseScore: Math.round(baseScore * 10) / 10,
    roleBonus: Math.round(roleBonus * 10) / 10,
    totalScore: Math.round((baseScore + roleBonus) * 10) / 10,
  }
}

export function calculateSynergies(athletes: Athlete[]): ActiveSynergy[] {
  const archetypes = athletes.map((a) => a.archetype)
  return SYNERGIES.map((s) => ({ synergy: s, active: s.check(archetypes) }))
}

export function resolveBattle(playerTeam: Athlete[], opponentTeam: Athlete[]): BattleResult {
  const playerScored = playerTeam.map((a, i) => scoreAthlete(a, ROLE_SLOTS[i]))
  const opponentScored = opponentTeam.map((a, i) => scoreAthlete(a, ROLE_SLOTS[i]))

  const matchups: MatchupResult[] = ROLE_SLOTS.map((role, i) => {
    const p = playerScored[i]
    const o = opponentScored[i]
    const margin = Math.round((p.totalScore - o.totalScore) * 10) / 10
    return {
      role,
      player: p,
      opponent: o,
      winner: margin > 0 ? 'player' : margin < 0 ? 'opponent' : 'tie',
      margin: Math.abs(margin),
    }
  })

  const playerSynergies = calculateSynergies(playerTeam)
  const opponentSynergies = calculateSynergies(opponentTeam)

  const playerSynergyBonus = playerSynergies.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)
  const opponentSynergyBonus = opponentSynergies.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)

  const playerTotal = Math.round((playerScored.reduce((s, a) => s + a.totalScore, 0) + playerSynergyBonus) * 10) / 10
  const opponentTotal = Math.round((opponentScored.reduce((s, a) => s + a.totalScore, 0) + opponentSynergyBonus) * 10) / 10

  const allScored = [...playerScored, ...opponentScored]
  const mvpAthlete = allScored.reduce((best, a) => (a.totalScore > best.totalScore ? a : best))
  const mvpTeam = playerScored.includes(mvpAthlete) ? 'player' as const : 'opponent' as const

  const insights = generateInsights(matchups, playerSynergies, opponentSynergies, playerTeam, opponentTeam)

  return {
    playerTeam: playerScored,
    opponentTeam: opponentScored,
    matchups,
    playerSynergies,
    opponentSynergies,
    playerTotal,
    opponentTotal,
    winner: playerTotal > opponentTotal ? 'player' : playerTotal < opponentTotal ? 'opponent' : 'tie',
    insights,
    mvp: { team: mvpTeam, athlete: mvpAthlete },
  }
}

function generateInsights(
  matchups: MatchupResult[],
  playerSyn: ActiveSynergy[],
  opponentSyn: ActiveSynergy[],
  playerTeam: Athlete[],
  opponentTeam: Athlete[]
): string[] {
  const insights: string[] = []

  const closest = matchups.reduce((min, m) => (m.margin < min.margin ? m : min))
  if (closest.margin <= 30) {
    insights.push(`Nail-Biter: The ${closest.role.name} matchup was decided by just ${closest.margin.toFixed(1)} points`)
  }

  const biggest = matchups.reduce((max, m) => (m.margin > max.margin ? m : max))
  if (biggest.margin > 50) {
    insights.push(`Biggest Mismatch: The ${biggest.role.name} slot saw a ${biggest.margin.toFixed(1)}-point blowout`)
  }

  const villainCount = (team: Athlete[]) => team.filter((a) => a.archetype === 'villain').length
  if (villainCount(playerTeam) >= 3 || villainCount(opponentTeam) >= 3) {
    insights.push('The Villain Fallacy: Stacking villains backfired — Intimidation carries low weight and kills synergy eligibility')
  }

  const pSynTotal = playerSyn.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)
  const oSynTotal = opponentSyn.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)
  if (Math.abs(pSynTotal - oSynTotal) >= 30) {
    insights.push(`Synergy Gap: ${pSynTotal > oSynTotal ? 'Your' : "Opponent's"} team chemistry created a +${Math.abs(pSynTotal - oSynTotal)} point advantage`)
  }

  return insights
}
