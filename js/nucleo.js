/* Núcleo: registro de tipos y tomos, carga de archivos, guardado y utilidades. */
(function () {
  "use strict";

  const tipos = new Map();
  const tomos = new Map();
  const scripts = new Map();
  const PREFIJO = "permangames:";

  const claveTomo = (tipo, dificultad, tomo) => `${tipo}/${dificultad}/${tomo}`;

  const PG = window.PermanGames = {
    config: null,
    catalogo: {},
    tipos,

    configurar(config) { PG.config = config; },
    definirCatalogo(catalogo) { PG.catalogo = catalogo; },

    /* Lo llama cada js/puzles/<id>.js. El nombre, la descripción y las reglas
       salen de idiomas/<idioma>.js, salvo que el propio tipo los defina. */
    registrarTipo(tipo) {
      for (const campo of ["nombre", "descripcion", "reglas"]) {
        const propio = tipo[campo];
        Object.defineProperty(tipo, campo, {
          get: () => PG.texto(propio) || PG.textoTipo(tipo.id, campo) || (campo === "reglas" ? [] : tipo.id)
        });
      }
      tipos.set(tipo.id, tipo);
    },

    /* Lo llama cada datos/<tipo>/<dificultad>-<tomo>.js */
    registrarTomo(t) { tomos.set(claveTomo(t.tipo, t.dificultad, t.tomo), t.puzles); },

    /* Lista con el número de puzles de cada tomo publicado */
    tomosDe(tipo, dificultad) {
      return (PG.catalogo[tipo] && PG.catalogo[tipo][dificultad]) || [];
    },

    /* Se usan etiquetas <script> en vez de fetch() o módulos para que la web
       funcione también abriendo index.html con doble clic. */
    cargarScript(ruta) {
      if (!scripts.has(ruta)) {
        scripts.set(ruta, new Promise((ok, mal) => {
          const s = document.createElement("script");
          s.src = ruta;
          s.onload = ok;
          s.onerror = () => {
            scripts.delete(ruta);
            s.remove();
            mal(new Error(`No se pudo cargar ${ruta}`));
          };
          document.head.append(s);
        }));
      }
      return scripts.get(ruta);
    },

    async cargarTipos({ estilos = true } = {}) {
      const idiomas = PG.iniciarIdioma();
      if (estilos) {
        for (const id of PG.config.tipos) {
          document.head.append(PG.el("link", { rel: "stylesheet", href: `css/puzles/${id}.css` }));
        }
      }
      await Promise.all(PG.config.tipos.map((id) => PG.cargarScript(`js/puzles/${id}.js`)));
      await idiomas;
    },

    async cargarTomo(tipo, dificultad, tomo) {
      const clave = claveTomo(tipo, dificultad, tomo);
      if (!tomos.has(clave)) {
        const ruta = `datos/${tipo}/${dificultad}-${tomo}.js`;
        await PG.cargarScript(ruta);
        if (!tomos.has(clave)) {
          throw new Error(`${ruta} se ha cargado, pero su tipo, dificultad o tomo no coincide con el nombre del archivo`);
        }
      }
      return tomos.get(clave);
    },

    /* Progreso en este navegador. Si el almacenamiento está bloqueado, se juega sin guardar. */
    almacen: {
      leer(clave) {
        try { return JSON.parse(localStorage.getItem(PREFIJO + clave)); } catch { return null; }
      },
      guardar(clave, valor) {
        try { localStorage.setItem(PREFIJO + clave, JSON.stringify(valor)); } catch { /* sin guardado */ }
      }
    },

    completado(tipo, dificultad, tomo, numero) {
      const g = PG.almacen.leer(`${claveTomo(tipo, dificultad, tomo)}/${numero}`);
      return Boolean(g && g.completado);
    },

    /* el("a", { class: "boton", href: "#/" }, "Texto", otroNodo) */
    el(etiqueta, atributos = {}, ...hijos) {
      return rellenar(document.createElement(etiqueta), atributos, hijos);
    },
    svg(etiqueta, atributos = {}, ...hijos) {
      return rellenar(document.createElementNS("http://www.w3.org/2000/svg", etiqueta), atributos, hijos);
    }
  };

  function rellenar(nodo, atributos, hijos) {
    for (const [nombre, valor] of Object.entries(atributos)) {
      if (valor === undefined || valor === null || valor === false) continue;
      if (nombre.startsWith("on")) nodo.addEventListener(nombre.slice(2), valor);
      else if (nombre === "html") nodo.innerHTML = valor; // solo para iconos propios
      else nodo.setAttribute(nombre, valor === true ? "" : valor);
    }
    nodo.append(...hijos.flat().filter((h) => h !== null && h !== undefined && h !== false));
    return nodo;
  }
})();
