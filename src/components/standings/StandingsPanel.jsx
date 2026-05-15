import { useMemo } from 'react';
import { calculateStandings, calculateGroupStandings } from '../../engine/StandingsCalculator.js';
import { Crown } from 'lucide-react';

function StandingsTable({ standings, teams, qualified = 0, total = 0, showQualified = false }) {
  const teamMap = Object.fromEntries((teams || []).map((t) => [t.id, t]));

  return (
    <div className="standings-wrapper" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <table className="standings-table">
        <thead>
          <tr>
            <th style={{ textAlign: 'left' }}>Pos</th>
            <th style={{ textAlign: 'left' }}>Equipo</th>
            <th>PJ</th>
            <th>PG</th>
            <th>PE</th>
            <th>PP</th>
            <th>GF</th>
            <th>GC</th>
            <th>DG</th>
            <th>🟨</th>
            <th>🟥</th>
            <th>PTS</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row, i) => {
            const team = teamMap[row.teamId];
            const isQualified = showQualified && i < qualified;
            const isEliminated = showQualified && i >= qualified && total > 0;

            return (
              <tr
                key={row.teamId}
                className={isQualified ? 'qualified' : isEliminated ? 'eliminated' : ''}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <td className="pos-cell">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </td>
                <td>
                  <div className="team-cell">
                    <div className="team-dot" style={{ background: team?.color || '#ccc' }} />
                    <span style={{ fontWeight: 500 }}>{team?.name || row.teamId}</span>
                    {isQualified && (
                      <span title="Clasificado" style={{ color: 'var(--color-success)', fontSize: '0.7rem' }}>▲</span>
                    )}
                  </div>
                </td>
                <td>{row.played}</td>
                <td style={{ color: 'var(--color-success)', fontWeight: row.won > 0 ? 600 : 400 }}>{row.won}</td>
                <td>{row.drawn}</td>
                <td style={{ color: row.lost > 0 ? 'var(--color-danger)' : undefined }}>{row.lost}</td>
                <td>{row.goalsFor}</td>
                <td>{row.goalsAgainst}</td>
                <td style={{
                  color: row.goalDiff > 0 ? 'var(--color-success)' : row.goalDiff < 0 ? 'var(--color-danger)' : undefined,
                  fontWeight: 600,
                }}>
                  {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                </td>
                <td>{row.yellowCards}</td>
                <td style={{ color: row.redCards > 0 ? 'var(--color-danger)' : undefined }}>
                  {row.redCards}
                </td>
                <td className="pts-cell" style={{ color: 'var(--color-primary)' }}>{row.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {showQualified && (
        <div className="flex gap-4 mt-4" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <div className="flex items-center gap-2">
            <div style={{ width: 3, height: 14, background: 'var(--color-success)', borderRadius: 2 }} />
            Clasificados
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: 3, height: 14, background: 'var(--color-danger)', borderRadius: 2 }} />
            Eliminados
          </div>
        </div>
      )}
    </div>
  );
}

export default function StandingsPanel({ tournament }) {
  const { format, teams, matches, groups } = tournament;

  const standings = useMemo(() => {
    if (format === 'roundrobin') {
      return calculateStandings(teams.map((t) => t.id), matches);
    }
    return null;
  }, [format, teams, matches]);

  const groupStandings = useMemo(() => {
    if (format === 'groups' && groups?.length) {
      return calculateGroupStandings(groups, matches);
    }
    return null;
  }, [format, groups, matches]);

  const bracketStandings = useMemo(() => {
    if (format === 'elimination') {
      return calculateStandings(teams.map((t) => t.id), matches.filter((m) => m.type !== 'knockout'));
    }
    return null;
  }, [format, teams, matches]);

  return (
    <div>
      {/* Liga */}
      {format === 'roundrobin' && standings && (
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <Crown size={20} style={{ color: 'var(--color-accent)' }} />
            <h2 className="font-display" style={{ fontSize: '1.1rem', letterSpacing: '0.03em' }}>
              Tabla de Posiciones
            </h2>
          </div>
          <StandingsTable standings={standings} teams={teams} />
        </div>
      )}

      {/* Grupos */}
      {format === 'groups' && groupStandings && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          {groups.map((group) => (
            <div key={group.id} className="card">
              <div className="flex items-center gap-3 mb-4">
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  {group.name}
                </span>
              </div>
              <StandingsTable
                standings={groupStandings[group.id] || []}
                teams={teams}
                qualified={tournament.advancePerGroup || 2}
                total={group.teamIds.length}
                showQualified
              />
            </div>
          ))}
        </div>
      )}

      {/* Eliminación directa: tabla de rendimiento */}
      {format === 'elimination' && bracketStandings && (
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <Crown size={20} style={{ color: 'var(--color-accent)' }} />
            <h2 className="font-display" style={{ fontSize: '1.1rem', letterSpacing: '0.03em' }}>
              Rendimiento de Equipos
            </h2>
          </div>
          <StandingsTable standings={bracketStandings} teams={teams} />
        </div>
      )}
    </div>
  );
}
