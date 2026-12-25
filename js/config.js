/* Configuración general de la web. Es el primer archivo que querrás editar. */
PermanGames.configurar({
  titulo: "PermanGames",

  // Aparece en el subtítulo de la portada: "Puzles de lógica creados por …"
  creador: "PermanArcade",

  // Tipos de puzle, en el orden de la portada.
  // Cada id necesita js/puzles/<id>.js y css/puzles/<id>.css
  tipos: ["sudoku", "laberinto", "nonograma", "bridges", "connect"],

  // De menor a mayor dificultad.
  dificultades: [
    { id: "facil", nombre: "Fácil" },
    { id: "medio", nombre: "Medio" },
    { id: "dificil", nombre: "Difícil" },
    { id: "experto", nombre: "Experto" },
    { id: "maestro", nombre: "Maestro" }
  ]
});
