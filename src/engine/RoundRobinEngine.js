/**
 * RoundRobinEngine — Strategy Pattern
 * Genera el calendario completo todos-contra-todos (liga).
 * Algoritmo de rotación circular (Round Robin Tournament).
 */

/**
 * @param {string[]} teamIds
 * @returns {Match[]}
 */
export function generateRoundRobin(teamIds) {
  const teams = [...teamIds];
  // Si número impar, añadimos BYE
  if (teams.length % 2 !== 0) teams.push('BYE');

  const n = teams.length;
  const totalRounds = n - 1;
  const matchesPerRound = n / 2;
  const matches = [];

  for (let round = 0; round < totalRounds; round++) {
    for (let i = 0; i < matchesPerRound; i++) {
      const home = teams[i];
      const away = teams[n - 1 - i];

      // Skip BYE matches
      if (home === 'BYE' || away === 'BYE') continue;

      matches.push(createRRMatch({ round, home, away, position: i }));
    }

    // Rotar: fijo el equipo en posición 0, rotar el resto
    const last = teams.pop();
    teams.splice(1, 0, last);
  }

  return matches;
}

function createRRMatch({ round, home, away, position }) {
  return {
    id: crypto.randomUUID(),
    type: 'roundrobin',
    round,
    position,
    homeTeamId: home,
    awayTeamId: away,
    homeScore: null,
    awayScore: null,
    homeCards: { yellow: 0, red: 0 },
    awayCards: { yellow: 0, red: 0 },
    homeGoals: 0,
    awayGoals: 0,
    winnerId: null,
    status: 'pending',
    playedAt: null,
  };
}
