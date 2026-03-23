import type { BattleResult } from './battleEngine'

export type ScoutReport = {
  dynastyScore: number
  teamName: string
  analysis: string
  matchupStories: string[]
  mvpCallout: string
  moviePitch: string
  isGenerated: boolean
}

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined

export async function generateScoutReport(battle: BattleResult): Promise<ScoutReport> {
  if (!GEMINI_API_KEY) return fallbackReport(battle)

  try {
    const { GoogleGenAI } = await import('@google/genai')
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY })
    const prompt = buildPrompt(battle)

    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000)),
    ])

    const text = response.text ?? ''
    const parsed = JSON.parse(text)

    return {
      dynastyScore: Math.min(1000, Math.max(0, parsed.dynastyScore ?? 0)),
      teamName: parsed.teamName ?? 'The Underdogs',
      analysis: parsed.analysis ?? '',
      matchupStories: parsed.matchupStories ?? [],
      mvpCallout: parsed.mvpCallout ?? '',
      moviePitch: parsed.moviePitch ?? '',
      isGenerated: true,
    }
  } catch (err) {
    console.error('Scout report generation failed:', err)
    return fallbackReport(battle)
  }
}

function fallbackReport(battle: BattleResult): ScoutReport {
  const synCount = battle.playerSynergies.filter((s) => s.active).length
  const mvp = battle.mvp.athlete
  return {
    dynastyScore: Math.min(1000, Math.round((battle.playerTotal / 5000) * 1000)),
    teamName: 'Your Team',
    analysis: `Your team scored ${battle.playerTotal.toFixed(0)} with ${synCount} ${synCount === 1 ? 'synergy' : 'synergies'} active. ${battle.winner === 'player' ? 'A decisive victory.' : battle.winner === 'opponent' ? 'A tough loss.' : 'A dead heat.'}`,
    matchupStories: battle.matchups.map((m) =>
      `${m.player.athlete.name} faced off against ${m.opponent.athlete.name} in the ${m.role.name} slot. ${m.winner === 'player' ? `${m.player.athlete.name} won` : m.winner === 'opponent' ? `${m.opponent.athlete.name} won` : 'It was a tie'} by ${m.margin.toFixed(1)} points.`
    ),
    mvpCallout: `MVP: ${mvp.athlete.name} from ${mvp.athlete.movie} with a score of ${mvp.totalScore.toFixed(0)}.`,
    moviePitch: '',
    isGenerated: false,
  }
}

function buildPrompt(battle: BattleResult): string {
  const formatTeam = (team: typeof battle.playerTeam) =>
    team.map((s) => {
      const a = s.athlete
      return `${s.role.name}: ${a.name} (${a.movie}, ${a.year}) — ${a.archetype} | Score: ${s.totalScore.toFixed(1)} | Stats: HRT=${a.stats.hrt} CLT=${a.stats.clt} TMW=${a.stats.tmw} LDR=${a.stats.ldr} ATH=${a.stats.ath} SKL=${a.stats.skl} INT=${a.stats.int} CHR=${a.stats.chr} | Wildcard: ${a.wildcardName} (${a.wildcardValue}) | Bio: ${a.bio} | Quote: "${a.quote}"`
    }).join('\n')

  const matchupText = battle.matchups.map((m) =>
    `${m.role.name}: ${m.player.athlete.name} (${m.player.totalScore.toFixed(1)}) vs ${m.opponent.athlete.name} (${m.opponent.totalScore.toFixed(1)}) — ${m.winner === 'player' ? 'PLAYER WINS' : m.winner === 'opponent' ? 'OPPONENT WINS' : 'TIE'} by ${m.margin.toFixed(1)}`
  ).join('\n')

  const playerSyn = battle.playerSynergies.filter((s) => s.active).map((s) => `${s.synergy.name} (+${s.synergy.bonus})`).join(', ') || 'None'

  return `You are a legendary sports analyst writing for a fictional cinematic sports network. Analyze this movie athlete draft battle.

PLAYER TEAM (Total: ${battle.playerTotal.toFixed(1)}):
${formatTeam(battle.playerTeam)}

OPPONENT TEAM (Total: ${battle.opponentTotal.toFixed(1)}):
${formatTeam(battle.opponentTeam)}

MATCHUP RESULTS:
${matchupText}

PLAYER SYNERGIES: ${playerSyn}
BATTLE INSIGHTS: ${battle.insights.join('; ')}

Respond in JSON with these fields:
- dynastyScore: number 0-1000 rating the player's team
- teamName: a creative team name for the player's roster
- analysis: 3-4 paragraphs analyzing the draft strategy, strengths, and weaknesses
- matchupStories: array of 5 strings, one per role slot. Each should be 2-3 sentences narrating the matchup using actual film scenes, character arcs, and quotes. If two characters share a movie, write it as a rivalry callback.
- mvpCallout: 1-2 sentences about the MVP with film-accurate flavor
- moviePitch: a one-liner pitching the player's team as a movie concept ("If this team were a movie...")`
}
