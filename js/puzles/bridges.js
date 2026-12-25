/*
  BRIDGES (Hashiwokakero)
  Datos:   { mapa: [cadenas] }   1 a 8 = isla con ese número de puentes, "." = agua
  Estado:  { puentes: [0, 1 o 2 por cada unión posible entre islas vecinas] }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;

  function leer({ mapa }) {
    const islas = [];
    mapa.forEach((linea, f) => [...linea].forEach((ch, c) => { if (ch !== ".") islas.push({ f, c, n: Number(ch) }); }));
    const uniones = [];
    islas.forEach((a, i) => {
      const derecha = islas.findIndex((b) => b.f === a.f && b.c > a.c);
      const abajo = islas.findIndex((b) => b.c === a.c && b.f > a.f);
      if (derecha >= 0) uniones.push({ a: i, b: derecha, horizontal: true });
      if (abajo >= 0) uniones.push({ a: i, b: abajo, horizontal: false });
    });
    const seCruzan = (h, v) => {
      const [h1, h2, v1, v2] = [islas[h.a], islas[h.b], islas[v.a], islas[v.b]];
      return v1.c > h1.c && v1.c < h2.c && h1.f > v1.f && h1.f < v2.f;
    };
    uniones.forEach((u) => {
      u.cruces = uniones.flatMap((w, k) =>
        u.horizontal !== w.horizontal && (u.horizontal ? seCruzan(u, w) : seCruzan(w, u)) ? [k] : []);
    });
    const deIsla = islas.map((_, i) => uniones.flatMap((u, k) => (u.a === i || u.b === i ? [k] : [])));
    return { filas: mapa.length, cols: mapa[0].length, islas, uniones, deIsla };
  }

  const suma = (m, puentes, i) => m.deIsla[i].reduce((s, k) => s + puentes[k], 0);

  function conectadas(m, puentes) {
    const vistas = new Set([0]);
    const cola = [0];
    while (cola.length) {
      const i = cola.pop();
      for (const k of m.deIsla[i]) {
        const j = m.uniones[k].a === i ? m.uniones[k].b : m.uniones[k].a;
        if (puentes[k] && !vistas.has(j)) { vistas.add(j); cola.push(j); }
      }
    }
    return vistas.size === m.islas.length;
  }

  const numerosBien = (m, puentes) => m.islas.every((isla, i) => suma(m, puentes, i) === isla.n);

  /* Devuelve hasta `max` soluciones acotando el mínimo y el máximo de cada unión */
  function resolver(m, max = 1) {
    const soluciones = [];
    (function probar(min, tope) {
      for (let cambio = true; cambio;) {
        cambio = false;
        const poner = (lista, k, v) => { if (lista[k] !== v) { lista[k] = v; cambio = true; } };
        for (let i = 0; i < m.islas.length; i++) {
          const { n } = m.islas[i];
          const sMin = suma(m, min, i), sMax = suma(m, tope, i);
          if (sMin > n || sMax < n) return;
          for (const k of m.deIsla[i]) {
            const nuevoMax = Math.min(tope[k], n - (sMin - min[k]));
            const nuevoMin = Math.max(min[k], n - (sMax - tope[k]));
            if (nuevoMin > nuevoMax) return;
            poner(tope, k, nuevoMax);
            poner(min, k, nuevoMin);
            if (cambio) break;
          }
        }
        m.uniones.forEach((u, k) => {
          if (min[k] > 0) for (const x of u.cruces) poner(tope, x, 0);
        });
        if (min.some((v, k) => v > tope[k])) return;
      }
      // Lo que aún puede construirse debe seguir uniendo todas las islas.
      if (!conectadas(m, tope)) return;
      const duda = min.findIndex((v, k) => v < tope[k]);
      if (duda < 0) { soluciones.push([...min]); return; }
      for (let v = tope[duda]; v >= min[duda] && soluciones.length < max; v--) {
        const a = [...min], b = [...tope];
        a[duda] = b[duda] = v;
        probar(a, b);
      }
    })(m.uniones.map(() => 0), m.uniones.map(() => 2));
    return soluciones;
  }

  PG.registrarTipo({
    id: "bridges",
    nombre: "Bridges",
    descripcion: "Une todas las islas con puentes que no se crucen.",
    color: "#00a3b8",
    icono: `<g stroke="#fff" stroke-width="3"><path d="M14 11h20M14 17h20M12 14v20M14 34h20"/></g>
      <g fill="#fff"><circle cx="13" cy="14" r="6"/><circle cx="35" cy="14" r="6"/><circle cx="13" cy="34" r="6"/><circle cx="35" cy="34" r="6"/></g>`,
    reglas: [
      "El número de cada isla indica cuántos puentes salen de ella.",
      "Los puentes son rectos, no se cruzan y puede haber uno o dos entre dos islas.",
      "Todas las islas deben quedar conectadas entre sí.",
      "Arrastra de una isla a otra, o toca el hueco entre ellas. Repite para poner dos puentes y otra vez para quitarlos.",
      "Con el teclado: flechas para moverte y Mayús + flecha para construir."
    ],

    estadoInicial: (datos) => ({ puentes: leer(datos).uniones.map(() => 0) }),

    resuelto(datos, { puentes }) {
      const m = leer(datos);
      return numerosBien(m, puentes) && conectadas(m, puentes);
    },

    aviso(datos, { puentes }) {
      const m = leer(datos);
      return numerosBien(m, puentes) && !conectadas(m, puentes)
        ? "Los números cuadran, pero hay islas aisladas del resto." : "";
    },

    comprobar(datos, { puentes }) {
      const [solucion] = resolver(leer(datos));
      return [...puentes.keys()].filter((k) => puentes[k] > solucion[k]);
    },

    validar(datos) {
      const { mapa } = datos;
      if (!Array.isArray(mapa) || !mapa.length || mapa.some((l) => l.length !== mapa[0].length || /[^1-8.]/.test(l))) {
        return ["Todas las filas de «mapa» deben medir lo mismo y usar solo del 1 al 8 o punto."];
      }
      const m = leer(datos);
      if (m.islas.length < 2) return ["Hacen falta al menos dos islas."];
      const n = resolver(m, 2).length;
      return n === 1 ? [] : [n ? "Tiene más de una solución." : "No tiene solución."];
    },

    montar(ctx) {
      const { svg } = PG;
      const m = leer(ctx.datos);
      const T = 10, R = 3.9;
      const x = (c) => c * T + T / 2;
      const y = (f) => f * T + T / 2;
      const DIR = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      let elegida = -1;    // primera isla de un toque doble, o cursor del teclado
      let arrastre = null;

      /* Línea simple o doble entre dos islas, de borde a borde */
      function trazado(u, cantidad) {
        const a = m.islas[u.a], b = m.islas[u.b];
        const huecos = cantidad === 2 ? [-1, 1] : [0];
        return huecos.map((h) => (u.horizontal
          ? `M${x(a.c) + R - .4} ${y(a.f) + h}H${x(b.c) - R + .4}`
          : `M${x(a.c) + h} ${y(a.f) + R - .4}V${y(b.f) - R + .4}`)).join("");
      }

      const guias = svg("path", { class: "bri-guia" });
      const fantasma = svg("path", { class: "bri-fantasma" });
      const lineas = m.uniones.map(() => svg("path", { class: "bri-puente" }));
      const nodos = m.islas.map((isla) => svg("g", { class: "bri-isla" },
        svg("circle", { cx: x(isla.c), cy: y(isla.f), r: R }),
        svg("ellipse", { class: "bri-brillo", cx: x(isla.c), cy: y(isla.f) - 1.7, rx: 2.7, ry: 1.6 }),
        svg("text", { x: x(isla.c), y: y(isla.f), dy: ".36em" }, String(isla.n))));
      const lienzo = svg("svg", {
        class: "bri-lienzo", viewBox: `0 0 ${m.cols * T} ${m.filas * T}`,
        role: "img", "aria-label": `Bridges con ${m.islas.length} islas`
      }, guias, fantasma, lineas, nodos);
      ctx.tablero.append(lienzo);

      function ciclar(k) {
        if (k < 0) return;
        const puentes = [...ctx.estado.puentes];
        if (!puentes[k] && m.uniones[k].cruces.some((c) => puentes[c])) {
          ctx.previa(ctx.estado);
          ctx.avisar("Ahí se cruzaría con otro puente.");
          return;
        }
        puentes[k] = (puentes[k] + 1) % 3;
        ctx.aplicar({ puentes });
      }

      const unionEntre = (i, j) => m.uniones.findIndex((u) => (u.a === i && u.b === j) || (u.a === j && u.b === i));

      function unionHacia(i, [df, dc]) {
        return m.uniones.findIndex((u) => u.horizontal === (dc !== 0) && (dc + df > 0 ? u.a === i : u.b === i));
      }

      const punto = (e) => {
        const r = lienzo.getBoundingClientRect();
        return { px: ((e.clientX - r.left) / r.width) * m.cols * T, py: ((e.clientY - r.top) / r.height) * m.filas * T };
      };
      const islaEn = ({ px, py }) => m.islas.findIndex((s) => Math.hypot(x(s.c) - px, y(s.f) - py) <= T / 2);

      /* Unión más cercana al punto; ante la duda, gana la que ya tiene puente */
      function unionEn({ px, py }) {
        let mejor = -1, distancia = 3.6;
        m.uniones.forEach((u, k) => {
          const a = m.islas[u.a], b = m.islas[u.b];
          const dentro = u.horizontal ? px > x(a.c) && px < x(b.c) : py > y(a.f) && py < y(b.f);
          if (!dentro) return;
          const d = Math.abs(u.horizontal ? py - y(a.f) : px - x(a.c)) - (ctx.estado.puentes[k] ? 2 : 0);
          if (d < distancia) { mejor = k; distancia = d; }
        });
        return mejor;
      }

      function unionArrastrada(p) {
        const dx = p.px - arrastre.px, dy = p.py - arrastre.py;
        if (Math.hypot(dx, dy) < T * .5) return -1;
        return unionHacia(arrastre.isla, Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0]);
      }

      const sombrear = (k) => fantasma.setAttribute("d", k >= 0 ? trazado(m.uniones[k], 1) : "");

      lienzo.addEventListener("pointerdown", (e) => {
        if (ctx.terminada || e.button) return;
        const p = punto(e);
        const isla = islaEn(p);
        sombrear(-1);
        if (isla < 0) {
          elegida = -1;
          const k = unionEn(p);
          if (k >= 0) ciclar(k); else ctx.previa(ctx.estado);
          return;
        }
        lienzo.setPointerCapture(e.pointerId);
        arrastre = { isla, ...p };
      });
      lienzo.addEventListener("pointermove", (e) => {
        if (ctx.terminada) return;
        const p = punto(e);
        if (arrastre) sombrear(unionArrastrada(p));
        else if (e.pointerType === "mouse") sombrear(islaEn(p) < 0 ? unionEn(p) : -1);
      });
      lienzo.addEventListener("pointerleave", () => sombrear(-1));
      lienzo.addEventListener("pointercancel", () => { arrastre = null; sombrear(-1); });
      lienzo.addEventListener("pointerup", (e) => {
        if (!arrastre) return;
        const p = punto(e);
        const { isla } = arrastre;
        const k = unionArrastrada(p);
        const movido = Math.hypot(p.px - arrastre.px, p.py - arrastre.py) >= T * .5;
        arrastre = null;
        sombrear(-1);
        if (movido) { elegida = -1; if (k >= 0) ciclar(k); else ctx.previa(ctx.estado); return; }
        const directa = elegida >= 0 ? unionEntre(elegida, isla) : -1;
        if (directa >= 0) { ciclar(directa); return; }
        elegida = elegida === isla ? -1 : isla;
        ctx.previa(ctx.estado);
      });

      return {
        pintar({ puentes }, errores) {
          guias.setAttribute("d", m.uniones.map((u, k) => (puentes[k] ? "" : trazado(u, 1))).join(""));
          lineas.forEach((l, k) => {
            l.setAttribute("d", puentes[k] ? trazado(m.uniones[k], puentes[k]) : "");
            l.classList.toggle("mal", errores.has(k));
          });
          nodos.forEach((g, i) => {
            const s = suma(m, puentes, i);
            g.classList.toggle("lista", s === m.islas[i].n);
            g.classList.toggle("pasada", s > m.islas[i].n);
            g.classList.toggle("elegida", i === elegida && !ctx.terminada);
          });
        },
        tecla(t, evento) {
          if (!DIR[t]) return false;
          if (elegida < 0) { elegida = 0; ctx.previa(ctx.estado); return true; }
          const k = unionHacia(elegida, DIR[t]);
          if (k < 0) return true;
          if (evento.shiftKey) ciclar(k);
          else {
            const u = m.uniones[k];
            elegida = u.a === elegida ? u.b : u.a;
            ctx.previa(ctx.estado);
          }
          return true;
        }
      };
    }
  });
})();
