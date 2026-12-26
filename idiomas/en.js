/* English texts. Difficulty descriptions are in datos/dificultades.en.js */
PermanGames.definirTextos("en", {
  interfaz: {
    descripcionWeb: "Interactive logic puzzles to solve right in your browser: sudoku, mazes, nonograms, bridges and connect.",
    creadoPor: "Logic puzzles created by ",
    rutaNavegacion: "Breadcrumb",
    idioma: "Language",

    tomo: (n) => `Volume ${n}`,
    nivelTomo: (nivel, n) => `${nivel}, volume ${n}`,
    puzle: (n) => `Puzzle ${n}`,
    puzleResuelto: (n) => `Puzzle ${n}, solved`,
    tipoNivel: (tipo, nivel) => `${nivel} ${tipo}`,
    elige: (tipo, nivel) => `${tipo}, ${nivel.toLowerCase()} level. Choose a puzzle.`,
    resueltos: (hechos, total) => `${hechos} of ${total} solved`,
    proximamente: "Coming soon",
    infoNivel: (nivel) => `What to expect at ${nivel.toLowerCase()} level`,
    entendido: "Got it",

    noExiste: "This page doesn't exist",
    noExisteTexto: "The link may be incomplete, or the puzzle may have moved.",
    noCarga: "This volume couldn't be loaded",
    noCargaTexto: "Check your connection and try again.",
    verTodos: "See all puzzles",

    tiempo: "Time",
    deshacer: "Undo",
    rehacer: "Redo",
    comprobar: "Check",
    reiniciar: "Restart",
    comoSeJuega: "How to play",
    errores: (n) => (n === 0 ? "Looking good: no mistakes."
      : n === 1 ? "There is 1 mistake, marked in red." : `There are ${n} mistakes, marked in red.`),
    resuelto: (tiempo) => `Solved in ${tiempo}!`,
    era: (titulo) => `It was ${titulo}.`,
    siguiente: "Next puzzle",
    volver: "Back to the volume"
  },

  tipos: {
    sudoku: {
      nombre: "Sudoku",
      descripcion: "Fill the grid without repeating a number.",
      reglas: [
        "Fill in the cells with numbers from 1 to 9.",
        "No number repeats in the same row, column or 3×3 box.",
        "Choose a cell and press a number. On the keyboard: arrows, 1 to 9, Delete to clear and N for notes."
      ],
      textos: {
        notas: "Notes",
        borrar: "Clear",
        casilla: (f, c, v) => `Row ${f}, column ${c}: ${v || "empty"}`
      }
    },
    laberinto: {
      nombre: "Maze",
      descripcion: "Trace the path from the entrance to the exit.",
      reglas: [
        "Take the path from the green dot to the flag.",
        "Drag along the corridors or tap a cell in a straight line. You can also use the arrows.",
        "To go back, retrace your steps or tap any point on the path."
      ],
      textos: {
        tablero: (f, c) => `Maze, ${f} by ${c} cells`,
        arriba: "Up", abajo: "Down", izquierda: "Left", derecha: "Right"
      }
    },
    nonograma: {
      nombre: "Nonogram",
      descripcion: "Fill in cells by following the numbers and reveal the picture.",
      reglas: [
        "Each number tells you how many cells in a row to fill in that row or column, in order.",
        "There is at least one empty cell between two groups.",
        "Drag to fill several. Use “Mark ×”, or the right mouse button, to flag the empty ones.",
        "On the keyboard: arrows, space to fill and X to mark."
      ],
      textos: {
        tablero: (f, c) => `Nonogram, ${f} by ${c}`,
        pintar: "Fill",
        marcar: "Mark ×",
        casilla: (f, c, v) => `Row ${f}, column ${c}: ${["untouched", "filled", "marked as empty"][v]}`
      }
    },
    bridges: {
      nombre: "Bridges",
      descripcion: "Link every island with bridges that never cross.",
      reglas: [
        "The number on each island tells you how many bridges leave it.",
        "Bridges are straight and never cross, and two islands can share one or two.",
        "All the islands must end up connected to each other.",
        "Drag from one island to another, or tap the gap between them. Repeat for a double bridge, and once more to remove it.",
        "On the keyboard: arrows to move and Shift + arrow to build."
      ],
      textos: {
        tablero: (n) => `Bridges with ${n} islands`,
        aisladas: "The numbers add up, but some islands are cut off from the rest.",
        cruce: "That would cross another bridge."
      }
    },
    connect: {
      nombre: "Connect",
      descripcion: "Join the numbers in order with a single line that fills the board.",
      reglas: [
        "Start at 1 and go through every number in order, up to the last.",
        "The line must visit every cell exactly once.",
        "Thick walls can't be crossed.",
        "Drag to draw or tap a cell in a straight line. You can also use the arrows.",
        "To go back, retrace your steps or tap any point on the line."
      ],
      textos: {
        tablero: (f, c, n) => `Connect, ${f} by ${c} cells, with numbers from 1 to ${n}`,
        faltan: (n) => `You've reached the end, but ${n === 1 ? "1 cell is" : `${n} cells are`} still unvisited.`,
        antes: (x, n) => `You have to go through ${n} before ${x}.`
      }
    }
  }
});
