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

  try {
    await PG.cargarTipos({ estilos: false });
    for (const [id, tipo] of PG.tipos) {
      for (const d of PG.config.dificultades) {
        const tomos = PG.tomosDe(id, d.id);
        if (!PG.infoDificultad(id, d.id)) {
          anotar(`${tipo.nombre}, ${d.nombre.toLowerCase()}`, ["Falta su descripción en datos/dificultades.js."]);
        }
        for (let t = 1; t <= tomos.length; t++) {
          const nombre = `${tipo.nombre}, ${d.nombre.toLowerCase()}, tomo ${t}`;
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
