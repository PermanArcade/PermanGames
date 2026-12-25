/*
  CONNECT (un solo trazo que pasa por todas las casillas y por los números en orden)
  Datos:   { mapa: [filas de casillas separadas por espacios] }
             "."  casilla vacía          "3"  casilla con número
             "|"  entre dos casillas: muro vertical
             "_"  pegado a una casilla ("._" o "3_"): muro por debajo
  Estado:  { camino: [índices de casilla desde el 1] }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const PASOS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const LIMITE = 300000; // intentos del buscador de soluciones

  function leer({ mapa }) {
    const filas = mapa.map((l) => l.trim().split(/\s+/));
    const cols = filas[0].filter((x) => x !== "|").length;
    const numeros = [], muroDerecha = new Set(), muroAbajo = new Set();
    for (const fila of filas) {
      for (const ficha of fila) {
        const i = numeros.length;
        if (ficha === "|") { muroDerecha.add(i - 1); continue; }
        if (ficha.endsWith("_")) muroAbajo.add(i);
        numeros.push(parseInt(ficha, 10) || 0);
      }
    }
    const total = numeros.length;
    const ultimo = Math.max(...numeros);
    const paso = (i, [df, dc]) => {
      const f = Math.floor(i / cols) + df, c = (i % cols) + dc;
      if (f < 0 || c < 0 || c >= cols || f * cols + c >= total) return -1;
      const j = f * cols + c;
      const muro = dc ? muroDerecha.has(Math.min(i, j)) : muroAbajo.has(Math.min(i, j));
      return muro ? -1 : j;
    };
    const vecinas = numeros.map((_, i) => Object.values(PASOS).map((p) => paso(i, p)).filter((j) => j >= 0));
    return { filas: filas.length, cols, total, numeros, ultimo, inicio: numeros.indexOf(1), muroDerecha, muroAbajo, paso, vecinas };
  }

  /* Último número por el que ha pasado el camino */
  const alcanzado = (m, camino) => camino.reduce((n, i) => Math.max(n, m.numeros[i]), 0);

  /* Devuelve hasta `max` soluciones, o null si hay demasiadas posibilidades para decidirlo */
  function resolver(m, max = 1) {
    const soluciones = [];
    const usada = Array(m.total).fill(false);
    const camino = [m.inicio];
    const meta = m.numeros.indexOf(m.ultimo);
    let intentos = 0;
    usada[m.inicio] = true;

    // Descarta si queda alguna casilla aislada o más de un callejón sin salida.
    function viable(punta) {
      const quedan = m.total - camino.length;
      const vistas = new Set([punta]), cola = [punta];
      while (cola.length) {
        for (const j of m.vecinas[cola.pop()]) if (!usada[j] && !vistas.has(j)) { vistas.add(j); cola.push(j); }
      }
      if (vistas.size - 1 !== quedan) return false;
      for (const i of vistas) {
        if (i === punta || i === meta) continue;
        let salidas = 0;
        for (const j of m.vecinas[i]) if (!usada[j] || j === punta) salidas++;
        if (salidas < 2) return false;
      }
      return true;
    }

    (function probar(punta, n) {
      if (++intentos > LIMITE) return;
      if (camino.length === m.total) { if (punta === meta) soluciones.push([...camino]); return; }
      if (punta === meta || !viable(punta)) return;
      for (const j of m.vecinas[punta]) {
        const x = m.numeros[j];
        if (usada[j] || (x && x !== n + 1)) continue;
        usada[j] = true; camino.push(j);
        probar(j, x || n);
        usada[j] = false; camino.pop();
        if (soluciones.length >= max || intentos > LIMITE) return;
      }
    })(m.inicio, 1);
    return intentos > LIMITE && soluciones.length < max ? null : soluciones;
  }

  PG.registrarTipo({
    id: "connect",
    nombre: "Connect",
    descripcion: "Une los números en orden con un solo trazo que llene el tablero.",
    color: "#e2571e",
    icono: `<path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M13 13h22v11H13v11h22"/>
      <g fill="#fff"><circle cx="13" cy="13" r="6"/><circle cx="35" cy="35" r="6"/></g>`,
    reglas: [
      "Sal del 1 y pasa por todos los números en orden, hasta el último.",
      "El trazo debe recorrer todas las casillas, una sola vez cada una.",
      "Los muros gruesos no se pueden atravesar.",
      "Arrastra para trazar o toca una casilla en línea recta. También puedes usar las flechas.",
      "Para retroceder, vuelve sobre tus pasos o toca cualquier punto del trazo."
    ],

    estadoInicial: (datos) => ({ camino: [leer(datos).inicio] }),

    // El trazo ya respeta muros y orden, así que basta con llenar el tablero y acabar en el último número.
    resuelto(datos, { camino }) {
      const m = leer(datos);
      return camino.length === m.total && m.numeros[camino[camino.length - 1]] === m.ultimo;
    },

    aviso(datos, { camino }) {
      const m = leer(datos);
      const faltan = m.total - camino.length;
      return m.numeros[camino[camino.length - 1]] === m.ultimo && faltan
        ? `Has llegado al final, pero ${faltan === 1 ? "queda 1 casilla" : `quedan ${faltan} casillas`} sin recorrer.` : "";
    },

    /* Un solo error: la posición del trazo en la que se desvía de la solución */
    comprobar(datos, { camino }) {
      const [solucion] = resolver(leer(datos)) || [camino];
      const k = camino.findIndex((i, p) => i !== solucion[p]);
      return k < 0 ? [] : [k];
    },

    validar(datos) {
      const { mapa } = datos;
      const ficha = /^(\.|[1-9]\d*)_?$/;
      if (!Array.isArray(mapa) || !mapa.length || mapa.some((l) => l.trim().split(/\s+/).some((x) => x !== "|" && !ficha.test(x)))) {
        return ["«mapa» solo admite números, puntos, «|» y «_», separados por espacios."];
      }
      const anchos = new Set(mapa.map((l) => l.trim().split(/\s+/).filter((x) => x !== "|").length));
      if (anchos.size > 1) return ["Todas las filas de «mapa» deben tener el mismo número de casillas."];
      const m = leer(datos);
      const orden = m.numeros.filter(Boolean).sort((a, b) => a - b);
      if (orden.length < 2 || orden.some((n, k) => n !== k + 1)) return ["Los números deben ir del 1 en adelante, sin saltos ni repeticiones."];
      const r = resolver(m, 2);
      if (!r) return ["Es demasiado abierto para comprobarlo: añade números o muros."];
      return r.length === 1 ? [] : [r.length ? "Tiene más de una solución." : "No tiene solución."];
    },

    montar(ctx) {
      const { svg } = PG;
      const m = leer(ctx.datos);
      const T = 10, M = 1;
      const centro = (i) => [(i % m.cols) * T + T / 2, Math.floor(i / m.cols) * T + T / 2];
      const lineas = (camino) => "M" + camino.map((i) => centro(i).join(" ")).join("L");

      const casillas = m.numeros.map((_, i) => {
        const [x, y] = centro(i);
        return svg("rect", { class: "con-casilla", x: x - T / 2 + .3, y: y - T / 2 + .3, width: T - .6, height: T - .6, rx: 1.4 });
      });
      let muros = "";
      for (const i of m.muroDerecha) { const [x, y] = centro(i); muros += `M${x + T / 2} ${y - T / 2}v${T}`; }
      for (const i of m.muroAbajo) { const [x, y] = centro(i); muros += `M${x - T / 2} ${y + T / 2}h${T}`; }
      const trazo = svg("path", { class: "con-trazo" });
      const desvio = svg("path", { class: "con-trazo mal" });
      const punta = svg("circle", { class: "con-punta", r: 1.5 });
      const fichas = m.numeros.map((n, i) => {
        if (!n) return null;
        const [x, y] = centro(i);
        return svg("g", { class: "con-numero" },
          svg("circle", { cx: x, cy: y, r: 3.2 }), svg("text", { x, y, dy: ".36em" }, String(n)));
      });
      const lienzo = svg("svg", {
        class: "con-lienzo", viewBox: `${-M} ${-M} ${m.cols * T + 2 * M} ${m.filas * T + 2 * M}`,
        role: "img", "aria-label": `Connect de ${m.filas} por ${m.cols} casillas, con números del 1 al ${m.ultimo}`
      }, casillas, trazo, desvio, svg("path", { class: "con-muros", d: muros }), punta, fichas);
      ctx.tablero.append(lienzo);

      let mensaje = "";

      /* Lleva el trazo hasta i en línea recta, o lo recorta si ya pasaba por ahí */
      function llevar(camino, i) {
        const k = camino.indexOf(i);
        if (k >= 0) return camino.slice(0, k + 1);
        for (const p of Object.values(PASOS)) {
          const tramo = [];
          for (let j = m.paso(camino[camino.length - 1], p); j >= 0 && !camino.includes(j); j = m.paso(j, p)) {
            tramo.push(j);
            if (j === i) return enOrden(camino, tramo);
          }
        }
        return camino;
      }

      function enOrden(camino, tramo) {
        const r = [...camino];
        let n = alcanzado(m, camino);
        for (const j of tramo) {
          const x = m.numeros[j];
          if (x && x !== n + 1) { mensaje = `Antes del ${x} tienes que pasar por el ${n + 1}.`; break; }
          if (x) n = x;
          r.push(j);
        }
        return r;
      }

      function confirmar(camino) {
        ctx.aplicar({ camino });
        if (mensaje && !ctx.terminada) ctx.avisar(mensaje);
        mensaje = "";
      }

      const punto = (e) => {
        const r = lienzo.getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * (m.cols * T + 2 * M) - M, ((e.clientY - r.top) / r.height) * (m.filas * T + 2 * M) - M];
      };
      const casillaEn = ([x, y]) => {
        const c = Math.floor(x / T), f = Math.floor(y / T);
        return c >= 0 && c < m.cols && f >= 0 && f < m.filas ? f * m.cols + c : -1;
      };

      let enCurso = null, previo = null;
      // Recorre el segmento entre dos posiciones del puntero para no saltarse casillas en gestos rápidos.
      function seguir(p) {
        const partes = Math.max(1, Math.ceil(Math.hypot(p[0] - previo[0], p[1] - previo[1]) / (T / 4)));
        for (let k = 1; k <= partes; k++) {
          const i = casillaEn(previo.map((v, e) => v + ((p[e] - v) * k) / partes));
          if (i >= 0 && i !== enCurso[enCurso.length - 1]) enCurso = llevar(enCurso, i);
        }
        previo = p;
        ctx.previa({ camino: enCurso });
      }
      const soltar = () => {
        if (!enCurso) return;
        const camino = enCurso;
        enCurso = null;
        confirmar(camino);
      };
      lienzo.addEventListener("pointerdown", (e) => {
        if (ctx.terminada || e.button || enCurso) return;
        lienzo.setPointerCapture(e.pointerId);
        mensaje = "";
        enCurso = ctx.estado.camino;
        previo = punto(e);
        seguir(previo);
      });
      lienzo.addEventListener("pointermove", (e) => { if (enCurso) seguir(punto(e)); });
      lienzo.addEventListener("pointerup", soltar);
      lienzo.addEventListener("pointercancel", soltar);

      return {
        pintar({ camino }, errores) {
          const [k] = errores;
          const bien = k === undefined ? camino : camino.slice(0, k);
          trazo.setAttribute("d", lineas(bien));
          desvio.setAttribute("d", k === undefined ? "" : lineas(camino.slice(Math.max(0, k - 1))));
          const dentro = new Set(camino);
          casillas.forEach((c, i) => c.classList.toggle("recorrida", dentro.has(i)));
          fichas.forEach((f, i) => { if (f) f.classList.toggle("pasado", dentro.has(i)); });
          const final = camino[camino.length - 1];
          const [x, y] = centro(final);
          punta.setAttribute("cx", x);
          punta.setAttribute("cy", y);
        },
        tecla(t) {
          if (!PASOS[t]) return false;
          const { camino } = ctx.estado;
          const j = m.paso(camino[camino.length - 1], PASOS[t]);
          if (j >= 0 && (!camino.includes(j) || j === camino[camino.length - 2])) confirmar(llevar(camino, j));
          return true;
        }
      };
    }
  });
})();
