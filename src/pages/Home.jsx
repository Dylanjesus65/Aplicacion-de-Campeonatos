import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTournamentStore } from '../store/tournamentStore.js';
import { formatDate, FORMAT_LABELS, FORMAT_ICONS } from '../utils/formatters.js';

import { Plus, Trophy, Trash2, ChevronRight, Calendar, Users } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const { tournaments, loadAll, deleteTournament } = useTournamentStore();

  useEffect(() => { loadAll(); }, []);

  function handleDelete(e, id) {
    e.stopPropagation();
    if (confirm('¿Eliminar este campeonato? Esta acción no se puede deshacer.')) {
      deleteTournament(id);
    }
  }

  if (tournaments.length === 0) {
    return (
      <div className="animate-fadeIn">
        <div className="hero">
          <div className="hero__badge">⚽ Gestión de Torneos de Fútbol</div>
          <h1 className="hero__title">
            Tu próximo <span>campeón</span><br />empieza aquí
          </h1>
          <p className="hero__desc">
            Crea campeonatos de eliminación directa, liga o fase de grupos.
            Registra resultados, consulta estadísticas y exporta todo a PDF.
          </p>
          <div className="hero__actions">
            <button className="btn btn--primary btn--lg" onClick={() => navigate('/create')}>
              <Plus size={20} />
              Crear primer campeonato
            </button>
          </div>

          {/* Feature Pills */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', justifyContent: 'center', marginTop: 'var(--space-4)' }}>
            {['🏆 Bracket Visual', '📊 Tabla en tiempo real', '⚽ Estadísticas', '📄 Exportar PDF'].map((f) => (
              <div key={f} className="badge badge--neutral" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="page-header flex justify-between items-center" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 className="page-title">Mis Campeonatos</h1>
          <p className="page-subtitle">{tournaments.length} torneo{tournaments.length !== 1 ? 's' : ''} registrado{tournaments.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn--primary" onClick={() => navigate('/create')}>
          <Plus size={18} />
          <span className="hide-mobile">Nuevo</span>
        </button>
      </div>

      <div className="grid-3 stagger">
        {tournaments.map((t) => (
          <div
            key={t.id}
            className="tournament-card animate-fadeIn"
            onClick={() => navigate(`/tournament/${t.id}`)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/tournament/${t.id}`)}
          >
            {/* Banner con gradiente del primer equipo */}
            <div
              className="tournament-card__banner"
              style={{
                background: `linear-gradient(135deg, ${t.teams?.[0]?.color || '#00C853'}33, ${t.teams?.[1]?.color || '#FFD700'}22)`,
                borderBottom: `1px solid var(--border-subtle)`,
              }}
            >
              <span style={{ fontSize: '2.5rem' }}>{FORMAT_ICONS[t.format]}</span>
              {t.status === 'finished' && (
                <div style={{ position: 'absolute', top: 8, right: 8 }}>
                  <span className="badge badge--accent">Finalizado</span>
                </div>
              )}
            </div>

            <div className="tournament-card__body">
              <h2 className="tournament-card__name">{t.name}</h2>
              <div className="tournament-card__meta">
                <span className="badge badge--neutral">
                  {FORMAT_LABELS[t.format]}
                </span>
                <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={13} />
                  {t.teams?.length || 0} equipos
                </span>
              </div>

              {/* Progress */}
              {t.matches && (
                <div>
                  <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    <span>Progreso</span>
                    <span>
                      {t.matches.filter((m) => m.status === 'finished').length}/{t.matches.length} partidos
                    </span>
                  </div>
                  <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${(t.matches.filter((m) => m.status === 'finished').length / t.matches.length) * 100}%`,
                      background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                </div>
              )}

              {t.startDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 'var(--space-3)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Calendar size={13} />
                  {formatDate(t.startDate)}
                </div>
              )}
            </div>

            <div className="tournament-card__actions">
              <button
                className="btn btn--danger btn--sm"
                onClick={(e) => handleDelete(e, t.id)}
                title="Eliminar"
              >
                <Trash2 size={14} />
              </button>
              <button className="btn btn--primary btn--sm" style={{ marginLeft: 'auto' }}>
                Ver torneo <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
