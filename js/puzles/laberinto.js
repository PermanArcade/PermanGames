/*
  LABERINTO
  Datos:   { mapa: [cadenas] }   "#" muro, " " paso, "E" entrada, "S" salida
           Un laberinto de F×C casillas ocupa (2F+1)×(2C+1) caracteres: las casillas
           están en las posiciones impares y entre ellas va el muro o el paso.
  Estado:  { camino: [índices de casilla desde la entrada] }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const PASOS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

  function leer({ mapa }) {
    const filas = (mapa.length - 1) / 2;
    const cols = (mapa[0].length - 1) / 2;
    const buscar = (letra) => {
      const f = mapa.findIndex((l) => l.includes(letra));
      return f < 0 ? -1 : ((f - 1) / 2) * cols + (mapa[f].indexOf(letra) - 1) / 2;
    };
    const pasoAbierto = (i, [df, dc]) => {
      const f = Math.floor(i / cols), c = i % cols;
      const dentro = f + df >= 0 && f + df < filas && c + dc >= 0 && c + dc < cols;
      return dentro && mapa[2 * f + 1 + df][2 * c + 1 + dc] !== "#" ? i + df * cols + dc : -1;
    };
    return { filas, cols, inicio: buscar("E"), meta: buscar("S"), pasoAbierto };
  }

  /* Camino más corto entre dos casillas, o null */
  function ruta(lab, desde, hasta, limite = Infinity) {
    const previo = new Map([[desde, -1]]);
    let frontera = [desde];
    for (let d = 0; frontera.length && d <= limite; d++) {
      if (previo.has(hasta)) {
        const r = [];
        for (let i = hasta; i !== -1; i = previo.get(i)) r.unshift(i);
        return r;
      }
      const otra = [];
      for (const i of frontera) for (const p of Object.values(PASOS)) {
        const j = lab.pasoAbierto(i, p);
        if (j >= 0 && !previo.has(j)) { previo.set(j, i); otra.push(j); }
      }
      frontera = otra;
    }
    return null;
  }

  PG.registrarTipo({
    id: "laberinto",
    nombre: "Laberinto",
    descripcion: "Traza el camino desde la entrada hasta la salida.",
    color: "#3aa51c",
    icono: `<path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
      d="M20 9H12a3 3 0 0 0-3 3v24a3 3 0 0 0 3 3h16M28 9h8a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3M18 18v12h12M30 9v12h-5"/>`,
    reglas: [
      "Lleva el camino desde el punto verde hasta la bandera.",
      "Arrastra por los pasillos o toca una casilla en línea recta. También puedes usar las flechas.",
      "Para retroceder, vuelve sobre tus pasos o toca cualquier punto del camino."
    ],

    estadoInicial: (datos) => ({ camino: [leer(datos).inicio] }),
    resuelto: (datos, { camino }) => camino[camino.length - 1] === leer(datos).meta,

    validar(datos) {
      const { mapa } = datos;
      if (!Array.isArray(mapa) || mapa.length < 3 || mapa.length % 2 === 0 || mapa[0].length % 2 === 0) {
        return ["«mapa» debe tener un número impar de filas y de columnas."];
      }
      if (mapa.some((l) => l.length !== mapa[0].length || /[^# ES]/.test(l))) {
        return ["Todas las filas de «mapa» deben medir lo mismo y usar solo «#», espacio, «E» y «S»."];
      }
      const lab = leer(datos);
      const enCasilla = (i) => Number.isInteger(i) && i >= 0;
      if (!enCasilla(lab.inicio) || !enCasilla(lab.meta)) return ["Faltan «E» o «S», o no están sobre una casilla (fila y columna impares, contando desde 0)."];
      return ruta(lab, lab.inicio, lab.meta) ? [] : ["No hay camino entre «E» y «S»."];
    },

    montar(ctx) {
      const { el, svg } = PG;
      const lab = leer(ctx.datos);
      const { mapa } = ctx.datos;
      const centro = (i) => [(i % lab.cols) * 10 + 5, Math.floor(i / lab.cols) * 10 + 5];

      let muros = "";
      mapa.forEach((linea, f) => [...linea].forEach((ch, c) => {
        if (ch !== "#") return;
        if (f % 2 === 0 && c % 2 === 1) muros += `M${(c - 1) * 5} ${f * 5}h10`;
        if (f % 2 === 1 && c % 2 === 0) muros += `M${c * 5} ${(f - 1) * 5}v10`;
      }));
      const [mx, my] = centro(lab.meta);
      const [ex, ey] = centro(lab.inicio);
      const trazo = svg("path", { class: "lab-camino" });
      const cabeza = svg("circle", { class: "lab-cabeza", r: 2.6 });
      const lienzo = svg("svg", {
        class: "lab-lienzo", viewBox: `-1 -1 ${lab.cols * 10 + 2} ${lab.filas * 10 + 2}`,
        role: "img", "aria-label": `Laberinto de ${lab.filas} por ${lab.cols} casillas`
      },
        svg("circle", { class: "lab-entrada", cx: ex, cy: ey, r: 3.4 }),
        trazo,
        svg("path", { class: "lab-muros", d: muros }),
        svg("path", { class: "lab-mastil", d: `M${mx - 2} ${my + 3.2}v-6.4` }),
        svg("path", { class: "lab-bandera", d: `M${mx - 2} ${my - 3.2}l5 2l-5 2z` }),
        cabeza);
      ctx.tablero.append(lienzo);

      const cruz = (t, nombre, simbolo) => el("button", {
        class: `boton lab-${t}`, type: "button", "aria-label": nombre, onclick: () => mover(t)
      }, simbolo);
      ctx.controles.append(el("div", { class: "lab-cruceta" },
        cruz("ArrowUp", "Arriba", "↑"), cruz("ArrowLeft", "Izquierda", "←"),
        cruz("ArrowDown", "Abajo", "↓"), cruz("ArrowRight", "Derecha", "→")));

      /* Añade una casilla contigua, o recorta si el camino ya pasaba por ella */
      const dar = (camino, i) => {
        const k = camino.indexOf(i);
        return k >= 0 ? camino.slice(0, k + 1) : [...camino, i];
      };

      function mover(tecla) {
        const { camino } = ctx.estado;
        const j = lab.pasoAbierto(camino[camino.length - 1], PASOS[tecla]);
        if (j >= 0) ctx.aplicar({ camino: dar(camino, j) });
      }

      function enLinea(desde, hasta) {
        for (const p of Object.values(PASOS)) {
          const r = [desde];
          for (let i = lab.pasoAbierto(desde, p); i >= 0; i = lab.pasoAbierto(i, p)) {
            r.push(i);
            if (i === hasta) return r;
          }
        }
        return null;
      }

      function extender(camino, i) {
        if (camino.includes(i)) return dar(camino, i);
        const punta = camino[camino.length - 1];
        const r = enLinea(punta, i) || ruta(lab, punta, i, 3); // margen para arrastres rápidos
        return r ? r.slice(1).reduce(dar, camino) : camino;
      }

      function casillaEn(e) {
        const r = lienzo.getBoundingClientRect();
        const c = Math.floor((((e.clientX - r.left) / r.width) * (lab.cols * 10 + 2) - 1) / 10);
        const f = Math.floor((((e.clientY - r.top) / r.height) * (lab.filas * 10 + 2) - 1) / 10);
        return c >= 0 && c < lab.cols && f >= 0 && f < lab.filas ? f * lab.cols + c : -1;
      }

      let enCurso = null;
      const seguir = (e) => {
        const i = casillaEn(e);
        if (i < 0) return;
        enCurso = extender(enCurso, i);
        ctx.previa({ camino: enCurso });
      };
      const soltar = () => {
        if (!enCurso) return;
        const camino = enCurso;
        enCurso = null;
        ctx.aplicar({ camino });
      };
      lienzo.addEventListener("pointerdown", (e) => {
        if (ctx.terminada || e.button) return;
        lienzo.setPointerCapture(e.pointerId);
        enCurso = ctx.estado.camino;
        seguir(e);
      });
      lienzo.addEventListener("pointermove", (e) => { if (enCurso) seguir(e); });
      lienzo.addEventListener("pointerup", soltar);
      lienzo.addEventListener("pointercancel", soltar);

      return {
        pintar({ camino }) {
          trazo.setAttribute("d", "M" + camino.map((i) => centro(i).join(" ")).join("L"));
          const [x, y] = centro(camino[camino.length - 1]);
          cabeza.setAttribute("cx", x);
          cabeza.setAttribute("cy", y);
        },
        tecla(t) {
          if (!PASOS[t]) return false;
          mover(t);
          return true;
        }
      };
    }
  });
})();
