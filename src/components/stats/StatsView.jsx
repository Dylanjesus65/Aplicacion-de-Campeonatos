import { useMemo } from 'react';
import { calculateTournamentStats } from '../../engine/StandingsCalculator.js';
import { Target, Shield, AlertTriangle, TrendingUp, Award, Zap } from 'lucide-react';

export default function StatsView({ tournament }) {
  const { teams, matches } = tournament;

  const stats = useMemo(
    () => calculateTournamentStats(teams, matches),
    [teams, matches]
  );

  const teamMap = Object.fromEntries((teams || []).map((t) => [t.id, t]));

  const topScorer = stats.topScorer ? teamMap[stats.topScorer.id] || stats.topScorer : null;
  const mostCardsTeam = stats.mostCards ? teamMap[stats.mostCards.id] || stats.mostCards : null;

  // Top 5 goleadores por equipo
  const goalRanking = teams
    .map((t) => ({ ...t, goals: stats.goalsByTeam[t.id] || 0 }))
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 8);

  // Top tarjetas
  const cardRanking = teams
    .map((t) => ({
      ...t,
      yellow: stats.cardsByTeam[t.id]?.yellow || 0,
      red: stats.cardsByTeam[t.id]?.red || 0,
      total: (stats.cardsByTeam[t.id]?.yellow || 0) + (stats.cardsByTeam[t.id]?.red || 0) * 2,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const highestMatch = stats.highestMatch;
  const hmHome = highestMatch ? teamMap[highestMatch.homeTeamId] : null;
  const hmAway = highestMatch ? teamMap[highestMatch.awayTeamId] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      {/* Overview cards */}
      <div className="grid-4 stats-grid">
        {[
          {
            label: 'Partidos jugados',
            value: `${stats.finishedMatches}/${stats.totalMatches}`,
            icon: <Target size={20} />,
            color: 'var(--color-primary)',
            bg: 'rgba(0,200,83,0.1)',
          },
          {
            label: 'Goles totales',
            value: stats.totalGoals,
            icon: '⚽',
            color: 'var(--color-accent)',
            bg: 'rgba(255,215,0,0.1)',
          },
          {
            label: 'Promedio goles/partido',
            value: stats.avgGoalsPerMatch,
            icon: <TrendingUp size={20} />,
            color: 'var(--color-info)',
            bg: 'rgba(59,130,246,0.1)',
          },
          {
            label: 'Equipos',
            value: teams.length,
            icon: <Shield size={20} />,
            color: 'var(--text-secondary)',
            bg: 'var(--bg-elevated)',
          },
        ].map((card) => (
          <div key={card.label} className="stat-card animate-fadeIn">
            <div className="stat-card__header">
              <span className="stat-card__label">{card.label}</span>
              <div className="stat-card__icon" style={{ background: card.bg, color: card.color }}>
                {typeof card.icon === 'string' ? card.icon : card.icon}
              </div>
            </div>
            <div className="stat-card__value" style={{ color: card.color }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Partido más goleador */}
      {highestMatch && hmHome && hmAway && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Zap size={18} style={{ color: 'var(--color-accent)' }} />
            <h3 className="font-display" style={{ fontSize: '1rem', letterSpacing: '0.03em' }}>
              Partido más goleador
            </h3>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-5)',
            padding: 'var(--space-5)',
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: hmHome.color, margin: '0 auto var(--space-2)' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{hmHome.name}</div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>
              <span style={{ color: highestMatch.homeScore > highestMatch.awayScore ? 'var(--color-primary)' : 'var(--text-primary)' }}>
                {highestMatch.homeScore}
              </span>
              <span style={{ color: 'var(--text-muted)', margin: '0 var(--space-2)' }}>—</span>
              <span style={{ color: highestMatch.awayScore > highestMatch.homeScore ? 'var(--color-primary)' : 'var(--text-primary)' }}>
                {highestMatch.awayScore}
              </span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: hmAway.color, margin: '0 auto var(--space-2)' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{hmAway.name}</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 'var(--space-2)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Total: {(highestMatch.homeScore || 0) + (highestMatch.awayScore || 0)} goles en el partido
          </div>
        </div>
      )}

      {/* Ranking goles y tarjetas */}
      <div className="grid-2">
        {/* Goles */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <span>⚽</span>
            <h3 className="font-display" style={{ fontSize: '1rem', letterSpacing: '0.03em' }}>
              Goles por equipo
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {goalRanking.map((team, i) => (
              <div key={team.id}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.85rem', minWidth: 20 }}>
                      {i + 1}
                    </span>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: team.color }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{team.name}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {team.goals}
                  </span>
                </div>
                <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${goalRanking[0].goals > 0 ? (team.goals / goalRanking[0].goals) * 100 : 0}%`,
                    background: team.color,
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 0.8s ease',
                  }} />
                </div>
              </div>
            ))}
            {goalRanking.every((t) => t.goals === 0) && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                Aún no hay goles registrados
              </p>
            )}
          </div>
        </div>

        {/* Tarjetas */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />
            <h3 className="font-display" style={{ fontSize: '1rem', letterSpacing: '0.03em' }}>
              Tarjetas por equipo
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {cardRanking.map((team, i) => (
              <div key={team.id} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.85rem', minWidth: 20 }}>
                    {i + 1}
                  </span>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: team.color }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{team.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  {team.yellow > 0 && (
                    <span style={{ fontSize: '0.8rem' }}>
                      🟨 {team.yellow}
                    </span>
                  )}
                  {team.red > 0 && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-danger)' }}>
                      🟥 {team.red}
                    </span>
                  )}
                  {team.yellow === 0 && team.red === 0 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sin tarjetas</span>
                  )}
                </div>
              </div>
            ))}
            {cardRanking.every((t) => t.total === 0) && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                Sin tarjetas registradas
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
