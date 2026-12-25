/*
  NONOGRAMA
  Datos:   { titulo: "…", dibujo: [cadenas] }   "#" = casilla pintada, "." = vacía
           Los números de filas y columnas se calculan solos a partir del dibujo.
           El título se muestra al resolverlo.
  Estado:  { celdas: [0 = sin tocar, 1 = pintada, 2 = marcada con ×] }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;

  const contar = (linea) => {
    const grupos = linea.map((v) => (v === 1 ? "#" : ".")).join("").split(/\.+/).filter(Boolean).map((g) => g.length);
    return grupos.length ? grupos : [0];
  };

  function leer({ dibujo }) {
    const filas = dibujo.length, cols = dibujo[0].length;
    const solucion = [...dibujo.join("")].map((c) => (c === "#" ? 1 : 0));
    const idxFilas = Array.from({ length: filas }, (_, f) => Array.from({ length: cols }, (_, c) => f * cols + c));
    const idxCols = Array.from({ length: cols }, (_, c) => Array.from({ length: filas }, (_, f) => f * cols + c));
    const pistas = (lineas) => lineas.map((idx) => contar(idx.map((i) => solucion[i])));
    return { filas, cols, solucion, idxFilas, idxCols, pistasF: pistas(idxFilas), pistasC: pistas(idxCols) };
  }

  /* Deduce lo seguro en una línea. valores: -1 desconocida, 0 vacía, 1 pintada. null si es imposible. */
  function deducir(pistas, valores) {
    const n = valores.length;
    const grupos = pistas[0] === 0 ? [] : pistas;
    const memo = new Map();
    const puede = [new Set(), new Set()];
    const cabe = (i, g) => {
      const clave = i * 100 + g;
      if (memo.has(clave)) return memo.get(clave);
      let ok = false;
      if (i >= n) {
        ok = g === grupos.length;
      } else {
        if (valores[i] !== 1 && cabe(i + 1, g)) { ok = true; puede[0].add(i); }
        if (g < grupos.length) {
          const fin = i + grupos[g];
          const libre = fin <= n && valores.slice(i, fin).every((v) => v !== 0) && (fin === n || valores[fin] !== 1);
          if (libre && cabe(fin + 1, g + 1)) {
            ok = true;
            for (let k = i; k < fin; k++) puede[1].add(k);
            if (fin < n) puede[0].add(fin);
          }
        }
      }
      memo.set(clave, ok);
      return ok;
    };
    if (!cabe(0, 0)) return null;
    return valores.map((_, i) => (puede[0].has(i) && puede[1].has(i) ? -1 : puede[1].has(i) ? 1 : 0));
  }

  /* Cuenta soluciones, hasta `max` */
  function contarSoluciones(n, max) {
    const lineas = [
      ...n.idxFilas.map((idx, k) => [idx, n.pistasF[k]]),
      ...n.idxCols.map((idx, k) => [idx, n.pistasC[k]])
    ];
    const probar = (celdas) => {
      for (let cambio = true; cambio;) {
        cambio = false;
        for (const [idx, pistas] of lineas) {
          const r = deducir(pistas, idx.map((i) => celdas[i]));
          if (!r) return 0;
          r.forEach((v, k) => { if (v !== celdas[idx[k]]) { celdas[idx[k]] = v; cambio = true; } });
        }
      }
      const duda = celdas.indexOf(-1);
      if (duda < 0) return 1;
      let total = 0;
      for (const v of [1, 0]) {
        const copia = [...celdas];
        copia[duda] = v;
        total += probar(copia);
        if (total >= max) break;
      }
      return total;
    };
    return probar(Array(n.filas * n.cols).fill(-1));
  }

  PG.registrarTipo({
    id: "nonograma",
    nombre: "Nonograma",
    descripcion: "Pinta casillas siguiendo los números y descubre el dibujo.",
    color: "#f0a500",
    icono: `<g fill="#fff"><rect x="19" y="9" width="9" height="9" rx="2"/><rect x="9" y="19" width="9" height="9" rx="2"/>
      <rect x="19" y="19" width="9" height="9" rx="2"/><rect x="29" y="19" width="9" height="9" rx="2"/><rect x="9" y="29" width="9" height="9" rx="2"/>
      <rect x="29" y="29" width="9" height="9" rx="2"/></g><g fill="#fff" opacity=".35"><rect x="9" y="9" width="9" height="9" rx="2"/>
      <rect x="29" y="9" width="9" height="9" rx="2"/><rect x="19" y="29" width="9" height="9" rx="2"/></g>`,
    reglas: [
      "Cada número indica cuántas casillas seguidas hay que pintar en esa fila o columna, en orden.",
      "Entre dos grupos hay al menos una casilla vacía.",
      "Arrastra para pintar varias. Usa «Marcar ×», o el botón derecho, para señalar las vacías.",
      "Con el teclado: flechas, espacio para pintar y X para marcar."
    ],

    estadoInicial: ({ dibujo }) => ({ celdas: Array(dibujo.length * dibujo[0].length).fill(0) }),

    resuelto(datos, { celdas }) {
      const n = leer(datos);
      const cumple = (idx, pistas) => contar(idx.map((i) => celdas[i])).join() === pistas.join();
      return n.idxFilas.every((idx, k) => cumple(idx, n.pistasF[k])) && n.idxCols.every((idx, k) => cumple(idx, n.pistasC[k]));
    },

    comprobar(datos, { celdas }) {
      const { solucion } = leer(datos);
      return [...celdas.keys()].filter((i) => (celdas[i] === 1 && !solucion[i]) || (celdas[i] === 2 && solucion[i]));
    },

    validar(datos) {
      const { dibujo } = datos;
      if (!Array.isArray(dibujo) || !dibujo.length || dibujo.some((l) => l.length !== dibujo[0].length || /[^#.]/.test(l))) {
        return ["Todas las filas de «dibujo» deben medir lo mismo y usar solo «#» y punto."];
      }
      return contarSoluciones(leer(datos), 2) === 1 ? [] : ["Tiene más de una solución: retoca el dibujo."];
    },

    montar(ctx) {
      const { el } = PG;
      const n = leer(ctx.datos);
      const largo = (p) => Math.max(...p.map((x) => x.length));
      let marcar = false;
      let cursor = -1;
      let trazo = null;

      const pista = (nums, clase) => el("div", { class: `non-pista ${clase}` }, nums.map((x) => el("span", {}, String(x))));
      const cabC = n.pistasC.map((p, c) => pista(p, `non-arriba${c % 5 === 0 ? " corte-c" : ""}`));
      const cabF = n.pistasF.map((p, f) => pista(p, `non-lado${f % 5 === 0 ? " corte-f" : ""}`));
      const celdas = n.solucion.map((_, i) => {
        const f = Math.floor(i / n.cols), c = i % n.cols;
        return el("div", {
          class: `non-celda${c % 5 === 0 ? " corte-c" : ""}${f % 5 === 0 ? " corte-f" : ""}${c === n.cols - 1 ? " fin-c" : ""}${f === n.filas - 1 ? " fin-f" : ""}`,
          role: "gridcell", "data-i": i
        });
      });
      const rejilla = el("div", {
        class: "non-rejilla", role: "grid", "aria-label": `Nonograma de ${n.filas} por ${n.cols}`,
        style: `--cols:${n.cols};--filas:${n.filas};--pistas-f:${largo(n.pistasF)};--pistas-c:${largo(n.pistasC)}`
      }, el("div", {}), cabC, n.idxFilas.map((idx, f) => [cabF[f], ...idx.map((i) => celdas[i])]).flat());
      ctx.tablero.append(rejilla);

      const bPintar = el("button", { class: "boton", type: "button", "aria-pressed": "true", onclick: () => modo(false) }, "Pintar");
      const bMarcar = el("button", { class: "boton", type: "button", "aria-pressed": "false", onclick: () => modo(true) }, "Marcar ×");
      ctx.controles.append(el("div", { class: "fila-botones" }, bPintar, bMarcar));
      function modo(m) {
        marcar = m;
        bPintar.setAttribute("aria-pressed", !m);
        bMarcar.setAttribute("aria-pressed", m);
      }

      const celdaEn = (e) => {
        const nodo = document.elementFromPoint(e.clientX, e.clientY);
        const c = nodo && nodo.closest(".non-celda");
        return c && rejilla.contains(c) ? Number(c.dataset.i) : -1;
      };
      // El primer toque decide si el arrastre pone o quita, y sobre qué casillas actúa.
      const seguir = (e) => {
        const i = celdaEn(e);
        if (i < 0 || trazo.celdas[i] !== trazo.sobre) return;
        trazo.celdas[i] = trazo.pone;
        ctx.previa({ celdas: trazo.celdas });
      };
      const soltar = () => {
        if (!trazo) return;
        const { celdas: nuevas } = trazo;
        trazo = null;
        ctx.aplicar({ celdas: nuevas });
      };
      rejilla.addEventListener("contextmenu", (e) => e.preventDefault());
      rejilla.addEventListener("pointerdown", (e) => {
        const i = celdaEn(e);
        if (i < 0 || ctx.terminada || trazo || e.button === 1) return;
        const valor = marcar !== (e.button === 2) ? 2 : 1;
        const sobre = ctx.estado.celdas[i];
        cursor = -1;
        rejilla.setPointerCapture(e.pointerId);
        trazo = { celdas: [...ctx.estado.celdas], sobre, pone: sobre === valor ? 0 : valor };
        seguir(e);
      });
      rejilla.addEventListener("pointermove", (e) => { if (trazo) seguir(e); });
      rejilla.addEventListener("pointerup", soltar);
      rejilla.addEventListener("pointercancel", soltar);

      const NOMBRES = ["sin tocar", "pintada", "marcada como vacía"];
      return {
        pintar({ celdas: v }, errores) {
          celdas.forEach((nodo, i) => {
            nodo.classList.toggle("pintada", v[i] === 1);
            nodo.classList.toggle("marcada", v[i] === 2 && !ctx.terminada);
            nodo.classList.toggle("mal", errores.has(i));
            nodo.classList.toggle("cursor", i === cursor && !ctx.terminada);
            nodo.setAttribute("aria-label", `Fila ${Math.floor(i / n.cols) + 1}, columna ${(i % n.cols) + 1}: ${NOMBRES[v[i]]}`);
          });
          const lista = (idx, p) => contar(idx.map((i) => v[i])).join() === p.join();
          cabF.forEach((nodo, k) => nodo.classList.toggle("lista", lista(n.idxFilas[k], n.pistasF[k])));
          cabC.forEach((nodo, k) => nodo.classList.toggle("lista", lista(n.idxCols[k], n.pistasC[k])));
        },
        tecla(t) {
          const paso = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[t];
          if (paso) {
            if (cursor < 0) cursor = 0;
            else {
              const f = Math.min(n.filas - 1, Math.max(0, Math.floor(cursor / n.cols) + paso[0]));
              const c = Math.min(n.cols - 1, Math.max(0, (cursor % n.cols) + paso[1]));
              cursor = f * n.cols + c;
            }
            ctx.previa(ctx.estado);
            return true;
          }
          const valor = t === " " ? 1 : t.toLowerCase() === "x" ? 2 : 0;
          if (!valor || cursor < 0) return false;
          const nuevas = [...ctx.estado.celdas];
          nuevas[cursor] = nuevas[cursor] === valor ? 0 : valor;
          ctx.aplicar({ celdas: nuevas });
          return true;
        }
      };
    }
  });
})();
