/*
  Motor de partida, común a todos los tipos de puzle.
  Se encarga de deshacer/rehacer, comprobar, reiniciar, cronómetro, guardado y final.
  Cada tipo solo aporta su tablero y sus reglas (ver README, "Añadir un tipo de puzle").
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const { el } = PG;

  PG.montarPartida = function ({ raiz, tipo, datos, clave, siguiente, volver }) {
    const huella = resumir(JSON.stringify(datos));
    let guardado = PG.almacen.leer(clave);
    // Si el puzle se ha modificado desde la última visita, el progreso ya no sirve.
    if (guardado && guardado.huella !== huella) guardado = null;

    let estado = guardado ? guardado.estado : tipo.estadoInicial(datos);
    let segundos = guardado ? guardado.segundos : 0;
    let completado = Boolean(guardado && guardado.completado);
    let terminada = tipo.resuelto(datos, estado);
    let pasado = [];
    let futuro = [];
    let errores = new Set(); // marcados por la última comprobación

    const tablero = el("div", { class: `tablero tablero-${tipo.id}` });
    const controles = el("div", { class: "controles" });
    const reloj = el("span", { class: "reloj", role: "timer", "aria-label": "Tiempo" });
    const aviso = el("p", { class: "aviso", role: "status" });
    const final = el("div", { class: "final" });
    const bDeshacer = el("button", { class: "boton", type: "button", onclick: deshacer }, "Deshacer");
    const bRehacer = el("button", { class: "boton", type: "button", onclick: rehacer }, "Rehacer");
    const bComprobar = tipo.comprobar
      ? el("button", { class: "boton", type: "button", onclick: comprobar }, "Comprobar") : null;
    const bReiniciar = el("button", { class: "boton", type: "button", onclick: reiniciar }, "Reiniciar");

    raiz.append(
      el("div", { class: "panel zona-tablero" }, tablero),
      el("div", { class: "panel lateral" },
        el("div", { class: "estado-partida" }, el("strong", {}, tipo.nombre), reloj),
        aviso, final, controles,
        el("div", { class: "acciones" }, bDeshacer, bRehacer, bComprobar, bReiniciar),
        el("details", { class: "reglas", open: window.matchMedia("(min-width: 860px)").matches },
          el("summary", {}, "Cómo se juega"),
          el("ul", {}, tipo.reglas.map((r) => el("li", {}, r))))));

    /* Lo que recibe cada tipo de puzle en montar(ctx) */
    const ctx = {
      datos, tablero, controles,
      get estado() { return estado; },
      get terminada() { return terminada; },
      aplicar,                                  // confirma una jugada (se puede deshacer)
      previa(e) { vista.pintar(e, errores); }, // dibuja sin confirmar, p. ej. al arrastrar
      avisar(texto) { aviso.textContent = texto; }
    };
    const vista = tipo.montar(ctx);

    function aplicar(nuevo) {
      if (terminada || JSON.stringify(nuevo) === JSON.stringify(estado)) {
        vista.pintar(estado, errores);
        return;
      }
      pasado.push(estado);
      futuro = [];
      cambiar(nuevo);
    }

    function cambiar(nuevo) {
      estado = nuevo;
      terminada = tipo.resuelto(datos, estado);
      if (terminada) completado = true;
      refrescar();
      if (terminada) {
        tablero.classList.add("celebra");
        final.querySelector("a").focus({ preventScroll: true });
      }
      guardar();
    }

    function refrescar() {
      errores = new Set();
      vista.pintar(estado, errores);
      raiz.classList.toggle("terminada", terminada);
      controles.hidden = terminada;
      bDeshacer.disabled = terminada || !pasado.length;
      bRehacer.disabled = terminada || !futuro.length;
      if (bComprobar) bComprobar.disabled = terminada;
      pintarReloj();
      final.replaceChildren();
      if (terminada) {
        tablero.classList.remove("celebra");
        aviso.textContent = `¡Resuelto en ${formato(segundos)}!` + (datos.titulo ? ` Era: ${datos.titulo}.` : "");
        final.append(el("a", { class: "boton principal", href: siguiente || volver },
          siguiente ? "Siguiente puzle" : "Volver al tomo"));
      } else {
        aviso.textContent = (tipo.aviso && tipo.aviso(datos, estado)) || "";
      }
    }

    function deshacer() {
      if (terminada || !pasado.length) return;
      futuro.push(estado);
      cambiar(pasado.pop());
    }
    function rehacer() {
      if (terminada || !futuro.length) return;
      pasado.push(estado);
      cambiar(futuro.pop());
    }
    function reiniciar() {
      const inicial = tipo.estadoInicial(datos);
      if (terminada) {
        pasado = []; futuro = []; segundos = 0;
        cambiar(inicial);
      } else {
        aplicar(inicial); // "Deshacer" recupera lo que había
      }
    }
    function comprobar() {
      errores = new Set(tipo.comprobar(datos, estado));
      vista.pintar(estado, errores);
      aviso.textContent = errores.size === 0 ? "Vas bien: no hay errores."
        : errores.size === 1 ? "Hay 1 error, marcado en rojo."
        : `Hay ${errores.size} errores, marcados en rojo.`;
    }

    function guardar() {
      PG.almacen.guardar(clave, { huella, estado, segundos, completado });
    }
    function pintarReloj() { reloj.textContent = formato(segundos); }

    function alPulsarTecla(e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const t = e.key.toLowerCase();
        if (t === "z" && !e.shiftKey) { e.preventDefault(); deshacer(); }
        else if (t === "y" || (t === "z" && e.shiftKey)) { e.preventDefault(); rehacer(); }
        return;
      }
      if (e.altKey || terminada || !vista.tecla) return;
      const enControl = e.target.closest && e.target.closest("a, button, summary");
      if (enControl && (e.key === "Enter" || e.key === " ")) return;
      if (vista.tecla(e.key, e)) e.preventDefault();
    }

    const pulso = setInterval(() => {
      if (terminada || document.hidden) return;
      segundos++;
      pintarReloj();
      if (segundos % 10 === 0) guardar();
    }, 1000);

    document.addEventListener("keydown", alPulsarTecla);
    window.addEventListener("pagehide", guardar);
    refrescar();

    return function desmontar() {
      guardar();
      clearInterval(pulso);
      document.removeEventListener("keydown", alPulsarTecla);
      window.removeEventListener("pagehide", guardar);
    };
  };

  function formato(s) {
    const dos = (n) => String(n).padStart(2, "0");
    const h = Math.floor(s / 3600);
    return (h ? `${h}:${dos(Math.floor(s / 60) % 60)}` : `${Math.floor(s / 60)}`) + `:${dos(s % 60)}`;
  }

  function resumir(texto) {
    let h = 5381;
    for (let i = 0; i < texto.length; i++) h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
})();
