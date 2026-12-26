/* Herramienta para el desarrollador: revisa el formato y la solución única de todos los tomos. */
(async function () {
  "use strict";

  const PG = window.PermanGames;
  const { el } = PG;
  const lista = document.getElementById("lista");
  let total = 0, fallos = 0;

  const anotar = (texto, errores) => {
    if (errores.length) fallos++;
    lista.append(el("li", { class: errores.length ? "fallo" : null },
      `${errores.length ? "✗" : "✓"} ${texto}${errores.length ? `: ${errores.join(" ")}` : ""}`));
  };

  /* Claves que están en el idioma principal y faltan en el otro. `opacas`: claves cuyo interior no se compara. */
  function sinTraducir(base, otro, ruta = "", opacas = []) {
    return Object.entries(base || {}).flatMap(([k, v]) => {
      if (!otro || otro[k] === undefined) return [ruta + k];
      const anidado = v && typeof v === "object" && !Array.isArray(v) && !opacas.includes(k);
      return anidado ? sinTraducir(v, otro[k], `${ruta}${k}.`, opacas) : [];
    });
  }

  try {
    await PG.cargarTipos({ estilos: false });
    const [principal, ...otros] = PG.config.idiomas;
    PG.ponerIdioma(principal.id);
    for (const { id, nombre } of otros) {
      const faltan = [
        ...sinTraducir(PG.textos[principal.id], PG.textos[id]).map((k) => `idiomas/${id}.js: ${k}`),
        ...sinTraducir(PG.dificultades[principal.id], PG.dificultades[id], "", ["medidas"]).map((k) => `datos/dificultades.${id}.js: ${k}`),
        ...PG.config.dificultades.filter((d) => !d.nombre[id]).map((d) => `js/config.js: ${d.id}`)
      ];
      anotar(`Traducción: ${nombre}`, faltan.length ? [`Falta ${faltan.join("; ")}.`] : []);
    }
    for (const [id, tipo] of PG.tipos) {
      for (const d of PG.config.dificultades) {
        const tomos = PG.tomosDe(id, d.id);
        if (!PG.infoDificultad(id, d.id)) {
          anotar(`${tipo.nombre}, ${PG.texto(d.nombre).toLowerCase()}`, ["Falta su descripción en datos/dificultades.js."]);
        }
        for (let t = 1; t <= tomos.length; t++) {
          const nombre = `${tipo.nombre}, ${PG.texto(d.nombre).toLowerCase()}, tomo ${t}`;
          let puzles;
          try {
            puzles = await PG.cargarTomo(id, d.id, t);
          } catch (e) {
            anotar(nombre, [`${e.message}.`]);
            continue;
          }
          if (puzles.length !== tomos[t - 1]) {
            anotar(nombre, [`catalogo.js indica ${tomos[t - 1]} puzles, pero el archivo tiene ${puzles.length}.`]);
          }
          puzles.forEach((datos, i) => {
            total++;
            let errores;
            try { errores = tipo.validar(datos); } catch (e) { errores = [`Datos mal formados (${e.message}).`]; }
            anotar(`${nombre}, puzle ${i + 1}`, errores);
          });
        }
      }
    }
    document.getElementById("resumen").textContent = fallos
      ? `Puzles revisados: ${total}. Problemas encontrados: ${fallos}.`
      : `Puzles revisados: ${total}. Todo correcto.`;
  } catch (e) {
    document.getElementById("resumen").textContent = `No se pudo validar: ${e.message}`;
  }
})();
