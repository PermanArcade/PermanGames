/*
  Idiomas. El primero de `idiomas` en config.js es el principal: sus textos se usan
  cuando falta una traducción.
    PG.t("deshacer")            texto de la interfaz   (idiomas/<id>.js → interfaz)
    PG.t("connect.antes", 3, 2) texto de un tipo       (idiomas/<id>.js → tipos.connect.textos)
    PG.texto(valor)             valor suelto: "texto" o { es: "…", en: "…" }
*/
(function () {
  "use strict";

  const PG = window.PermanGames;
  const textos = {};
  const dificultades = {};
  const principal = () => PG.config.idiomas[0].id;
  const existe = (id) => PG.config.idiomas.some((i) => i.id === id);

  /* Busca una ruta de claves en el idioma actual y, si no está, en el principal */
  function buscar(origen, ...ruta) {
    for (const id of [PG.idioma, principal()]) {
      const valor = ruta.reduce((o, k) => (o ? o[k] : undefined), origen[id]);
      if (valor !== undefined) return valor;
    }
    return undefined;
  }

  Object.assign(PG, {
    idioma: null,
    textos,
    dificultades,

    definirTextos(id, contenido) { textos[id] = contenido; },
    definirDificultades(contenido, id = principal()) { dificultades[id] = contenido; },

    /* { resumen, medidas } de una dificultad, o null si no está descrita */
    infoDificultad: (tipo, dificultad) => buscar(dificultades, tipo, dificultad) || null,

    /* "nombre", "descripcion" o "reglas" de un tipo de puzle */
    textoTipo: (tipo, campo) => buscar(textos, "tipos", tipo, campo),

    t(clave, ...valores) {
      const [a, b] = clave.split(".");
      const texto = b ? buscar(textos, "tipos", a, "textos", b) : buscar(textos, "interfaz", a);
      if (texto === undefined) return clave;
      return typeof texto === "function" ? texto(...valores) : texto;
    },

    texto(valor) {
      if (!valor || typeof valor !== "object" || Array.isArray(valor)) return valor;
      return valor[PG.idioma] || valor[principal()];
    },

    /* Idioma elegido antes, si no el del navegador, si no el principal */
    async iniciarIdioma() {
      const guardado = PG.almacen.leer("idioma");
      PG.ponerIdioma(existe(guardado) ? guardado : principal())
      await Promise.all(PG.config.idiomas.flatMap(({ id }) => [
        PG.cargarScript(`idiomas/${id}.js`),
        PG.cargarScript(id === principal() ? "datos/dificultades.js" : `datos/dificultades.${id}.js`)
      ]).map((carga) => carga.catch((e) => console.error(e)))); // sin traducción se ve el principal
    },

    ponerIdioma(id) {
      PG.idioma = id;
      document.documentElement.lang = id;
    },

    elegirIdioma(id) {
      PG.ponerIdioma(id);
      PG.almacen.guardar("idioma", id);
    }
  });
})();
