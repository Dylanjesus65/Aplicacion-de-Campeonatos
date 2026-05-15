import { useState, useMemo } from 'react';
import { useTournamentStore } from '../../store/tournamentStore.js';
import ResultModal from '../fixtures/ResultModal.jsx';

export default function BracketView({ tournament }) {
  const { matches, rounds, teams, format } = tournament;
  const [selectedMatch, setSelectedMatch] = useState(null);
  const reloaded = useTournamentStore((s) => s.currentTournament);

  const teamMap = useMemo(
    () => Object.fromEntries((teams || []).map((t) => [t.id, t])),
    [teams]
  );

  // Solo partidos de bracket/eliminación
  const bracketMatches = useMemo(
    () => (matches || []).filter((m) => m.type === 'bracket' || m.type === 'knockout' || format === 'elimination'),
    [matches, format]
  );

  if (!rounds || rounds.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🏆</div>
        <div className="empty-state__title">No hay bracket disponible</div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          El bracket está disponible para torneos de eliminación directa y la fase de llaves en torneos de grupos.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="bracket-container" id="bracket-export">
        <div className="bracket">
          {rounds.map((round) => {
            const roundMatches = bracketMatches
              .filter((m) => m.round === round.index)
              .sort((a, b) => a.position - b.position);

            return (
              <div key={round.index} style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                {/* Round header */}
                <div className="bracket-round-header" style={{ margin: '0 var(--space-3) var(--space-3)' }}>
                  {round.name}
                </div>

                {/* Matches with vertical centering */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  justifyContent: 'space-around',
                }}>
                  {roundMatches.map((match) => {
                    const home = teamMap[match.homeTeamId];
                    const away = teamMap[match.awayTeamId];
                    const isEmpty = !home && !away;

                    return (
                      <div
                        key={match.id}
                        className="bracket-match"
                        onClick={() => !isEmpty && setSelectedMatch(match)}
                        style={{
                          opacity: isEmpty ? 0.4 : 1,
                          cursor: isEmpty ? 'default' : 'pointer',
                        }}
                      >
                        {/* Home */}
                        <div className={`bracket-match-team ${match.winnerId === match.homeTeamId ? 'bracket-match-team--winner' : ''}`}>
                          <div style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: home?.color || 'var(--text-muted)',
                            flexShrink: 0,
                          }} />
                          <span className="bracket-team-name">
                            {home?.name || 'Por definir'}
                          </span>
                          {match.status === 'finished' && (
                            <span className="bracket-team-score">
                              {match.homeScore ?? '—'}
                            </span>
                          )}
                          {match.winnerId === match.homeTeamId && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)' }}>✓</span>
                          )}
                        </div>

                        {/* Away */}
                        <div className={`bracket-match-team ${match.winnerId === match.awayTeamId ? 'bracket-match-team--winner' : ''}`}>
                          <div style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: away?.color || 'var(--text-muted)',
                            flexShrink: 0,
                          }} />
                          <span className="bracket-team-name">
                            {away?.name || 'Por definir'}
                          </span>
                          {match.status === 'finished' && (
                            <span className="bracket-team-score">
                              {match.awayScore ?? '—'}
                            </span>
                          )}
                          {match.winnerId === match.awayTeamId && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)' }}>✓</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Champion */}
          {tournament.champion && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 'var(--space-6)',
              marginLeft: 'var(--space-4)',
              gap: 'var(--space-3)',
            }}>
              <div style={{ fontSize: '2.5rem' }}>🏆</div>
              <div style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--color-accent)',
                fontWeight: 700,
                letterSpacing: '0.05em',
                fontSize: '0.85rem',
                textTransform: 'uppercase',
              }}>Campeón</div>
              <div style={{
                background: 'rgba(255,215,0,0.1)',
                border: '1px solid rgba(255,215,0,0.3)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-4)',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1rem',
              }}>
                {teamMap[tournament.champion]?.name || '?'}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedMatch && (
        <ResultModal
          match={selectedMatch}
          tournament={tournament}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  );
}
