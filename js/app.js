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
  const { el, t } = PG;
  const nombreDe = (dificultad) => PG.texto(dificultad.nombre);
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
    if (migas.length) barra.append(rutaDe(migas));
    barra.append(el("div", { class: "idiomas", role: "group", "aria-label": t("idioma") },
      PG.config.idiomas.map(({ id, nombre }) => el("button", {
        class: "boton", type: "button", lang: id, title: nombre, "aria-label": nombre,
        "aria-pressed": String(id === PG.idioma), "data-idioma": id, onclick: () => cambiarIdioma(id)
      }, id.toUpperCase()))));
  }

  function cambiarIdioma(id) {
    if (id === PG.idioma) return;
    PG.elegirIdioma(id);
    navegar("idioma");
  }

  function rutaDe(migas) {
    const pasos = [{ texto: PG.texto(PG.config.titulo), ruta: "#/" }, ...migas];
    return el("nav", { "aria-label": t("rutaNavegacion") }, el("ol", {}, pasos.map((p, i) =>
      el("li", {}, i === pasos.length - 1
        ? el("span", { "aria-current": "page" }, p.texto)
        : el("a", { href: p.ruta }, p.texto)))));
  }

  /* ---------- Pantallas ---------- */

  function portada() {
    const { titulo, creador, tipos } = PG.config;
    return {
      nombre: "portada", titulo: "", migas: [],
      nodos: [
        el("div", { class: "portada" },
          el("div", {},
            el("h1", { class: "marca", tabindex: "-1" }, PG.texto(titulo)),
            el("p", { class: "subtitulo" }, t("creadoPor"), el("strong", {}, PG.texto(creador)))),
          el("img", { class: "globo", src: "recursos/globo.svg", alt: "", width: "400", height: "400" })),
        el("ul", { class: "tipos" }, tipos.map((id) => {
          const tipo = PG.tipos.get(id);
          return el("li", {}, el("a", { class: "panel tipo", href: `#/${id}` },
            icono(tipo),
            el("span", { class: "tipo-texto" },
              el("strong", {}, tipo.nombre),
              el("span", {}, tipo.descripcion))));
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
              el("h2", {}, nombreDe(d)),
              PG.infoDificultad(tipo.id, d.id) && el("button", {
                class: "boton info", type: "button", "aria-haspopup": "dialog",
                "aria-label": t("infoNivel", nombreDe(d)),
                onclick: () => abrirInfo(tipo, d, nivel)
              }, "i"),
              medidor(nivel)),
            lista.length
              ? el("ul", { class: "tomos" }, lista.map((total, i) => {
                const hechos = contarHechos(tipo.id, d.id, i + 1, total);
                return el("li", {}, el("a", { class: "boton tomo", href: `#/${tipo.id}/${d.id}/${i + 1}` },
                  el("strong", {}, t("tomo", i + 1)),
                  el("span", {}, t("resueltos", hechos, total))));
              }))
              : el("p", { class: "vacio" }, t("proximamente")));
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
          el("h2", { id: "popup-titulo" }, t("tipoNivel", tipo.nombre, nombreDe(dif))),
          medidor(nivel))),
      el("p", {}, resumen),
      el("dl", {}, Object.entries(medidas).map(([nombre, valor]) =>
        el("div", {}, el("dt", {}, nombre), el("dd", {}, valor)))),
      el("button", { class: "boton principal", type: "button", onclick: () => popup.close() }, t("entendido"))));
    popup.showModal();
  }

  async function paginaTomo(tipo, dif, tomo) {
    const puzles = await PG.cargarTomo(tipo.id, dif.id, tomo);
    return {
      nombre: "tomo", titulo: `${tipo.nombre}, ${t("nivelTomo", nombreDe(dif), tomo)}`,
      migas: [{ texto: tipo.nombre, ruta: `#/${tipo.id}` }, { texto: t("nivelTomo", nombreDe(dif), tomo) }],
      nodos: [
        cabecera(tipo, t("tomo", tomo), t("elige", tipo.nombre, nombreDe(dif))),
        el("ul", { class: "panel numeros" }, puzles.map((_, i) => {
          const hecho = PG.completado(tipo.id, dif.id, tomo, i + 1);
          return el("li", {}, el("a", {
            class: `boton numero${hecho ? " hecho" : ""}`,
            href: `#/${tipo.id}/${dif.id}/${tomo}/${i + 1}`,
            "aria-label": t(hecho ? "puzleResuelto" : "puzle", i + 1)
          }, String(i + 1)));
        }))
      ]
    };
  }

  async function paginaPartida(tipo, dif, tomo, numero, retomar) {
    const puzles = await PG.cargarTomo(tipo.id, dif.id, tomo);
    const datos = puzles[numero - 1];
    if (!datos) return noEncontrada();
    const rutaTomo = `#/${tipo.id}/${dif.id}/${tomo}`;
    const raiz = el("div", { class: `partida partida-${tipo.id}` });
    return {
      nombre: "partida", titulo: `${t("tipoNivel", tipo.nombre, nombreDe(dif))} ${numero}`,
      migas: [
        { texto: tipo.nombre, ruta: `#/${tipo.id}` },
        { texto: t("nivelTomo", nombreDe(dif), tomo), ruta: rutaTomo },
        { texto: t("puzle", numero) }
      ],
      nodos: [
        el("h1", { class: "oculto", tabindex: "-1" }, `${tipo.nombre}, ${t("nivelTomo", nombreDe(dif), tomo)}, ${t("puzle", numero)}`),
        raiz
      ],
      alMostrar: () => PG.montarPartida({
        raiz, tipo, datos,
        clave: `${tipo.id}/${dif.id}/${tomo}/${numero}`,
        siguiente: numero < puzles.length ? `${rutaTomo}/${numero + 1}` : null,
        volver: rutaTomo,
        retomar
      })
    };
  }

  const noEncontrada = () => mensaje(t("noExiste"), t("noExisteTexto"));

  function mensaje(titulo, texto) {
    return {
      nombre: "mensaje", titulo, migas: [{ texto: titulo }],
      nodos: [el("div", { class: "panel mensaje" },
        el("h1", { tabindex: "-1" }, titulo),
        el("p", {}, texto),
        el("a", { class: "boton principal", href: "#/" }, t("verTodos")))]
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

  async function resolverRuta(retomar) {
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
      : paginaPartida(tipo, dif, Number(tomo), Number(numero), retomar);
  }

  /* modo: "inicio", "idioma" (misma pantalla en otro idioma) o "ruta" */
  async function navegar(modo) {
    const mio = ++turno;
    let pagina;
    try {
      pagina = await resolverRuta(modo === "idioma");
    } catch (error) {
      console.error(error);
      pagina = mensaje(t("noCarga"), t("noCargaTexto"));
    }
    if (mio !== turno) return; // se ha navegado a otro sitio mientras cargaba
    if (popup.open) popup.close();
    if (desmontar) desmontar();
    document.body.dataset.vista = pagina.nombre;
    document.title = pagina.titulo ? `${pagina.titulo} · ${PG.texto(PG.config.titulo)}` : PG.texto(PG.config.titulo);
    document.querySelector("meta[name=description]").content = t("descripcionWeb");
    pintarBarra(pagina.migas);
    vista.replaceChildren(...pagina.nodos);
    desmontar = pagina.alMostrar ? pagina.alMostrar() : null;
    if (modo === "idioma") barra.querySelector(`[data-idioma="${PG.idioma}"]`).focus({ preventScroll: true });
    if (modo === "ruta") {
      window.scrollTo(0, 0);
      const h1 = vista.querySelector("h1");
      if (h1) h1.focus({ preventScroll: true });
    }
  }

  PG.cargarTipos().then(() => {
    window.addEventListener("hashchange", () => navegar("ruta"));
    navegar("inicio");
  }).catch((error) => {
    console.error(error);
    vista.replaceChildren(el("p", { class: "panel mensaje" }, "No se pudieron cargar los puzles. Recarga la página. / The puzzles couldn't be loaded. Reload the page."));
  });
})();
