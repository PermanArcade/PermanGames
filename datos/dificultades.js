/* English version of datos/dificultades.js. Keep both files in step. */
PermanGames.definirDificultades({
  sudoku: {
    facil: {
      resumen: "There is always a number you can place by looking at a row, a column or a box.",
      medidas: { "Starting clues": "35 to 50", "Techniques": "Single candidate", "Notes": "Not needed", "Typical time": "5 to 10 min" }
    },
    medio: {
      resumen: "You need to combine rows, columns and boxes to rule out candidates.",
      medidas: { "Starting clues": "30 to 34", "Techniques": "Pairs and locked candidates", "Notes": "Useful", "Typical time": "10 to 20 min" }
    },
    dificil: {
      resumen: "Simple eliminations aren't enough: you have to look for patterns among the candidates.",
      medidas: { "Starting clues": "27 to 29", "Techniques": "Triples, hidden pairs and X-Wing", "Notes": "Necessary", "Typical time": "20 to 35 min" }
    },
    experto: {
      resumen: "Progress comes from patterns that span the whole board.",
      medidas: { "Starting clues": "24 to 26", "Techniques": "Swordfish, XY-Wing and colouring", "Notes": "Essential", "Typical time": "35 to 60 min" }
    },
    maestro: {
      resumen: "Very few clues, and long chains of deductions to place each number.",
      medidas: { "Starting clues": "17 to 23", "Techniques": "Inference chains", "Notes": "Essential", "Typical time": "Over 1 h" }
    }
  },

  laberinto: {
    facil: {
      resumen: "You can take it in at a glance, and false paths are quickly ruled out.",
      medidas: { "Size": "10×10 to 15×15", "Dead ends": "Up to 25", "Typical time": "1 to 3 min" }
    },
    medio: {
      resumen: "False paths get longer and start to look right.",
      medidas: { "Size": "16×16 to 22×22", "Dead ends": "25 to 50", "Typical time": "3 to 6 min" }
    },
    dificil: {
      resumen: "There are several long, believable routes, and the right one takes detours.",
      medidas: { "Size": "23×23 to 30×30", "Dead ends": "50 to 100", "Typical time": "6 to 12 min" }
    },
    experto: {
      resumen: "False paths cross half the board before they close off.",
      medidas: { "Size": "31×31 to 40×40", "Dead ends": "100 to 170", "Typical time": "12 to 20 min" }
    },
    maestro: {
      resumen: "A huge board that never stops branching. It helps to work back from the exit too.",
      medidas: { "Size": "41×41 to 50×50", "Dead ends": "Over 170", "Typical time": "Over 20 min" }
    }
  },

  nonograma: {
    facil: {
      resumen: "Large groups: many rows almost complete themselves.",
      medidas: { "Size": "5×5 to 10×10", "Groups per line": "1 or 2", "Techniques": "Overlapping", "Typical time": "2 to 8 min" }
    },
    medio: {
      resumen: "You need to alternate between rows and columns and mark the empty cells.",
      medidas: { "Size": "Up to 15×15", "Groups per line": "Up to 4", "Techniques": "Edges and marking empties", "Typical time": "10 to 20 min" }
    },
    dificil: {
      resumen: "More small groups and fewer clear places to start.",
      medidas: { "Size": "Up to 20×20", "Groups per line": "Up to 6", "Techniques": "Splitting and joining groups", "Typical time": "20 to 45 min" }
    },
    experto: {
      resumen: "Each line gives away little, and you have to come back to it many times.",
      medidas: { "Size": "Up to 25×25", "Groups per line": "Up to 8", "Techniques": "Cross-line deduction", "Typical time": "45 to 90 min" }
    },
    maestro: {
      resumen: "Very detailed pictures where you sometimes have to assume and look for the contradiction.",
      medidas: { "Size": "Up to 30×30", "Groups per line": "Over 8", "Techniques": "Contradiction", "Typical time": "Over 90 min" }
    }
  },

  bridges: {
    facil: {
      resumen: "Many islands can only be connected one way, and the rest follows from them.",
      medidas: { "Size": "7×7", "Islands": "8 to 15", "Techniques": "Full islands and corners", "Typical time": "2 to 5 min" }
    },
    medio: {
      resumen: "You have to work out which bridges are certain even when the island isn't complete.",
      medidas: { "Size": "9×9 to 10×10", "Islands": "16 to 25", "Techniques": "Guaranteed minimum bridges", "Typical time": "5 to 12 min" }
    },
    dificil: {
      resumen: "Bridges already in place block others, so you have to think about crossings.",
      medidas: { "Size": "11×11 to 13×13", "Islands": "26 to 40", "Techniques": "Blocking by crossing", "Typical time": "12 to 25 min" }
    },
    experto: {
      resumen: "The key is never to leave a group of islands cut off from the rest.",
      medidas: { "Size": "14×14 to 17×17", "Islands": "41 to 65", "Techniques": "Avoiding isolated groups", "Typical time": "25 to 45 min" }
    },
    maestro: {
      resumen: "Very large maps with few local certainties and deductions several steps deep.",
      medidas: { "Size": "18×18 to 25×25", "Islands": "Over 65", "Techniques": "Connectivity and contradiction", "Typical time": "Over 45 min" }
    }
  },

  connect: {
    facil: {
      resumen: "The numbers are close together and guide the line almost all the way.",
      medidas: { "Size": "5×5 to 6×6", "Numbers": "6 to 10", "Walls": "0 to 6", "Typical time": "1 to 3 min" }
    },
    medio: {
      resumen: "You have to avoid leaving stray cells behind on the way to the next number.",
      medidas: { "Size": "7×7", "Numbers": "8 to 12", "Walls": "4 to 12", "Typical time": "3 to 6 min" }
    },
    dificil: {
      resumen: "The stretches between numbers are long and can be filled in many ways.",
      medidas: { "Size": "8×8", "Numbers": "8 to 12", "Walls": "8 to 16", "Typical time": "6 to 12 min" }
    },
    experto: {
      resumen: "A wrong turn at the start doesn't show until the end.",
      medidas: { "Size": "9×9", "Numbers": "10 to 14", "Walls": "10 to 20", "Typical time": "12 to 20 min" }
    },
    maestro: {
      resumen: "Few numbers for so much board: you have to deduce the line from edges, corners and walls.",
      medidas: { "Size": "10×10 or more", "Numbers": "10 to 18", "Walls": "Over 15", "Typical time": "Over 20 min" }
    }
  }
}, "en");
