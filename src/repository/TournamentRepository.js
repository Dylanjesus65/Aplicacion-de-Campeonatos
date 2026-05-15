/**
 * TournamentRepository
 * Abstracción del localStorage — Repository Pattern.
 * Si en el futuro se migra a una API REST, solo cambia este archivo.
 */

const STORAGE_KEY = 'championship_manager_v1';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { tournaments: [] };
  } catch {
    return { tournaments: [] };
  }
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const TournamentRepository = {
  getAll() {
    return load().tournaments;
  },

  getById(id) {
    return load().tournaments.find((t) => t.id === id) || null;
  },

  create(tournament) {
    const data = load();
    const newTournament = {
      ...tournament,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: 'active', // active | finished
    };
    data.tournaments.unshift(newTournament);
    save(data);
    return newTournament;
  },

  update(id, updates) {
    const data = load();
    const idx = data.tournaments.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    data.tournaments[idx] = { ...data.tournaments[idx], ...updates };
    save(data);
    return data.tournaments[idx];
  },

  updateMatch(tournamentId, matchId, matchUpdates) {
    const data = load();
    const tIdx = data.tournaments.findIndex((t) => t.id === tournamentId);
    if (tIdx === -1) return null;

    const tournament = data.tournaments[tIdx];
    const matches = tournament.matches || [];
    const mIdx = matches.findIndex((m) => m.id === matchId);
    if (mIdx === -1) return null;

    matches[mIdx] = { ...matches[mIdx], ...matchUpdates };
    data.tournaments[tIdx].matches = matches;
    save(data);
    return data.tournaments[tIdx];
  },

  delete(id) {
    const data = load();
    data.tournaments = data.tournaments.filter((t) => t.id !== id);
    save(data);
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};
