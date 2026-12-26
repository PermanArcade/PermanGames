/*
  Índice de tomos publicados.

  Cada lista tiene un número por tomo: cuántos puzles contiene.
    facil: [1]        → un tomo con 1 puzle       (datos/<tipo>/facil-1.js)
    facil: [20, 12]   → tomo 1 con 20, tomo 2 con 12 (… facil-1.js y facil-2.js)
    facil: []         → "Próximamente"
*/
PermanGames.definirCatalogo({
  sudoku:    { facil: [4], medio: [], dificil: [], experto: [], maestro: [] },
  laberinto: { facil: [1], medio: [], dificil: [], experto: [], maestro: [] },
  nonograma: { facil: [4], medio: [2], dificil: [], experto: [], maestro: [] },
  bridges:   { facil: [1], medio: [], dificil: [], experto: [], maestro: [] },
  connect:   { facil: [21], medio: [], dificil: [], experto: [], maestro: [] }
});
