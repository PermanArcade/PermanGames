/*
  Qué caracteriza a cada dificultad en cada tipo de puzle. Se ve en el botón «i».

  resumen: una o dos frases.
  medidas: tantas parejas "nombre": "valor" como quieras; se muestran en este orden.
*/
PermanGames.definirDificultades({
  sudoku: {
    facil: {
      resumen: "Siempre hay un número que se puede colocar mirando una fila, una columna o una caja.",
      medidas: { "Pistas iniciales": "35 a 50", "Técnicas": "Candidato único", "Notas": "No hacen falta", "Tiempo orientativo": "5 a 10 min" }
    },
    medio: {
      resumen: "Hay que cruzar filas, columnas y cajas para descartar candidatos.",
      medidas: { "Pistas iniciales": "30 a 34", "Técnicas": "Pares y candidatos bloqueados", "Notas": "Útiles", "Tiempo orientativo": "10 a 20 min" }
    },
    dificil: {
      resumen: "Con los descartes sencillos no basta: toca buscar patrones entre los candidatos.",
      medidas: { "Pistas iniciales": "27 a 29", "Técnicas": "Tríos, pares ocultos y X-Wing", "Notas": "Necesarias", "Tiempo orientativo": "20 a 35 min" }
    },
    experto: {
      resumen: "Los avances llegan de patrones que abarcan todo el tablero.",
      medidas: { "Pistas iniciales": "24 a 26", "Técnicas": "Swordfish, XY-Wing y coloreado", "Notas": "Imprescindibles", "Tiempo orientativo": "35 a 60 min" }
    },
    maestro: {
      resumen: "Muy pocas pistas y largas cadenas de deducciones para colocar cada número.",
      medidas: { "Pistas iniciales": "17 a 23", "Técnicas": "Cadenas de inferencia", "Notas": "Imprescindibles", "Tiempo orientativo": "Más de 1 h" }
    }
  },

  laberinto: {
    facil: {
      resumen: "Se abarca de un vistazo y los caminos falsos se descartan pronto.",
      medidas: { "Tamaño": "10×10 a 15×15", "Callejones sin salida": "Hasta 25", "Tiempo orientativo": "1 a 3 min" }
    },
    medio: {
      resumen: "Los caminos falsos se alargan y empiezan a parecer buenos.",
      medidas: { "Tamaño": "16×16 a 22×22", "Callejones sin salida": "25 a 50", "Tiempo orientativo": "3 a 6 min" }
    },
    dificil: {
      resumen: "Hay varias rutas largas y creíbles, y la correcta da rodeos.",
      medidas: { "Tamaño": "23×23 a 30×30", "Callejones sin salida": "50 a 100", "Tiempo orientativo": "6 a 12 min" }
    },
    experto: {
      resumen: "Los caminos falsos cruzan medio tablero antes de cerrarse.",
      medidas: { "Tamaño": "31×31 a 40×40", "Callejones sin salida": "100 a 170", "Tiempo orientativo": "12 a 20 min" }
    },
    maestro: {
      resumen: "Un tablero enorme con ramificaciones constantes. Conviene empezar también desde la salida.",
      medidas: { "Tamaño": "41×41 a 50×50", "Callejones sin salida": "Más de 170", "Tiempo orientativo": "Más de 20 min" }
    }
  },

  nonograma: {
    facil: {
      resumen: "Grupos grandes: muchas filas se completan casi solas.",
      medidas: { "Tamaño": "5×5 a 10×10", "Grupos por línea": "1 o 2", "Técnicas": "Solapamiento", "Tiempo orientativo": "2 a 8 min" }
    },
    medio: {
      resumen: "Hay que alternar entre filas y columnas y marcar las casillas vacías.",
      medidas: { "Tamaño": "Hasta 15×15", "Grupos por línea": "Hasta 4", "Técnicas": "Bordes y marcado de vacías", "Tiempo orientativo": "10 a 20 min" }
    },
    dificil: {
      resumen: "Más grupos pequeños y menos puntos de partida claros.",
      medidas: { "Tamaño": "Hasta 20×20", "Grupos por línea": "Hasta 6", "Técnicas": "Dividir y unir grupos", "Tiempo orientativo": "20 a 45 min" }
    },
    experto: {
      resumen: "Cada línea aporta poco y hay que volver a ella muchas veces.",
      medidas: { "Tamaño": "Hasta 25×25", "Grupos por línea": "Hasta 8", "Técnicas": "Deducción cruzada entre líneas", "Tiempo orientativo": "45 a 90 min" }
    },
    maestro: {
      resumen: "Dibujos muy detallados en los que a veces hay que suponer y buscar la contradicción.",
      medidas: { "Tamaño": "Hasta 30×30", "Grupos por línea": "Más de 8", "Técnicas": "Contradicción", "Tiempo orientativo": "Más de 90 min" }
    }
  },

  bridges: {
    facil: {
      resumen: "Muchas islas tienen una sola forma de conectarse, y desde ellas sale el resto.",
      medidas: { "Tamaño": "7×7", "Islas": "8 a 15", "Técnicas": "Islas completas y esquinas", "Tiempo orientativo": "2 a 5 min" }
    },
    medio: {
      resumen: "Hay que contar qué puentes son seguros aunque la isla no quede completa.",
      medidas: { "Tamaño": "9×9 a 10×10", "Islas": "16 a 25", "Técnicas": "Puentes mínimos asegurados", "Tiempo orientativo": "5 a 12 min" }
    },
    dificil: {
      resumen: "Los puentes ya puestos bloquean a otros y obligan a pensar en los cruces.",
      medidas: { "Tamaño": "11×11 a 13×13", "Islas": "26 a 40", "Técnicas": "Bloqueos por cruce", "Tiempo orientativo": "12 a 25 min" }
    },
    experto: {
      resumen: "La clave está en no dejar ningún grupo de islas separado del resto.",
      medidas: { "Tamaño": "14×14 a 17×17", "Islas": "41 a 65", "Técnicas": "Evitar grupos aislados", "Tiempo orientativo": "25 a 45 min" }
    },
    maestro: {
      resumen: "Mapas muy grandes, con pocas certezas locales y deducciones a varios pasos.",
      medidas: { "Tamaño": "18×18 a 25×25", "Islas": "Más de 65", "Técnicas": "Conectividad y contradicción", "Tiempo orientativo": "Más de 45 min" }
    }
  },

  connect: {
    facil: {
      resumen: "Los números están cerca unos de otros y guían el trazo casi todo el tiempo.",
      medidas: { "Tamaño": "5×5 a 6×6", "Números": "6 a 10", "Muros": "0 a 6", "Tiempo orientativo": "1 a 3 min" }
    },
    medio: {
      resumen: "Hay que pensar en no dejar casillas sueltas al ir de un número al siguiente.",
      medidas: { "Tamaño": "7×7", "Números": "8 a 12", "Muros": "4 a 12", "Tiempo orientativo": "3 a 6 min" }
    },
    dificil: {
      resumen: "Los tramos entre números son largos y admiten muchas formas de rellenarse.",
      medidas: { "Tamaño": "8×8", "Números": "8 a 12", "Muros": "8 a 16", "Tiempo orientativo": "6 a 12 min" }
    },
    experto: {
      resumen: "Una mala curva al principio no se nota hasta el final.",
      medidas: { "Tamaño": "9×9", "Números": "10 a 14", "Muros": "10 a 20", "Tiempo orientativo": "12 a 20 min" }
    },
    maestro: {
      resumen: "Pocos números para tanto tablero: hay que deducir el trazo desde bordes, esquinas y muros.",
      medidas: { "Tamaño": "10×10 o más", "Números": "10 a 18", "Muros": "Más de 15", "Tiempo orientativo": "Más de 20 min" }
    }
  }
}, "es");
