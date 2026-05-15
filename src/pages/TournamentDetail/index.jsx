import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTournamentStore } from '../../store/tournamentStore.js';
import BracketView from '../../components/bracket/BracketView.jsx';
import StandingsPanel from '../../components/standings/StandingsPanel.jsx';
import FixtureList from '../../components/fixtures/FixtureList.jsx';
import StatsView from '../../components/stats/StatsView.jsx';
import { FORMAT_LABELS, FORMAT_ICONS, formatDate } from '../../utils/formatters.js';
import { exportElementToPDF, exportStandingsToPDF } from '../../utils/pdfExporter.js';
import { calculateStandings } from '../../engine/StandingsCalculator.js';
import {
  ArrowLeft, Download, Trophy, Calendar, Users,
  BarChart3, GitBranch, Table2, FileDown
} from 'lucide-react';

const TABS = [
  { id: 'fixtures', label: 'Calendario', icon: Calendar },
  { id: 'standings', label: 'Posiciones', icon: Table2 },
  { id: 'bracket', label: 'Bracket', icon: GitBranch },
  { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
];

export default function TournamentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentTournament, loadById, finishTournament } = useTournamentStore();
  const [activeTab, setActiveTab] = useState('fixtures');
  const [exporting, setExporting] = useState(false);

  useEffect(() => { loadById(id); }, [id]);

  // Reload when store updates
  const tournament = currentTournament;

  if (!tournament) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🔍</div>
        <div className="empty-state__title">Torneo no encontrado</div>
        <button className="btn btn--secondary" onClick={() => navigate('/')}>
          Volver al inicio
        </button>
      </div>
    );
  }

  const finishedCount = tournament.matches?.filter((m) => m.status === 'finished').length || 0;
  const totalCount = tournament.matches?.length || 0;
  const progress = totalCount > 0 ? Math.round((finishedCount / totalCount) * 100) : 0;

  async function handleExportBracket() {
    setExporting(true);
    await exportElementToPDF('bracket-export', `${tournament.name}_bracket`);
    setExporting(false);
  }

  function handleExportStandings() {
    const standings = calculateStandings(
      tournament.teams.map((t) => t.id),
      tournament.matches
    );
    exportStandingsToPDF(standings, tournament.teams, tournament.name);
  }

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button className="btn btn--ghost btn--sm" onClick={() => navigate('/')} style={{ marginBottom: 'var(--space-4)' }}>
          <ArrowLeft size={16} /> Volver
        </button>

        <div style={{
          background: `linear-gradient(135deg, ${tournament.teams?.[0]?.color || '#00C853'}22, ${tournament.teams?.[1]?.color || '#FFD700'}11)`,
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
          marginBottom: 'var(--space-5)',
        }}>
          <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: 'var(--space-3)' }}>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span style={{ fontSize: '1.8rem' }}>{FORMAT_ICONS[tournament.format]}</span>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.3rem, 3vw, 2rem)', letterSpacing: '0.02em' }}>
                    {tournament.name}
                  </h1>
                  <div className="flex items-center gap-3 mt-1" style={{ flexWrap: 'wrap' }}>
                    <span className="badge badge--neutral">{FORMAT_LABELS[tournament.format]}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={13} /> {tournament.teams?.length} equipos
                    </span>
                    {tournament.startDate && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={13} /> {formatDate(tournament.startDate)}
                      </span>
                    )}
                    {tournament.status === 'finished' && (
                      <span className="badge badge--accent">🏆 Finalizado</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ maxWidth: 300 }}>
                <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  <span>Progreso</span>
                  <span>{finishedCount}/{totalCount} partidos ({progress}%)</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 0.6s ease',
                  }} />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    if (activeTab === 'bracket') handleExportBracket();
                    else handleExportStandings();
                  }}
                  disabled={exporting}
                >
                  <FileDown size={16} />
                  {exporting ? 'Exportando...' : 'PDF'}
                </button>
              </div>
              {tournament.status !== 'finished' && progress === 100 && (
                <button
                  className="btn btn--accent btn--sm"
                  onClick={() => finishTournament(tournament.id)}
                >
                  <Trophy size={16} />
                  Finalizar torneo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map(({ id: tabId, label, icon: Icon }) => (
            <button
              key={tabId}
              className={`tab-btn ${activeTab === tabId ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab(tabId)}
              id={`tab-${tabId}`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-fadeIn" key={activeTab}>
        {activeTab === 'fixtures' && <FixtureList tournament={tournament} />}
        {activeTab === 'standings' && <StandingsPanel tournament={tournament} />}
        {activeTab === 'bracket' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Haz click en un partido para registrar el resultado
              </p>
              <button className="btn btn--secondary btn--sm" onClick={handleExportBracket} disabled={exporting}>
                <Download size={14} /> {exporting ? '...' : 'Exportar PDF'}
              </button>
            </div>
            <BracketView tournament={tournament} />
          </div>
        )}
        {activeTab === 'stats' && <StatsView tournament={tournament} />}
      </div>
    </div>
  );
}
