/*
  Navegación y pantallas. Las rutas van tras la almohadilla, así GitHub Pages
  no necesita ninguna configuración:
    #/                      portada
    #/sudoku                dificultades y tomos
    #/sudoku/facil/1        puzles de un tomo
    #/sudoku/facil/1/1      partida
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const { el } = PG;
  const vista = document.getElementById("vista");
  const barra = document.getElementById("barra");
  let desmontar = null;
  let turno = 0;

  const icono = (tipo) => el("span", {
    class: "icono", style: `--tono:${tipo.color}`, "aria-hidden": "true",
    html: `<svg viewBox="0 0 48 48">${tipo.icono}</svg>`
  });

  function pintarBarra(migas) {
    barra.replaceChildren();
    barra.hidden = migas.length === 0;
    if (!migas.length) return;
    const pasos = [{ texto: PG.config.titulo, ruta: "#/" }, ...migas];
    barra.append(el("nav", { "aria-label": "Ruta de navegación" }, el("ol", {}, pasos.map((p, i) =>
      el("li", {}, i === pasos.length - 1
        ? el("span", { "aria-current": "page" }, p.texto)
        : el("a", { href: p.ruta }, p.texto))))));
  }

  /* ---------- Pantallas ---------- */

  function portada() {
    const { titulo, creador, tipos } = PG.config;
    return {
      nombre: "portada", titulo: "", migas: [],
      nodos: [
        el("div", { class: "portada" },
          el("div", {},
            el("h1", { class: "marca", tabindex: "-1" }, titulo),
            el("p", { class: "subtitulo" }, "Puzles de lógica creados por ", el("strong", {}, creador))),
          el("img", { class: "globo", src: "recursos/globo.svg", alt: "", width: "400", height: "400" })),
        el("ul", { class: "tipos" }, tipos.map((id) => {
          const t = PG.tipos.get(id);
          return el("li", {}, el("a", { class: "panel tipo", href: `#/${id}` },
            icono(t),
            el("span", { class: "tipo-texto" },
              el("strong", {}, t.nombre),
              el("span", {}, t.descripcion))));
        }))
      ]
    };
  }

  function paginaTipo(tipo) {
    return {
      nombre: "tipo", titulo: tipo.nombre, migas: [{ texto: tipo.nombre }],
      nodos: [
        cabecera(tipo, tipo.nombre, tipo.descripcion),
        el("div", { class: "panel niveles" }, PG.config.dificultades.map((d, nivel) => {
          const lista = PG.tomosDe(tipo.id, d.id);
          return el("section", { class: "nivel" },
            el("div", { class: "nivel-nombre" },
              el("h2", {}, d.nombre),
              PG.infoDificultad(tipo.id, d.id) && el("button", {
                class: "boton info", type: "button", "aria-haspopup": "dialog",
                "aria-label": `Qué caracteriza al nivel ${d.nombre.toLowerCase()}`,
                onclick: () => abrirInfo(tipo, d, nivel)
              }, "i"),
              medidor(nivel)),
            lista.length
              ? el("ul", { class: "tomos" }, lista.map((total, i) => {
                const hechos = contarHechos(tipo.id, d.id, i + 1, total);
                return el("li", {}, el("a", { class: "boton tomo", href: `#/${tipo.id}/${d.id}/${i + 1}` },
                  el("strong", {}, `Tomo ${i + 1}`),
                  el("span", {}, `${hechos} de ${total} ${total === 1 ? "resuelto" : "resueltos"}`)));
              }))
              : el("p", { class: "vacio" }, "Próximamente"));
        }))
      ]
    };
  }

  const medidor = (nivel) => el("span", { class: "medidor", "aria-hidden": "true" },
    PG.config.dificultades.map((_, i) => el("i", { class: i <= nivel ? "lleno" : null })));

  /* ---------- Popup de dificultad ---------- */

  const popup = el("dialog", { class: "popup", "aria-labelledby": "popup-titulo" });
  document.body.append(popup);
  // El contenido ocupa todo el popup, así que un clic en el propio <dialog> es un clic fuera.
  popup.addEventListener("click", (e) => { if (e.target === popup) popup.close(); });

  function abrirInfo(tipo, dif, nivel) {
    const { resumen, medidas } = PG.infoDificultad(tipo.id, dif.id);
    popup.replaceChildren(el("div", { class: "popup-contenido" },
      el("div", { class: "popup-cabecera" },
        icono(tipo),
        el("div", {},
          el("h2", { id: "popup-titulo" }, `${tipo.nombre} ${dif.nombre.toLowerCase()}`),
          medidor(nivel))),
      el("p", {}, resumen),
      el("dl", {}, Object.entries(medidas).map(([nombre, valor]) =>
        el("div", {}, el("dt", {}, nombre), el("dd", {}, valor)))),
      el("button", { class: "boton principal", type: "button", onclick: () => popup.close() }, "Entendido")));
    popup.showModal();
  }

  async function paginaTomo(tipo, dif, tomo) {
    const puzles = await PG.cargarTomo(tipo.id, dif.id, tomo);
    return {
      nombre: "tomo", titulo: `${tipo.nombre} ${dif.nombre}, tomo ${tomo}`,
      migas: [{ texto: tipo.nombre, ruta: `#/${tipo.id}` }, { texto: `${dif.nombre}, tomo ${tomo}` }],
      nodos: [
        cabecera(tipo, `Tomo ${tomo}`, `${tipo.nombre}, nivel ${dif.nombre.toLowerCase()}. Elige un puzle.`),
        el("ul", { class: "panel numeros" }, puzles.map((_, i) => {
          const hecho = PG.completado(tipo.id, dif.id, tomo, i + 1);
          return el("li", {}, el("a", {
            class: `boton numero${hecho ? " hecho" : ""}`,
            href: `#/${tipo.id}/${dif.id}/${tomo}/${i + 1}`,
            "aria-label": `Puzle ${i + 1}${hecho ? ", resuelto" : ""}`
          }, String(i + 1)));
        }))
      ]
    };
  }

  async function paginaPartida(tipo, dif, tomo, numero) {
    const puzles = await PG.cargarTomo(tipo.id, dif.id, tomo);
    const datos = puzles[numero - 1];
    if (!datos) return noEncontrada();
    const rutaTomo = `#/${tipo.id}/${dif.id}/${tomo}`;
    const raiz = el("div", { class: `partida partida-${tipo.id}` });
    return {
      nombre: "partida", titulo: `${tipo.nombre} ${dif.nombre} ${numero}`,
      migas: [
        { texto: tipo.nombre, ruta: `#/${tipo.id}` },
        { texto: `${dif.nombre}, tomo ${tomo}`, ruta: rutaTomo },
        { texto: `Puzle ${numero}` }
      ],
      nodos: [
        el("h1", { class: "oculto", tabindex: "-1" }, `${tipo.nombre} ${dif.nombre}, tomo ${tomo}, puzle ${numero}`),
        raiz
      ],
      alMostrar: () => PG.montarPartida({
        raiz, tipo, datos,
        clave: `${tipo.id}/${dif.id}/${tomo}/${numero}`,
        siguiente: numero < puzles.length ? `${rutaTomo}/${numero + 1}` : null,
        volver: rutaTomo
      })
    };
  }

  const noEncontrada = () => mensaje("Esta página no existe", "Puede que el enlace esté incompleto o que el puzle se haya movido.");

  function mensaje(titulo, texto) {
    return {
      nombre: "mensaje", titulo, migas: [{ texto: titulo }],
      nodos: [el("div", { class: "panel mensaje" },
        el("h1", { tabindex: "-1" }, titulo),
        el("p", {}, texto),
        el("a", { class: "boton principal", href: "#/" }, "Ver todos los puzles"))]
    };
  }

  const cabecera = (tipo, titulo, texto) => el("div", { class: "cabecera" },
    icono(tipo),
    el("div", {}, el("h1", { tabindex: "-1" }, titulo), el("p", {}, texto)));

  function contarHechos(tipo, dif, tomo, total) {
    let n = 0;
    for (let i = 1; i <= total; i++) if (PG.completado(tipo, dif, tomo, i)) n++;
    return n;
  }

  /* ---------- Enrutador ---------- */

  async function resolverRuta() {
    const partes = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!partes.length) return portada();
    const [idTipo, idDif, tomo, numero] = partes;
    const tipo = PG.tipos.get(idTipo);
    if (!tipo || partes.length > 4) return noEncontrada();
    if (partes.length === 1) return paginaTipo(tipo);
    const dif = PG.config.dificultades.find((d) => d.id === idDif);
    if (!dif || !PG.tomosDe(tipo.id, dif.id)[tomo - 1]) return noEncontrada();
    return partes.length === 3
      ? paginaTomo(tipo, dif, Number(tomo))
      : paginaPartida(tipo, dif, Number(tomo), Number(numero));
  }

  async function navegar(primera) {
    const mio = ++turno;
    let pagina;
    try {
      pagina = await resolverRuta();
    } catch (error) {
      console.error(error);
      pagina = mensaje("No se pudo cargar el tomo", "Comprueba tu conexión y vuelve a intentarlo.");
    }
    if (mio !== turno) return; // se ha navegado a otro sitio mientras cargaba
    if (popup.open) popup.close();
    if (desmontar) desmontar();
    document.body.dataset.vista = pagina.nombre;
    document.title = pagina.titulo ? `${pagina.titulo} · ${PG.config.titulo}` : PG.config.titulo;
    pintarBarra(pagina.migas);
    vista.replaceChildren(...pagina.nodos);
    desmontar = pagina.alMostrar ? pagina.alMostrar() : null;
    if (primera !== true) {
      window.scrollTo(0, 0);
      const h1 = vista.querySelector("h1");
      if (h1) h1.focus({ preventScroll: true });
    }
  }

  PG.cargarTipos().then(() => {
    window.addEventListener("hashchange", navegar);
    navegar(true);
  }).catch((error) => {
    console.error(error);
    vista.replaceChildren(el("p", { class: "panel mensaje" }, "No se pudieron cargar los puzles. Recarga la página para intentarlo de nuevo."));
  });
})();
