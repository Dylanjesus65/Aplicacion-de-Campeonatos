import { create } from 'zustand';
import { TournamentRepository } from '../repository/TournamentRepository.js';
import { advanceBracket } from '../engine/BracketEngine.js';

export const useTournamentStore = create((set, get) => ({
  tournaments: [],
  currentTournament: null,
  loading: false,

  // ─── LOAD ALL ─────────────────────────────────────────────
  loadAll() {
    const tournaments = TournamentRepository.getAll();
    set({ tournaments });
  },

  // ─── LOAD ONE ─────────────────────────────────────────────
  loadById(id) {
    const tournament = TournamentRepository.getById(id);
    set({ currentTournament: tournament });
    return tournament;
  },

  // ─── CREATE ───────────────────────────────────────────────
  createTournament(data) {
    const created = TournamentRepository.create(data);
    set((state) => ({ tournaments: [created, ...state.tournaments] }));
    return created;
  },

  // ─── DELETE ───────────────────────────────────────────────
  deleteTournament(id) {
    TournamentRepository.delete(id);
    set((state) => ({
      tournaments: state.tournaments.filter((t) => t.id !== id),
      currentTournament: state.currentTournament?.id === id ? null : state.currentTournament,
    }));
  },

  // ─── REGISTER RESULT ──────────────────────────────────────
  registerResult(tournamentId, matchId, result) {
    const tournament = TournamentRepository.getById(tournamentId);
    if (!tournament) return;

    const { homeScore, awayScore, homeCards, awayCards } = result;
    const hs = Number(homeScore);
    const as = Number(awayScore);
    const winnerId = hs > as ? result.homeTeamId : as > hs ? result.awayTeamId : null;

    const matchUpdate = {
      homeScore: hs,
      awayScore: as,
      homeCards: homeCards || { yellow: 0, red: 0 },
      awayCards: awayCards || { yellow: 0, red: 0 },
      winnerId,
      status: 'finished',
      playedAt: new Date().toISOString(),
    };

    // Actualizar el partido en el array
    let updatedMatches = tournament.matches.map((m) =>
      m.id === matchId ? { ...m, ...matchUpdate } : m
    );

    // Si es bracket, avanzar ganador
    const match = tournament.matches.find((m) => m.id === matchId);
    if (match && (match.type === 'bracket' || match.type === 'knockout') && winnerId) {
      updatedMatches = advanceBracket(updatedMatches, tournament.rounds || [], matchId);
    }

    const updated = TournamentRepository.update(tournamentId, { matches: updatedMatches });
    set({ currentTournament: updated });
    return updated;
  },

  // ─── FINISH TOURNAMENT ────────────────────────────────────
  finishTournament(id) {
    const updated = TournamentRepository.update(id, { status: 'finished' });
    set({ currentTournament: updated });
    get().loadAll();
  },

  clearCurrent() {
    set({ currentTournament: null });
  },
}));
