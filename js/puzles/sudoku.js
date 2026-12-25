/*
  SUDOKU
  Datos:   { pistas: [9 cadenas de 9 caracteres] }   "." = casilla vacía
  Estado:  { valores: [81 números, 0 = vacía], notas: [81 listas] }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const TODAS = [...Array(81).keys()];
  const fila = (i) => Math.floor(i / 9);
  const col = (i) => i % 9;
  const caja = (i) => Math.floor(fila(i) / 3) * 3 + Math.floor(col(i) / 3);
  const VECINAS = TODAS.map((i) => TODAS.filter((j) =>
    j !== i && (fila(i) === fila(j) || col(i) === col(j) || caja(i) === caja(j))));

  const leerPistas = (datos) => [...datos.pistas.join("")].map((c) => (c === "." ? 0 : Number(c)));
  const conflictos = (v) => TODAS.filter((i) => v[i] && VECINAS[i].some((j) => v[j] === v[i]));

  /* Devuelve hasta `max` soluciones */
  function resolver(datos, max = 1) {
    const v = leerPistas(datos);
    const soluciones = [];
    if (conflictos(v).length) return soluciones;
    (function probar() {
      let mejor = -1, opciones = null;
      for (const i of TODAS) {
        if (v[i]) continue;
        const usados = new Set(VECINAS[i].map((j) => v[j]));
        const libres = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !usados.has(n));
        if (!opciones || libres.length < opciones.length) { mejor = i; opciones = libres; }
        if (libres.length < 2) break;
      }
      if (mejor < 0) { soluciones.push([...v]); return; }
      for (const n of opciones) {
        v[mejor] = n;
        probar();
        v[mejor] = 0;
        if (soluciones.length >= max) return;
      }
    })();
    return soluciones;
  }

  PG.registrarTipo({
    id: "sudoku",
    nombre: "Sudoku",
    descripcion: "Completa la cuadrícula sin repetir números.",
    color: "#0a8fe6",
    icono: `<g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round">
      <rect x="9" y="9" width="30" height="30" rx="4"/><path d="M19 9v30M29 9v30M9 19h30M9 29h30"/></g>
      <g fill="#fff"><circle cx="14" cy="14" r="2.4"/><circle cx="24" cy="24" r="2.4"/><circle cx="34" cy="14" r="2.4"/><circle cx="14" cy="34" r="2.4"/></g>`,
    reglas: [
      "Rellena las casillas con números del 1 al 9.",
      "Ningún número se repite en la misma fila, columna o caja de 3×3.",
      "Elige una casilla y pulsa un número. Con el teclado: flechas, 1 a 9, Supr para borrar y N para las notas."
    ],

    estadoInicial: (datos) => ({ valores: leerPistas(datos), notas: TODAS.map(() => []) }),
    resuelto: (_, { valores }) => valores.every(Boolean) && conflictos(valores).length === 0,

    comprobar(datos, { valores }) {
      const [solucion] = resolver(datos);
      return TODAS.filter((i) => valores[i] && valores[i] !== solucion[i]);
    },

    validar(datos) {
      if (!Array.isArray(datos.pistas) || datos.pistas.length !== 9 || datos.pistas.some((f) => !/^[1-9.]{9}$/.test(f))) {
        return ["«pistas» debe tener 9 filas de 9 caracteres, solo del 1 al 9 o punto."];
      }
      const n = resolver(datos, 2).length;
      return n === 1 ? [] : [n ? "Tiene más de una solución." : "No tiene solución."];
    },

    montar(ctx) {
      const { el } = PG;
      const fijas = leerPistas(ctx.datos);
      let elegida = fijas.indexOf(0);
      let conNotas = false;

      const casillas = TODAS.map((i) => el("div", {
        class: `sdk-casilla${fijas[i] ? " fija" : ""}`, role: "gridcell",
        onpointerdown: () => { elegida = i; ctx.previa(ctx.estado); }
      }));
      ctx.tablero.append(el("div", { class: "sdk-rejilla", role: "grid", "aria-label": "Sudoku" }, casillas));

      const teclas = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) =>
        el("button", { class: "boton", type: "button", onclick: () => poner(n) }, String(n)));
      const bNotas = el("button", { class: "boton", type: "button", "aria-pressed": "false", onclick: alternarNotas }, "Notas");
      ctx.controles.append(
        el("div", { class: "sdk-teclas" }, teclas),
        el("div", { class: "fila-botones" }, bNotas,
          el("button", { class: "boton", type: "button", onclick: () => poner(0) }, "Borrar")));

      function alternarNotas() {
        conNotas = !conNotas;
        bNotas.setAttribute("aria-pressed", conNotas);
      }

      function poner(n) {
        const i = elegida;
        if (i < 0 || fijas[i]) return;
        const valores = [...ctx.estado.valores];
        const notas = ctx.estado.notas.map((x) => [...x]);
        if (n === 0) {
          valores[i] = 0;
          notas[i] = [];
        } else if (conNotas) {
          if (valores[i]) return;
          notas[i] = notas[i].includes(n) ? notas[i].filter((x) => x !== n) : [...notas[i], n].sort();
        } else {
          valores[i] = valores[i] === n ? 0 : n;
          notas[i] = [];
          if (valores[i]) for (const j of VECINAS[i]) notas[j] = notas[j].filter((x) => x !== n);
        }
        ctx.aplicar({ valores, notas });
      }

      return {
        pintar({ valores, notas }, errores) {
          const choques = new Set(conflictos(valores));
          const activo = ctx.terminada ? -1 : elegida;
          casillas.forEach((c, i) => {
            const v = valores[i];
            c.classList.toggle("elegida", i === activo);
            c.classList.toggle("vecina", activo >= 0 && VECINAS[activo].includes(i));
            c.classList.toggle("igual", activo >= 0 && i !== activo && v > 0 && v === valores[activo]);
            c.classList.toggle("mal", choques.has(i) || errores.has(i));
            c.setAttribute("aria-selected", i === activo);
            c.setAttribute("aria-label", `Fila ${fila(i) + 1}, columna ${col(i) + 1}: ${v || "vacía"}`);
            if (v) c.replaceChildren(String(v));
            else c.replaceChildren(...(notas[i].length
              ? [el("span", { class: "sdk-notas" }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) =>
                el("i", {}, notas[i].includes(n) ? String(n) : "")))]
              : []));
          });
          teclas.forEach((t, k) => t.classList.toggle("agotada", valores.filter((v) => v === k + 1).length >= 9));
        },

        tecla(t) {
          if (/^[1-9]$/.test(t)) { poner(Number(t)); return true; }
          if (t === "Backspace" || t === "Delete" || t === "0") { poner(0); return true; }
          if (t.toLowerCase() === "n") { alternarNotas(); return true; }
          const paso = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[t];
          if (!paso) return false;
          const horizontal = Math.abs(paso) === 1;
          const destino = elegida + paso;
          if (destino >= 0 && destino < 81 && (!horizontal || fila(destino) === fila(elegida))) elegida = destino;
          ctx.previa(ctx.estado);
          return true;
        }
      };
    }
  });
})();
