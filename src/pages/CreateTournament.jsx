import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTournamentStore } from '../store/tournamentStore.js';
import { generateBracket } from '../engine/BracketEngine.js';
import { generateRoundRobin } from '../engine/RoundRobinEngine.js';
import { generateGroups } from '../engine/GroupsEngine.js';
import { generateTeamColor, FORMAT_LABELS } from '../utils/formatters.js';

import { Trophy, ChevronRight, ChevronLeft, Check, Users, Settings2, Flag } from 'lucide-react';

// ─── Constantes ──────────────────────────────────────────────
const FORMATS = [
  {
    id: 'elimination',
    icon: '🏆',
    title: 'Eliminación Directa',
    desc: 'Un partido decide todo. El perdedor queda eliminado. Solo válido para 4, 8, 16 o 32 equipos.',
    minTeams: 4,
    maxTeams: 32,
  },
  {
    id: 'roundrobin',
    icon: '🔄',
    title: 'Liga',
    desc: 'Todos los equipos se enfrentan entre sí. Acepta cualquier número de 3 a 32 equipos.',
    minTeams: 3,
    maxTeams: 32,
  },
  {
    id: 'groups',
    icon: '🌐',
    title: 'Grupos + Llaves',
    desc: 'Fase de grupos (todos vs todos dentro del grupo), luego eliminación directa. De 4 a 32 equipos.',
    minTeams: 4,
    maxTeams: 32,
  },
];

/** Potencias de 2 válidas para eliminación directa */
const ELIMINATION_VALID = new Set([4, 8, 16, 32]);

/** Calcula distribución de grupos dado n equipos */
function calcGroupDistribution(n) {
  let groupCount;
  if (n <= 8) groupCount = 2;
  else if (n <= 16) groupCount = 4;
  else groupCount = 8;

  const base = Math.floor(n / groupCount);
  const extras = n % groupCount; // primeros 'extras' grupos tienen un equipo más
  return Array.from({ length: groupCount }, (_, i) => base + (i < extras ? 1 : 0));
}

const STEPS = [
  { label: 'Formato', icon: Settings2 },
  { label: 'Info', icon: Flag },
  { label: 'Equipos', icon: Users },
  { label: 'Listo', icon: Check },
];

