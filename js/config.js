/* Configuración general de la web. Es el primer archivo que querrás editar. */
PermanGames.configurar({
  titulo: "PermanGames",

  // El primero es el principal. Cada id necesita idiomas/<id>.js
  // y datos/dificultades.<id>.js (el principal usa datos/dificultades.js).
  idiomas: [
    { id: "en", nombre: "English" },
    { id: "es", nombre: "Español" }
  ],

  // Aparece en el subtítulo de la portada: "Puzles de lógica creados por …"
  creador: "PermanArcade",

  // Tipos de puzle, en el orden de la portada.
  // Cada id necesita js/puzles/<id>.js y css/puzles/<id>.css
  tipos: ["sudoku", "laberinto", "nonograma", "bridges", "connect"],

  // De menor a mayor dificultad.
  dificultades: [
    { id: "facil", nombre: { es: "Fácil", en: "Easy" } },
    { id: "medio", nombre: { es: "Medio", en: "Medium" } },
    { id: "dificil", nombre: { es: "Difícil", en: "Hard" } },
    { id: "experto", nombre: { es: "Experto", en: "Expert" } },
    { id: "maestro", nombre: { es: "Maestro", en: "Master" } }
  ]
});
