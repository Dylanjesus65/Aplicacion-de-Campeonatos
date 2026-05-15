/**
 * BracketEngine — Strategy Pattern
 * Genera brackets de eliminación directa para 4, 8, 16 o 32 equipos.
 * Actualiza el bracket cuando se registra un resultado.
 */

/**
 * Mezcla aleatoriamente un array (Fisher-Yates)
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Nombres de las rondas según número total de rondas
 */
function getRoundName(roundIndex, totalRounds) {
  const distFromFinal = totalRounds - 1 - roundIndex;
  if (distFromFinal === 0) return 'Final';
  if (distFromFinal === 1) return 'Semifinal';
  if (distFromFinal === 2) return 'Cuartos de Final';
  if (distFromFinal === 3) return 'Octavos de Final';
  return `Ronda ${roundIndex + 1}`;
}

/**
 * Genera la estructura completa del bracket.
 * @param {string[]} teamIds - IDs de equipos (debe ser potencia de 2)
 * @returns {{ rounds: Round[], matches: Match[] }}
 */
export function generateBracket(teamIds) {
  const shuffled = shuffle(teamIds);
  const totalTeams = shuffled.length;
  const totalRounds = Math.log2(totalTeams);

  const matches = [];
  const rounds = [];

  // Ronda 1: emparejar equipos
  const firstRoundMatches = [];
  for (let i = 0; i < totalTeams; i += 2) {
    const match = createMatch({
      round: 0,
      homeTeamId: shuffled[i],
      awayTeamId: shuffled[i + 1],
      position: i / 2,
    });
    firstRoundMatches.push(match);
    matches.push(match);
  }

  rounds.push({
    index: 0,
    name: getRoundName(0, totalRounds),
    matchIds: firstRoundMatches.map((m) => m.id),
  });

  // Rondas siguientes (slots vacíos)
  let prevMatchCount = firstRoundMatches.length;
  for (let r = 1; r < totalRounds; r++) {
    const roundMatchCount = prevMatchCount / 2;
    const roundMatches = [];
    for (let i = 0; i < roundMatchCount; i++) {
      const match = createMatch({ round: r, position: i });
      roundMatches.push(match);
      matches.push(match);
    }
    rounds.push({
      index: r,
      name: getRoundName(r, totalRounds),
      matchIds: roundMatches.map((m) => m.id),
    });
    prevMatchCount = roundMatchCount;
  }

  return { rounds, matches };
}

function createMatch({ round, homeTeamId = null, awayTeamId = null, position }) {
  return {
    id: crypto.randomUUID(),
    type: 'bracket',
    round,
    position,
    homeTeamId,
    awayTeamId,
    homeScore: null,
    awayScore: null,
    homeCards: { yellow: 0, red: 0 },
    awayCards: { yellow: 0, red: 0 },
    homeGoals: 0,
    awayGoals: 0,
    winnerId: null,
    status: 'pending', // pending | finished
    playedAt: null,
  };
}

/**
 * Calcula el ganador de un partido y avanza al siguiente slot del bracket.
 * @param {Match[]} matches - Todos los partidos del torneo
 * @param {Round[]} rounds - Rondas del bracket
 * @param {string} matchId - Partido actualizado
 * @returns {Match[]} - Nueva lista de partidos actualizada
 */
export function advanceBracket(matches, rounds, matchId) {
  const updated = matches.map((m) => ({ ...m }));
  const match = updated.find((m) => m.id === matchId);
  if (!match || match.status !== 'finished') return updated;

  const currentRound = match.round;
  const nextRound = currentRound + 1;
  const nextRoundDef = rounds.find((r) => r.index === nextRound);
  if (!nextRoundDef) return updated; // Es la final

  // La posición en la siguiente ronda
  const nextPosition = Math.floor(match.position / 2);
  const nextMatch = updated.find(
    (m) => m.round === nextRound && m.position === nextPosition
  );
  if (!nextMatch) return updated;

  // El ganador va al slot home o away según paridad
  if (match.position % 2 === 0) {
    nextMatch.homeTeamId = match.winnerId;
  } else {
    nextMatch.awayTeamId = match.winnerId;
  }

  return updated;
}
