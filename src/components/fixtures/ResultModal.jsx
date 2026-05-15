import { useState } from 'react';
import { useTournamentStore } from '../../store/tournamentStore.js';
import Modal from '../ui/Modal.jsx';
import { Check, X, Minus } from 'lucide-react';

/**
 * Modal para registrar el resultado de un partido
 */
export default function ResultModal({ match, tournament, onClose }) {
  const registerResult = useTournamentStore((s) => s.registerResult);

  const homeTeam = tournament.teams.find((t) => t.id === match.homeTeamId);
  const awayTeam = tournament.teams.find((t) => t.id === match.awayTeamId);

  const [homeScore, setHomeScore] = useState(match.homeScore ?? '');
  const [awayScore, setAwayScore] = useState(match.awayScore ?? '');
  const [homeCards, setHomeCards] = useState(match.homeCards || { yellow: 0, red: 0 });
  const [awayCards, setAwayCards] = useState(match.awayCards || { yellow: 0, red: 0 });
  const [error, setError] = useState('');

  function handleSave() {
    if (homeScore === '' || awayScore === '') {
      setError('Ingresa el marcador de ambos equipos');
      return;
    }
    const hs = parseInt(homeScore);
    const as = parseInt(awayScore);
    if (isNaN(hs) || isNaN(as) || hs < 0 || as < 0) {
      setError('Los goles deben ser números positivos');
      return;
    }

    registerResult(tournament.id, match.id, {
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      homeScore: hs,
      awayScore: as,
      homeCards,
      awayCards,
    });
    onClose();
  }

  function CardCounter({ label, color, value, onChange }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <div style={{
          width: 16, height: 22, borderRadius: 3,
          background: color, flexShrink: 0,
          boxShadow: `0 0 8px ${color}66`,
        }} />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: 40 }}>{label}</span>
        <button className="btn btn--ghost btn--sm btn--icon" onClick={() => onChange(Math.max(0, value - 1))}>
          <Minus size={14} />
        </button>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
          {value}
        </span>
        <button className="btn btn--ghost btn--sm btn--icon" onClick={() => onChange(value + 1)}>
          <span style={{ fontSize: '1rem', lineHeight: 1 }}>+</span>
        </button>
      </div>
    );
  }

  return (
    <Modal title="Registrar Resultado" onClose={onClose}>
      {/* Scoreboard */}
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)',
        marginBottom: 'var(--space-5)',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gap: 'var(--space-4)',
          alignItems: 'center',
          textAlign: 'center',
        }}>
          {/* Home */}
          <div>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: homeTeam?.color, margin: '0 auto var(--space-2)' }} />
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', marginBottom: 'var(--space-3)' }}>
              {homeTeam?.name || 'Local'}
            </div>
            <input
              type="number"
              min={0}
              max={99}
              value={homeScore}
              onChange={(e) => { setHomeScore(e.target.value); setError(''); }}
              className="form-input"
              style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, padding: 'var(--space-3)' }}
              placeholder="0"
              id="home-score"
            />
          </div>

          {/* VS */}
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            VS
          </div>

          {/* Away */}
          <div>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: awayTeam?.color, margin: '0 auto var(--space-2)' }} />
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', marginBottom: 'var(--space-3)' }}>
              {awayTeam?.name || 'Visitante'}
            </div>
            <input
              type="number"
              min={0}
              max={99}
              value={awayScore}
              onChange={(e) => { setAwayScore(e.target.value); setError(''); }}
              className="form-input"
              style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, padding: 'var(--space-3)' }}
              placeholder="0"
              id="away-score"
            />
          </div>
        </div>

        {error && <p className="form-error mt-4" style={{ textAlign: 'center' }}>{error}</p>}
      </div>

      {/* Tarjetas */}
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <div className="form-label" style={{ marginBottom: 'var(--space-3)' }}>Tarjetas</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {homeTeam?.name || 'Local'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <CardCounter
                label="Amarilla"
                color="#FACC15"
                value={homeCards.yellow}
                onChange={(v) => setHomeCards({ ...homeCards, yellow: v })}
              />
              <CardCounter
                label="Roja"
                color="#DC2626"
                value={homeCards.red}
                onChange={(v) => setHomeCards({ ...homeCards, red: v })}
              />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
              {awayTeam?.name || 'Visitante'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <CardCounter
                label="Amarilla"
                color="#FACC15"
                value={awayCards.yellow}
                onChange={(v) => setAwayCards({ ...awayCards, yellow: v })}
              />
              <CardCounter
                label="Roja"
                color="#DC2626"
                value={awayCards.red}
                onChange={(v) => setAwayCards({ ...awayCards, red: v })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button className="btn btn--secondary" style={{ flex: 1 }} onClick={onClose}>
          <X size={16} /> Cancelar
        </button>
        <button className="btn btn--primary" style={{ flex: 1 }} onClick={handleSave}>
          <Check size={16} /> Guardar resultado
        </button>
      </div>
    </Modal>
  );
}
