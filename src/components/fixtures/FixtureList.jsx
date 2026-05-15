import { useState, useMemo } from 'react';
import ResultModal from '../fixtures/ResultModal.jsx';
import { formatDateTime, STATUS_LABELS, getStatusBadgeClass } from '../../utils/formatters.js';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function FixtureList({ tournament }) {
  const { matches, teams, groups, format } = tournament;
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [expandedRounds, setExpandedRounds] = useState({});

  const teamMap = useMemo(() => Object.fromEntries((teams || []).map((t) => [t.id, t])), [teams]);

  // Agrupar partidos
  const grouped = useMemo(() => {
    if (format === 'groups') {
      // Fase de grupos y fase de llaves separadas
      const groupPhase = {};
      const knockout = [];

      (groups || []).forEach((g) => { groupPhase[g.id] = { label: g.name, matches: [] }; });

      matches.forEach((m) => {
        if (m.type === 'group' && m.groupId && groupPhase[m.groupId]) {
          groupPhase[m.groupId].matches.push(m);
        } else if (m.type === 'knockout' || m.type === 'bracket') {
          knockout.push(m);
        }
      });

      const sections = Object.values(groupPhase).map((g) => ({
        label: g.label,
        matches: g.matches,
      }));

      if (knockout.length > 0) {
        // Agrupar llaves por ronda
        const byRound = {};
        knockout.forEach((m) => {
          const r = m.round ?? 0;
          if (!byRound[r]) byRound[r] = [];
          byRound[r].push(m);
        });
        const roundNames = (tournament.rounds || []);
        Object.entries(byRound).forEach(([r, ms]) => {
          const roundDef = roundNames.find((rd) => rd.index === Number(r));
          sections.push({ label: roundDef?.name || `Ronda ${Number(r) + 1}`, matches: ms });
        });
      }
      return sections;
    }

    if (format === 'elimination') {
      const byRound = {};
      matches.forEach((m) => {
        const r = m.round ?? 0;
        if (!byRound[r]) byRound[r] = [];
        byRound[r].push(m);
      });
      return Object.entries(byRound).map(([r, ms]) => {
        const roundDef = (tournament.rounds || []).find((rd) => rd.index === Number(r));
        return { label: roundDef?.name || `Ronda ${Number(r) + 1}`, matches: ms };
      });
    }

    // Round robin: agrupar por jornada
    const byRound = {};
    matches.forEach((m) => {
      const r = m.round ?? 0;
      if (!byRound[r]) byRound[r] = [];
      byRound[r].push(m);
    });
    return Object.entries(byRound).map(([r, ms]) => ({
      label: `Jornada ${Number(r) + 1}`,
      matches: ms,
    }));
  }, [matches, format, groups, tournament.rounds]);

  function toggleRound(label) {
    setExpandedRounds((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  return (
    <div>
      {grouped.map((section) => {
        const isCollapsed = expandedRounds[section.label] === true;
        const finished = section.matches.filter((m) => m.status === 'finished').length;
        return (
          <div key={section.label} className="mb-6">
            <button
              className="flex items-center justify-between w-full"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-4)',
                marginBottom: isCollapsed ? 0 : 'var(--space-3)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all var(--transition-fast)',
              }}
              onClick={() => toggleRound(section.label)}
            >
              <div className="flex items-center gap-4">
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.03em' }}>
                  {section.label}
                </span>
                <span className="badge badge--neutral" style={{ fontSize: '0.7rem' }}>
                  {finished}/{section.matches.length}
                </span>
              </div>
              {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>

            {!isCollapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {section.matches.map((match) => {
                  const home = teamMap[match.homeTeamId];
                  const away = teamMap[match.awayTeamId];
                  if (!home && !away) return null;

                  return (
                    <div
                      key={match.id}
                      className={`match-card match-card--${match.status}`}
                      onClick={() => setSelectedMatch(match)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="match-teams">
                        {/* Home */}
                        <div className="match-team">
                          <div className="flex items-center gap-2">
                            <div className="match-team__color" style={{ background: home?.color || '#ccc' }} />
                            <span className={`match-team__name ${match.winnerId === match.homeTeamId ? 'match-team__name--winner' : ''}`}>
                              {home?.name || '?'}
                            </span>
                          </div>
                          {match.status === 'finished' && (
                            <div className="flex gap-2" style={{ paddingLeft: 18 }}>
                              {match.homeCards?.yellow > 0 && (
                                <span style={{ fontSize: '0.75rem' }}>
                                  🟨×{match.homeCards.yellow}
                                </span>
                              )}
                              {match.homeCards?.red > 0 && (
                                <span style={{ fontSize: '0.75rem' }}>
                                  🟥×{match.homeCards.red}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Score */}
                        <div className="match-score">
                          {match.status === 'finished' ? (
                            <>
                              <span className="match-score__number">{match.homeScore}</span>
                              <span className="match-score__sep">-</span>
                              <span className="match-score__number">{match.awayScore}</span>
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                              VS
                            </span>
                          )}
                        </div>

                        {/* Away */}
                        <div className="match-team match-team--away">
                          <div className="flex items-center gap-2" style={{ justifyContent: 'flex-end' }}>
                            <span className={`match-team__name ${match.winnerId === match.awayTeamId ? 'match-team__name--winner' : ''}`}>
                              {away?.name || '?'}
                            </span>
                            <div className="match-team__color" style={{ background: away?.color || '#ccc' }} />
                          </div>
                          {match.status === 'finished' && (
                            <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                              {match.awayCards?.yellow > 0 && (
                                <span style={{ fontSize: '0.75rem' }}>
                                  🟨×{match.awayCards.yellow}
                                </span>
                              )}
                              {match.awayCards?.red > 0 && (
                                <span style={{ fontSize: '0.75rem' }}>
                                  🟥×{match.awayCards.red}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-3" style={{ paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-subtle)' }}>
                        <span className={`badge ${getStatusBadgeClass(match.status)}`} style={{ fontSize: '0.7rem' }}>
                          {STATUS_LABELS[match.status]}
                        </span>
                        {match.playedAt && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {formatDateTime(match.playedAt)}
                          </span>
                        )}
                        {match.status !== 'finished' && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>
                            Click para registrar resultado →
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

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
