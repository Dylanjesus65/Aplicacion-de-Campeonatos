/**
 * GroupsEngine — Strategy Pattern
 * Fase de grupos: divide equipos en grupos, genera RR por grupo,
 * luego genera bracket de eliminación con los clasificados.
 */
import { generateRoundRobin } from './RoundRobinEngine.js';
import { generateBracket } from './BracketEngine.js';

/**
 * @param {string[]} teamIds
 * @param {number} groupCount - número de grupos (default: auto)
 * @param {number} advancePerGroup - equipos que clasifican por grupo (default: 2)
 */
export function generateGroups(teamIds, groupCount = null, advancePerGroup = 2) {
  const n = teamIds.length;

  // Auto-detectar número de grupos
  if (!groupCount) {
    if (n <= 8) groupCount = 2;
    else if (n <= 16) groupCount = 4;
    else groupCount = 8;
  }

  // Dividir equipos en grupos (shuffle primero)
  const shuffled = shuffleArr([...teamIds]);
  const groups = [];
  const base = Math.floor(n / groupCount);
  const extras = n % groupCount; // primeros 'extras' grupos reciben un equipo adicional

  let cursor = 0;
  for (let g = 0; g < groupCount; g++) {
    const size = base + (g < extras ? 1 : 0);
    groups.push({
      id: `group-${g}`,
      name: `Grupo ${String.fromCharCode(65 + g)}`, // A, B, C...
      teamIds: shuffled.slice(cursor, cursor + size),
    });
    cursor += size;
  }


  // Generar partidos RR por grupo
  const matches = [];
  groups.forEach((group) => {
    const groupMatches = generateRoundRobin(group.teamIds).map((m) => ({
      ...m,
      groupId: group.id,
      type: 'group',
    }));
    matches.push(...groupMatches);
  });

  // Generar llaves de eliminación (vacías por ahora, se llenan al terminar grupos)
  const totalAdvancing = groupCount * advancePerGroup;
  // Asegurar potencia de 2
  const bracketSize = Math.pow(2, Math.ceil(Math.log2(totalAdvancing)));
  const placeholders = Array.from({ length: bracketSize }, (_, i) => `TBD-${i}`);
  const { rounds, matches: bracketMatches } = generateBracket(placeholders);

  const knockoutMatches = bracketMatches.map((m) => ({
    ...m,
    homeTeamId: null,
    awayTeamId: null,
    type: 'knockout',
  }));

  return {
    groups,
    matches: [...matches, ...knockoutMatches],
    rounds,
    advancePerGroup,
    groupPhaseComplete: false,
  };
}

function shuffleArr(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
