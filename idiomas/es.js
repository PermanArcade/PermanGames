/* Textos en español. Las descripciones de dificultad están en datos/dificultades.js */
PermanGames.definirTextos("es", {
  interfaz: {
    descripcionWeb: "Puzles de lógica interactivos para resolver en la web: sudoku, laberintos, nonogramas, bridges y connect.",
    creadoPor: "Puzles de lógica creados por ",
    rutaNavegacion: "Ruta de navegación",
    idioma: "Idioma",

    tomo: (n) => `Tomo ${n}`,
    nivelTomo: (nivel, n) => `${nivel}, tomo ${n}`,
    puzle: (n) => `Puzle ${n}`,
    puzleResuelto: (n) => `Puzle ${n}, resuelto`,
    tipoNivel: (tipo, nivel) => `${tipo} ${nivel.toLowerCase()}`,
    elige: (tipo, nivel) => `${tipo}, nivel ${nivel.toLowerCase()}. Elige un puzle.`,
    resueltos: (hechos, total) => `${hechos} de ${total} ${total === 1 ? "resuelto" : "resueltos"}`,
    proximamente: "Próximamente",
    infoNivel: (nivel) => `Qué caracteriza al nivel ${nivel.toLowerCase()}`,
    entendido: "Entendido",

    noExiste: "Esta página no existe",
    noExisteTexto: "Puede que el enlace esté incompleto o que el puzle se haya movido.",
    noCarga: "No se pudo cargar el tomo",
    noCargaTexto: "Comprueba tu conexión y vuelve a intentarlo.",
    verTodos: "Ver todos los puzles",

    tiempo: "Tiempo",
    deshacer: "Deshacer",
    rehacer: "Rehacer",
    comprobar: "Comprobar",
    reiniciar: "Reiniciar",
    comoSeJuega: "Cómo se juega",
    errores: (n) => (n === 0 ? "Vas bien: no hay errores."
      : n === 1 ? "Hay 1 error, marcado en rojo." : `Hay ${n} errores, marcados en rojo.`),
    resuelto: (tiempo) => `¡Resuelto en ${tiempo}!`,
    era: (titulo) => `Era: ${titulo}.`,
    siguiente: "Siguiente puzle",
    volver: "Volver al tomo"
  },

  tipos: {
    sudoku: {
      nombre: "Sudoku",
      descripcion: "Completa la cuadrícula sin repetir números.",
      reglas: [
        "Rellena las casillas con números del 1 al 9.",
        "Ningún número se repite en la misma fila, columna o caja de 3×3.",
        "Elige una casilla y pulsa un número. Con el teclado: flechas, 1 a 9, Supr para borrar y N para las notas."
      ],
      textos: {
        notas: "Notas",
        borrar: "Borrar",
        casilla: (f, c, v) => `Fila ${f}, columna ${c}: ${v || "vacía"}`
      }
    },
    laberinto: {
      nombre: "Laberinto",
      descripcion: "Traza el camino desde la entrada hasta la salida.",
      reglas: [
        "Lleva el camino desde el punto verde hasta la bandera.",
        "Arrastra por los pasillos o toca una casilla en línea recta. También puedes usar las flechas.",
        "Para retroceder, vuelve sobre tus pasos o toca cualquier punto del camino."
      ],
      textos: {
        tablero: (f, c) => `Laberinto de ${f} por ${c} casillas`,
        arriba: "Arriba", abajo: "Abajo", izquierda: "Izquierda", derecha: "Derecha"
      }
    },
    nonograma: {
      nombre: "Nonograma",
      descripcion: "Pinta casillas siguiendo los números y descubre el dibujo.",
      reglas: [
        "Cada número indica cuántas casillas seguidas hay que pintar en esa fila o columna, en orden.",
        "Entre dos grupos hay al menos una casilla vacía.",
        "Arrastra para pintar varias. Usa «Marcar ×», o el botón derecho, para señalar las vacías.",
        "Con el teclado: flechas, espacio para pintar y X para marcar."
      ],
      textos: {
        tablero: (f, c) => `Nonograma de ${f} por ${c}`,
        pintar: "Pintar",
        marcar: "Marcar ×",
        casilla: (f, c, v) => `Fila ${f}, columna ${c}: ${["sin tocar", "pintada", "marcada como vacía"][v]}`
      }
    },
    bridges: {
      nombre: "Bridges",
      descripcion: "Une todas las islas con puentes que no se crucen.",
      reglas: [
        "El número de cada isla indica cuántos puentes salen de ella.",
        "Los puentes son rectos, no se cruzan y puede haber uno o dos entre dos islas.",
        "Todas las islas deben quedar conectadas entre sí.",
        "Arrastra de una isla a otra, o toca el hueco entre ellas. Repite para poner dos puentes y otra vez para quitarlos.",
        "Con el teclado: flechas para moverte y Mayús + flecha para construir."
      ],
      textos: {
        tablero: (n) => `Bridges con ${n} islas`,
        aisladas: "Los números cuadran, pero hay islas aisladas del resto.",
        cruce: "Ahí se cruzaría con otro puente."
      }
    },
    connect: {
      nombre: "Connect",
      descripcion: "Une los números en orden con un solo trazo que llene el tablero.",
      reglas: [
        "Sal del 1 y pasa por todos los números en orden, hasta el último.",
        "El trazo debe recorrer todas las casillas, una sola vez cada una.",
        "Los muros gruesos no se pueden atravesar.",
        "Arrastra para trazar o toca una casilla en línea recta. También puedes usar las flechas.",
        "Para retroceder, vuelve sobre tus pasos o toca cualquier punto del trazo."
      ],
      textos: {
        tablero: (f, c, n) => `Connect de ${f} por ${c} casillas, con números del 1 al ${n}`,
        faltan: (n) => `Has llegado al final, pero ${n === 1 ? "queda 1 casilla" : `quedan ${n} casillas`} sin recorrer.`,
        antes: (x, n) => `Antes del ${x} tienes que pasar por el ${n}.`
      }
    }
  }
});
