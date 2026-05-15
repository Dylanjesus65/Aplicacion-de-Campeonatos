/**
 * StandingsCalculator
 * Calcula la tabla de posiciones desde los partidos finalizados.
 * Soporta liga (roundrobin) y fase de grupos.
 */

const POINTS = { win: 3, draw: 1, loss: 0 };

/**
 * @param {string[]} teamIds
 * @param {Match[]} matches - partidos finalizados relevantes
 * @returns {Standing[]}
 */
export function calculateStandings(teamIds, matches) {
  // Inicializar estadísticas
  const stats = {};
  teamIds.forEach((id) => {
    stats[id] = {
      teamId: id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDiff: 0,
      points: 0,
      yellowCards: 0,
      redCards: 0,
    };
  });

  // Procesar partidos terminados
  matches
    .filter((m) => m.status === 'finished' && m.homeScore !== null)
    .forEach((match) => {
      const home = stats[match.homeTeamId];
      const away = stats[match.awayTeamId];
      if (!home || !away) return;

      const hs = Number(match.homeScore);
      const as = Number(match.awayScore);

      home.played++;
      away.played++;
      home.goalsFor += hs;
      home.goalsAgainst += as;
      away.goalsFor += as;
      away.goalsAgainst += hs;

      // Tarjetas
      home.yellowCards += match.homeCards?.yellow || 0;
      home.redCards += match.homeCards?.red || 0;
      away.yellowCards += match.awayCards?.yellow || 0;
      away.redCards += match.awayCards?.red || 0;

      if (hs > as) {
        home.won++;
        home.points += POINTS.win;
        away.lost++;
        away.points += POINTS.loss;
      } else if (as > hs) {
        away.won++;
        away.points += POINTS.win;
        home.lost++;
        home.points += POINTS.loss;
      } else {
        home.drawn++;
        away.drawn++;
        home.points += POINTS.draw;
        away.points += POINTS.draw;
      }

      home.goalDiff = home.goalsFor - home.goalsAgainst;
      away.goalDiff = away.goalsFor - away.goalsAgainst;
    });

  // Ordenar: puntos → diferencia de goles → goles a favor → nombre
  return Object.values(stats).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.teamId.localeCompare(b.teamId);
  });
}

/**
 * Calcula standings por grupo
 * @param {Group[]} groups
 * @param {Match[]} matches
 * @returns {Record<groupId, Standing[]>}
 */
export function calculateGroupStandings(groups, matches) {
  const result = {};
  groups.forEach((group) => {
    const groupMatches = matches.filter((m) => m.groupId === group.id);
    result[group.id] = calculateStandings(group.teamIds, groupMatches);
  });
  return result;
}

/**
 * Calcula estadísticas globales del torneo
 */
export function calculateTournamentStats(teams, matches) {
  const finished = matches.filter((m) => m.status === 'finished');

  // Goles por equipo
  const goalsByTeam = {};
  const cardsByTeam = {};
  teams.forEach((t) => {
    goalsByTeam[t.id] = 0;
    cardsByTeam[t.id] = { yellow: 0, red: 0 };
  });

  finished.forEach((m) => {
    goalsByTeam[m.homeTeamId] = (goalsByTeam[m.homeTeamId] || 0) + (m.homeScore || 0);
    goalsByTeam[m.awayTeamId] = (goalsByTeam[m.awayTeamId] || 0) + (m.awayScore || 0);
    if (cardsByTeam[m.homeTeamId]) {
      cardsByTeam[m.homeTeamId].yellow += m.homeCards?.yellow || 0;
      cardsByTeam[m.homeTeamId].red += m.homeCards?.red || 0;
    }
    if (cardsByTeam[m.awayTeamId]) {
      cardsByTeam[m.awayTeamId].yellow += m.awayCards?.yellow || 0;
      cardsByTeam[m.awayTeamId].red += m.awayCards?.red || 0;
    }
  });

  const topScorer = teams.reduce((best, t) =>
    (goalsByTeam[t.id] || 0) > (goalsByTeam[best?.id] || 0) ? t : best, teams[0]);

  const mostCards = teams.reduce((worst, t) => {
    const total = (cardsByTeam[t.id]?.yellow || 0) + (cardsByTeam[t.id]?.red || 0) * 2;
    const worstTotal = (cardsByTeam[worst?.id]?.yellow || 0) + (cardsByTeam[worst?.id]?.red || 0) * 2;
    return total > worstTotal ? t : worst;
  }, teams[0]);

  const highestMatch = finished.reduce((best, m) => {
    const total = (m.homeScore || 0) + (m.awayScore || 0);
    const bestTotal = (best?.homeScore || 0) + (best?.awayScore || 0);
    return total > bestTotal ? m : best;
  }, null);

  return {
    totalMatches: matches.length,
    finishedMatches: finished.length,
    totalGoals: Object.values(goalsByTeam).reduce((s, g) => s + g, 0),
    goalsByTeam,
    cardsByTeam,
    topScorer,
    mostCards,
    highestMatch,
    avgGoalsPerMatch: finished.length
      ? (Object.values(goalsByTeam).reduce((s, g) => s + g, 0) / finished.length).toFixed(1)
      : '0.0',
  };
}