// ─── Wizard ───────────────────────────────────────────────────
export default function CreateTournament() {
  const navigate = useNavigate();
  const createTournament = useTournamentStore((s) => s.createTournament);

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});

  const [format, setFormat] = useState(null);
  const [teamCount, setTeamCount] = useState(8);
  const [info, setInfo] = useState({ name: '', startDate: '', description: '' });
  const [teams, setTeams] = useState([]);

  // ─── Navegación ───────────────────────────────────────────
  function validate() {
    const errs = {};
    if (step === 0 && !format) errs.format = 'Selecciona un formato';
    if (step === 0 && format) {
      const sf = FORMATS.find((f) => f.id === format);
      if (teamCount < sf.minTeams) errs.teamCount = `El mínimo para este formato es ${sf.minTeams} equipos.`;
      if (teamCount > 32) errs.teamCount = 'El máximo permitido es 32 equipos.';
      if (format === 'elimination' && !ELIMINATION_VALID.has(teamCount)) {
        errs.teamCount = 'La eliminación directa solo acepta 4, 8, 16 o 32 equipos.';
      }
    }
    if (step === 1) {
      if (!info.name.trim()) errs.name = 'El nombre es requerido';
    }
    if (step === 2) {
      teams.forEach((t, i) => {
        if (!t.name.trim()) errs[`team_${i}`] = 'Nombre requerido';
      });
      const names = teams.map((t) => t.name.trim().toLowerCase());
      const dupes = names.filter((n, i) => n && names.indexOf(n) !== i);
      if (dupes.length) errs.duplicate = `Nombres duplicados: ${[...new Set(dupes)].join(', ')}`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (!validate()) return;
    if (step === 1) initTeams();
    setStep((s) => s + 1);
  }

  function prev() {
    setErrors({});
    setStep((s) => s - 1);
  }

  // ─── Equips ───────────────────────────────────────────────
  function initTeams() {
    setTeams(
      Array.from({ length: teamCount }, (_, i) => ({
        id: crypto.randomUUID(),
        name: '',
        color: generateTeamColor(i),
      }))
    );
  }

  function updateTeam(i, field, value) {
    setTeams((prev) => prev.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)));
    if (errors[`team_${i}`]) {
      setErrors((e) => { const ne = { ...e }; delete ne[`team_${i}`]; return ne; });
    }
  }

  // ─── Crear torneo ─────────────────────────────────────────
  function handleCreate() {
    const teamIds = teams.map((t) => t.id);
    let matches = [];
    let rounds = [];
    let groups = [];

    if (format === 'elimination') {
      const result = generateBracket(teamIds);
      matches = result.matches;
      rounds = result.rounds;
    } else if (format === 'roundrobin') {
      matches = generateRoundRobin(teamIds);
    } else if (format === 'groups') {
      const result = generateGroups(teamIds);
      matches = result.matches;
      rounds = result.rounds;
      groups = result.groups;
    }

    const tournament = createTournament({
      name: info.name.trim(),
      description: info.description.trim(),
      startDate: info.startDate,
      format,
      teams,
      matches,
      rounds,
      groups,
      champion: null,
    });

    navigate(`/tournament/${tournament.id}`);
  }

  // ─── Render ───────────────────────────────────────────────
  const selectedFormat = FORMATS.find((f) => f.id === format);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Crear Campeonato</h1>
        <p className="page-subtitle">Sigue los pasos para configurar tu torneo de fútbol</p>
      </div>

      <div className="wizard-container">
        {/* Steps indicator */}
        <div className="wizard-steps">
          {STEPS.map((s, i) => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <div
                className={`wizard-step ${i === step ? 'wizard-step--active' : ''} ${i < step ? 'wizard-step--completed' : ''}`}
                style={{ flex: '0 0 auto' }}
              >
                <div className="wizard-step__circle">
                  {i < step ? <Check size={16} /> : i + 1}
                </div>
                <span className="wizard-step__label">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`wizard-step-line${i < step ? ' wizard-step-line--completed' : ''}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 0 — Formato */}
        {step === 0 && (
          <div className="animate-fadeIn">
            <div className="card mb-6">
              <h2 className="font-display mb-6" style={{ fontSize: '1.3rem' }}>
                ¿Qué formato de torneo deseas?
              </h2>
              <div className="format-grid">
                {FORMATS.map((f) => (
                  <div
                    key={f.id}
                    className={`format-card${format === f.id ? ' format-card--selected' : ''}`}
                    onClick={() => { setFormat(f.id); setTeamCount(f.id === 'elimination' ? 8 : f.minTeams + 1); }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setFormat(f.id)}
                  >
                    <div className="format-card__icon">{f.icon}</div>
                    <div className="format-card__title">{f.title}</div>
                    <div className="format-card__desc">{f.desc}</div>
                  </div>
                ))}
              </div>
              {errors.format && <p className="form-error mt-4">{errors.format}</p>}

              {format && (
                <div className="mt-6">
                  <div className="form-group">
                    <label className="form-label">Número de equipos</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <input
                        type="number"
                        className="form-input"
                        min={selectedFormat.minTeams}
                        max={32}
                        value={teamCount}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val)) setTeamCount(val);
                        }}
                        style={{ width: '110px', textAlign: 'center', fontSize: '1.1rem', fontWeight: 700 }}
                      />
                      <span className="text-secondary" style={{ fontSize: '0.9rem' }}>equipos (máx. 32)</span>
                    </div>

                    {/* Alertas de validación */}
                    {teamCount > 32 && (
                      <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.3)' }}>
                        <p style={{ color: '#f87171', fontSize: '0.875rem', margin: 0 }}>⚠️ El máximo permitido es 32 equipos.</p>
                      </div>
                    )}

                    {format === 'elimination' && teamCount <= 32 && teamCount >= 4 && !ELIMINATION_VALID.has(teamCount) && (
                      <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'rgba(251,191,36,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(251,191,36,0.3)' }}>
                        <p style={{ color: '#fbbf24', fontSize: '0.875rem', margin: 0 }}>
                          ⚠️ La eliminación directa requiere exactamente <strong>4, 8, 16 o 32</strong> equipos para generar un bracket justo.<br/>
                          Para {teamCount} equipos te recomendamos el formato <strong>Liga</strong> (todos contra todos).
                        </p>
                      </div>
                    )}

                    {/* Vista previa de grupos */}
                    {format === 'groups' && teamCount >= 4 && teamCount <= 32 && (() => {
                      const dist = calcGroupDistribution(teamCount);
                      return (
                        <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'rgba(0,200,83,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,200,83,0.2)' }}>
                          <p style={{ color: 'var(--color-primary)', fontSize: '0.875rem', margin: '0 0 var(--space-2) 0', fontWeight: 600 }}>📊 Distribución de grupos:</p>
                          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                            {dist.map((size, i) => (
                              <span key={i} style={{ background: 'rgba(0,200,83,0.15)', color: 'var(--color-primary)', borderRadius: 'var(--radius-sm)', padding: '2px 10px', fontSize: '0.82rem', fontWeight: 600 }}>
                                Grupo {String.fromCharCode(65 + i)}: {size} equipos
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Información para liga */}
                    {format === 'roundrobin' && teamCount >= 3 && teamCount <= 32 && (
                      <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'rgba(99,102,241,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        <p style={{ color: '#818cf8', fontSize: '0.875rem', margin: 0 }}>
                          ℹ️ Con {teamCount} equipos, cada equipo jugará <strong>{teamCount - 1} partidos</strong> (todos contra todos).
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 1 — Info */}
        {step === 1 && (
          <div className="animate-fadeIn">
            <div className="card mb-6">
              <h2 className="font-display mb-6" style={{ fontSize: '1.3rem' }}>
                Información del campeonato
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Nombre del campeonato *</label>
                  <input
                    id="name"
                    className="form-input"
                    placeholder="Ej: Copa Primavera 2026"
                    value={info.name}
                    onChange={(e) => setInfo({ ...info, name: e.target.value })}
                  />
                  {errors.name && <p className="form-error">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="startDate">Fecha de inicio</label>
                  <input
                    id="startDate"
                    type="date"
                    className="form-input"
                    value={info.startDate}
                    onChange={(e) => setInfo({ ...info, startDate: e.target.value })}
                    style={{ colorScheme: 'dark' }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="desc">Descripción (opcional)</label>
                  <textarea
                    id="desc"
                    className="form-input"
                    placeholder="Descripción del torneo, reglas, sede..."
                    rows={3}
                    value={info.description}
                    onChange={(e) => setInfo({ ...info, description: e.target.value })}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                {/* Resumen selección */}
                <div className="card card--elevated">
                  <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    <div>
                      <div className="form-label">Formato</div>
                      <div style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        {FORMAT_LABELS[format]}
                      </div>
                    </div>
                    <div>
                      <div className="form-label">Equipos</div>
                      <div style={{ fontWeight: 600 }}>{teamCount}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Equipos */}
        {step === 2 && (
          <div className="animate-fadeIn">
            <div className="card mb-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-display" style={{ fontSize: '1.3rem' }}>
                  Registrar {teamCount} equipos
                </h2>
                <span className="badge badge--info">{teams.filter((t) => t.name.trim()).length}/{teamCount} listos</span>
              </div>

              {errors.duplicate && (
                <div className="mb-4" style={{ padding: 'var(--space-3)', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <p className="form-error" style={{ margin: 0 }}>⚠️ {errors.duplicate}</p>
                </div>
              )}

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 'var(--space-3)',
                maxHeight: '55vh',
                overflowY: 'auto',
                paddingRight: 'var(--space-2)',
              }}>
                {teams.map((team, i) => (
                  <div
                    key={team.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3)',
                      background: 'var(--bg-elevated)',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${errors[`team_${i}`] ? 'rgba(239,68,68,0.4)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      minWidth: '20px',
                    }}>{i + 1}</span>

                    <input
                      type="color"
                      value={team.color}
                      onChange={(e) => updateTeam(i, 'color', e.target.value)}
                      style={{
                        width: 28, height: 28, borderRadius: '50%', border: 'none',
                        padding: 0, cursor: 'pointer', background: 'none',
                      }}
                      title="Color del equipo"
                    />

                    <input
                      className="form-input"
                      placeholder={`Equipo ${i + 1}`}
                      value={team.name}
                      onChange={(e) => updateTeam(i, 'name', e.target.value)}
                      style={{ flex: 1, padding: 'var(--space-2) var(--space-3)' }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Confirmación */}
        {step === 3 && (
          <div className="animate-fadeIn">
            <div className="card mb-6" style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
              <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>🏆</div>
              <h2 className="font-display mb-4" style={{ fontSize: '1.8rem', background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ¡Todo listo!
              </h2>
              <p className="text-secondary mb-6">Revisa los datos antes de crear el torneo</p>

              <div className="card card--elevated" style={{ textAlign: 'left', marginBottom: 'var(--space-5)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  {[
                    ['Nombre', info.name],
                    ['Formato', FORMAT_LABELS[format]],
                    ['Equipos', `${teamCount} equipos`],
                    ['Fecha', info.startDate || 'No especificada'],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div className="form-label">{label}</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center', marginBottom: 'var(--space-6)' }}>
                {teams.map((t) => (
                  <div key={t.id} className="badge badge--neutral" style={{ gap: 'var(--space-2)' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.color }} />
                    {t.name}
                  </div>
                ))}
              </div>

              <button className="btn btn--accent btn--lg" onClick={handleCreate}>
                <Trophy size={20} />
                ¡Crear Campeonato!
              </button>
            </div>
          </div>
        )}

        {/* Navegación */}
        <div className="flex justify-between" style={{ marginTop: 'var(--space-2)' }}>
          <button
            className="btn btn--secondary"
            onClick={step === 0 ? () => navigate('/') : prev}
          >
            <ChevronLeft size={18} />
            {step === 0 ? 'Cancelar' : 'Anterior'}
          </button>

          {step < 3 && (
            <button className="btn btn--primary" onClick={next}>
              Siguiente
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
