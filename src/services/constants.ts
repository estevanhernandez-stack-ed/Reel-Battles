export const STAT_WEIGHTS = {
  hrt: 1.3, clt: 1.2, tmw: 1.2, ldr: 1.1,
  ath: 1.0, skl: 1.0, int: 0.8, chr: 0.7,
} as const

export const WILDCARD_WEIGHT = 0.5

export type RoleSlot = {
  id: number
  name: string
  description: string
  primaryStat: keyof typeof STAT_WEIGHTS
  primaryMultiplier: number
  secondaryStat: keyof typeof STAT_WEIGHTS | 'wildcard'
  secondaryMultiplier: number
}

export const ROLE_SLOTS: RoleSlot[] = [
  { id: 1, name: 'Leader', description: 'Your captain, the one who holds it together', primaryStat: 'ldr', primaryMultiplier: 1.5, secondaryStat: 'tmw', secondaryMultiplier: 1.3 },
  { id: 2, name: 'Star', description: 'Your go-to performer when it counts', primaryStat: 'skl', primaryMultiplier: 1.5, secondaryStat: 'clt', secondaryMultiplier: 1.3 },
  { id: 3, name: 'Support', description: 'The glue guy who makes everyone better', primaryStat: 'tmw', primaryMultiplier: 1.5, secondaryStat: 'chr', secondaryMultiplier: 1.3 },
  { id: 4, name: 'Enforcer', description: 'The physical presence opponents fear', primaryStat: 'int', primaryMultiplier: 1.5, secondaryStat: 'ath', secondaryMultiplier: 1.3 },
  { id: 5, name: 'X-Factor', description: 'The chaos agent — wildcard ability matters most', primaryStat: 'hrt', primaryMultiplier: 1.3, secondaryStat: 'wildcard', secondaryMultiplier: 2.0 },
]

export type SynergyDef = {
  name: string
  bonus: number
  flavor: string
  check: (archetypes: string[]) => boolean
}

export const SYNERGIES: SynergyDef[] = [
  {
    name: "Captain's Command", bonus: 50, flavor: 'A Captain rallies the whole team',
    check: (a) => a.includes('captain'),
  },
  {
    name: 'Mentor & Protege', bonus: 30, flavor: 'A Veteran guides the Underdog to greatness',
    check: (a) => a.includes('veteran') && a.includes('underdog'),
  },
  {
    name: 'Natural Chemistry', bonus: 25, flavor: 'A Natural and Teammate create perfect synergy',
    check: (a) => a.includes('natural') && a.includes('teammate'),
  },
  {
    name: 'Diverse Roster', bonus: 40, flavor: 'Versatility from varied team composition',
    check: (a) => new Set(a).size >= 4,
  },
]

export const ARCHETYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  captain: { bg: 'bg-blue-600/20', text: 'text-blue-400', border: 'border-blue-500/30' },
  natural: { bg: 'bg-green-600/20', text: 'text-green-400', border: 'border-green-500/30' },
  underdog: { bg: 'bg-amber-600/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  veteran: { bg: 'bg-purple-600/20', text: 'text-purple-400', border: 'border-purple-500/30' },
  villain: { bg: 'bg-red-600/20', text: 'text-red-400', border: 'border-red-500/30' },
  teammate: { bg: 'bg-cyan-600/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  wildcard: { bg: 'bg-pink-600/20', text: 'text-pink-400', border: 'border-pink-500/30' },
}
