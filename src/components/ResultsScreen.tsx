import { useState, useEffect } from 'react'
import { ResultBanner, ScoreDisplay, TabView, StatBar, useShareResult } from '@lobby-suite/game-core'
import { generateShareText } from '@lobby-suite/game-core'
import type { BattleResult } from '../services/battleEngine'
import { generateScoutReport, type ScoutReport } from '../services/scoutReportService'
import { ARCHETYPE_COLORS } from '../services/constants'

type Props = {
  battle: BattleResult
  onPlayAgain: () => void
  onMenu: () => void
}

function OverviewTab({ battle, report, onRegenerate }: { battle: BattleResult; report: ScoutReport | null; onRegenerate: () => void }) {
  const playerSynBonus = battle.playerSynergies.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)
  const opponentSynBonus = battle.opponentSynergies.filter((s) => s.active).reduce((sum, s) => sum + s.synergy.bonus, 0)

  return (
    <div className="space-y-6">
      {/* Scores */}
      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <div className="text-xs text-slate-400 uppercase mb-1">Your Score</div>
          <ScoreDisplay score={battle.playerTotal} className="text-3xl text-amber-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400 uppercase mb-1">AI Score</div>
          <ScoreDisplay score={battle.opponentTotal} className="text-3xl text-slate-300" />
        </div>
      </div>

      {/* Synergies */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-slate-400 uppercase mb-2">Your Synergies (+{playerSynBonus})</div>
          {battle.playerSynergies.map((s) => (
            <div key={s.synergy.name} className={`text-xs py-1 ${s.active ? 'text-green-400' : 'text-slate-600'}`}>
              {s.active ? '+ ' : '  '}{s.synergy.name} {s.active ? `(+${s.synergy.bonus})` : ''}
            </div>
          ))}
        </div>
        <div>
          <div className="text-xs text-slate-400 uppercase mb-2">AI Synergies (+{opponentSynBonus})</div>
          {battle.opponentSynergies.map((s) => (
            <div key={s.synergy.name} className={`text-xs py-1 ${s.active ? 'text-red-400' : 'text-slate-600'}`}>
              {s.active ? '+ ' : '  '}{s.synergy.name} {s.active ? `(+${s.synergy.bonus})` : ''}
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      {battle.insights.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <div className="text-xs text-amber-400 font-bold uppercase mb-2">Battle Insights</div>
          {battle.insights.map((insight, i) => (
            <div key={i} className="text-sm text-slate-300 py-1">{insight}</div>
          ))}
        </div>
      )}

      {/* Scout Report */}
      {report ? (
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-xs text-amber-400 font-bold uppercase">Dynasty Score</div>
              <ScoreDisplay score={report.dynastyScore} className="text-4xl text-amber-400" />
              <span className="text-slate-500 text-sm"> / 1,000</span>
            </div>
            {report.teamName !== 'Your Team' && (
              <div className="text-right">
                <div className="text-xs text-slate-400">Team Identity</div>
                <div className="text-lg font-bold text-white">{report.teamName}</div>
              </div>
            )}
          </div>

          {report.analysis && (
            <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{report.analysis}</div>
          )}

          {report.mvpCallout && (
            <div className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/20">
              <div className="text-xs text-amber-400 font-bold uppercase mb-1">MVP</div>
              <div className="text-sm text-slate-200">{report.mvpCallout}</div>
            </div>
          )}

          {report.moviePitch && (
            <div className="text-sm italic text-slate-400">"{report.moviePitch}"</div>
          )}

          {!report.isGenerated && (
            <button
              onClick={onRegenerate}
              className="text-sm text-amber-400 hover:text-amber-300 underline"
            >
              Regenerate Report
            </button>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-400 animate-pulse">
          Generating scout report...
        </div>
      )}
    </div>
  )
}

function MatchupsTab({ battle, report }: { battle: BattleResult; report: ScoutReport | null }) {
  return (
    <div className="space-y-4">
      {battle.matchups.map((m, i) => {
        const pColors = ARCHETYPE_COLORS[m.player.athlete.archetype]
        const oColors = ARCHETYPE_COLORS[m.opponent.athlete.archetype]
        return (
          <div key={m.role.id} className="bg-slate-800/30 rounded-xl p-4 border border-slate-700">
            <div className="text-xs text-amber-400 font-bold uppercase mb-3">{m.role.name}</div>
            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <div className={`text-right ${m.winner === 'player' ? 'opacity-100' : 'opacity-60'}`}>
                <div className="font-bold text-white">{m.player.athlete.name}</div>
                <div className="text-xs text-slate-400">{m.player.athlete.movie}</div>
                <div className={`text-sm font-bold mt-1 ${pColors.text}`}>{m.player.totalScore.toFixed(1)}</div>
              </div>
              <div className="text-slate-500 text-xs font-bold">VS</div>
              <div className={`${m.winner === 'opponent' ? 'opacity-100' : 'opacity-60'}`}>
                <div className="font-bold text-white">{m.opponent.athlete.name}</div>
                <div className="text-xs text-slate-400">{m.opponent.athlete.movie}</div>
                <div className={`text-sm font-bold mt-1 ${oColors.text}`}>{m.opponent.totalScore.toFixed(1)}</div>
              </div>
            </div>
            <div className="text-xs text-center mt-2 text-slate-500">
              {m.winner === 'tie' ? 'Tie' : `${m.winner === 'player' ? m.player.athlete.name : m.opponent.athlete.name} wins by ${m.margin.toFixed(1)}`}
            </div>
            {report?.matchupStories?.[i] && (
              <div className="mt-3 text-sm text-slate-300 italic border-t border-slate-700 pt-3">
                {report.matchupStories[i]}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function StatsTab({ battle }: { battle: BattleResult }) {
  const statKeys = ['hrt', 'clt', 'tmw', 'ldr', 'ath', 'skl', 'int', 'chr'] as const
  const statLabels: Record<string, string> = {
    hrt: 'HRT', clt: 'CLT', tmw: 'TMW', ldr: 'LDR',
    ath: 'ATH', skl: 'SKL', int: 'INT', chr: 'CHR',
  }

  const avg = (team: typeof battle.playerTeam, stat: keyof typeof statLabels) =>
    Math.round(team.reduce((sum, s) => sum + (s.athlete.stats[stat as keyof typeof s.athlete.stats] ?? 0), 0) / team.length)

  return (
    <div className="space-y-6">
      <div className="text-xs text-slate-400 uppercase mb-2">Team Stat Averages</div>
      {statKeys.map((stat) => {
        const pAvg = avg(battle.playerTeam, stat)
        const oAvg = avg(battle.opponentTeam, stat)
        return (
          <div key={stat} className="space-y-1">
            <div className="flex justify-between text-xs text-slate-400">
              <span>You: {pAvg}</span>
              <span className="font-bold">{statLabels[stat]}</span>
              <span>AI: {oAvg}</span>
            </div>
            <div className="flex gap-1">
              <div className="flex-1">
                <StatBar label="" value={pAvg} color="bg-amber-500" />
              </div>
              <div className="flex-1">
                <StatBar label="" value={oAvg} color="bg-red-500" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function ResultsScreen({ battle, onPlayAgain, onMenu }: Props) {
  const [report, setReport] = useState<ScoutReport | null>(null)
  const { share } = useShareResult()

  useEffect(() => {
    generateScoutReport(battle).then(setReport)
  }, [battle])

  const handleRegenerate = () => {
    setReport(null)
    generateScoutReport(battle).then(setReport)
  }

  const handleShare = () => {
    const teamNames = battle.playerTeam.map((s) => s.athlete.name).join(', ')
    share({
      title: 'Reel Battles: The LineUp',
      text: generateShareText({
        title: 'Reel Battles',
        score: battle.playerTotal,
        maxScore: battle.opponentTotal + 200,
        won: battle.winner === 'player',
        details: `Team: ${teamNames}${report?.dynastyScore ? ` | Dynasty: ${report.dynastyScore}` : ''}`,
      }),
    })
  }

  return (
    <div className="min-h-screen p-4 max-w-2xl mx-auto">
      <ResultBanner
        won={battle.winner === 'player'}
        title={battle.winner === 'player' ? 'Victory!' : battle.winner === 'opponent' ? 'Defeat' : 'Draw'}
        subtitle={`${battle.playerTotal.toFixed(0)} vs ${battle.opponentTotal.toFixed(0)}`}
      />

      <div className="mt-6">
        <TabView
          tabs={[
            {
              id: 'overview',
              label: 'Overview',
              content: <OverviewTab battle={battle} report={report} onRegenerate={handleRegenerate} />,
            },
            {
              id: 'matchups',
              label: 'Matchups',
              content: <MatchupsTab battle={battle} report={report} />,
            },
            {
              id: 'stats',
              label: 'Stats',
              content: <StatsTab battle={battle} />,
            },
          ]}
        />
      </div>

      <div className="mt-6 space-y-3">
        <button
          onClick={onPlayAgain}
          className="w-full py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-400"
        >
          Draft Again
        </button>
        <button
          onClick={handleShare}
          className="w-full py-3 rounded-xl bg-slate-700 text-white font-bold hover:bg-slate-600"
        >
          Share Result
        </button>
        <button
          onClick={onMenu}
          className="w-full py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white"
        >
          Main Menu
        </button>
      </div>
    </div>
  )
}
