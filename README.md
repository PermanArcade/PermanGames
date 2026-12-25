# PermanGames

Web de puzles de lógica interactivos. HTML, CSS y JavaScript puros: sin dependencias ni compilación.

## Verla y publicarla

- **En tu ordenador:** abre `index.html` con doble clic.
- **En GitHub Pages:** sube el contenido de esta carpeta a la raíz de un repositorio y, en *Settings → Pages*, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.

El nombre del creador, el título y las dificultades se cambian en `js/config.js`.

## Estructura

```
index.html              página única
validar.html            comprueba que todos los puzles son correctos
css/estilos.css         estilo general (colores en :root)
css/puzles/<tipo>.css   estilo de cada tablero
js/config.js            título, creador, tipos y dificultades
js/nucleo.js            registro, carga de archivos y guardado
js/app.js               pantallas y navegación
js/partida.js           motor común: deshacer, comprobar, cronómetro, guardado
js/puzles/<tipo>.js     reglas y tablero de cada tipo
datos/catalogo.js       qué tomos hay publicados
datos/dificultades.js   textos del botón «i» de cada dificultad
datos/<tipo>/<dificultad>-<tomo>.js
```

## Añadir un puzle a un tomo

1. Añade un objeto **al final** de la lista `puzles` del tomo. El progreso de los jugadores se guarda por posición, así que no cambies el orden de los ya publicados.
2. Actualiza el número de ese tomo en `datos/catalogo.js`.
3. Abre `validar.html`.

## Añadir un tomo

1. Crea, por ejemplo, `datos/sudoku/medio-1.js`:

   ```js
   PermanGames.registrarTomo({
     tipo: "sudoku",
     dificultad: "medio",   // facil, medio, dificil, experto, maestro
     tomo: 1,
     puzles: [ { /* … */ }, { /* … */ } ]
   });
   ```
2. En `datos/catalogo.js`, añade a la lista de esa dificultad cuántos puzles tiene: `medio: [2]`. Para un segundo tomo de 12, `medio: [2, 12]`.
3. Abre `validar.html`.

## Formato de cada puzle

No hace falta escribir ninguna solución: se calcula o se deduce de los datos.

| Tipo | Campo | Caracteres |
|---|---|---|
| Sudoku | `pistas`: 9 cadenas de 9 | `1`-`9` pista, `.` vacía |
| Laberinto | `mapa` | `#` muro, espacio paso, `E` entrada, `S` salida |
| Nonograma | `titulo` y `dibujo` (la solución) | `#` pintada, `.` vacía |
| Bridges | `mapa` | `1`-`8` isla, `.` agua |
| Connect | `mapa`, casillas separadas por espacios | número, `.` vacía, `\|` muro entre dos casillas, `_` pegado a una casilla: muro debajo |

- **Laberinto:** uno de F×C casillas ocupa (2F+1)×(2C+1) caracteres. Las casillas están en las posiciones impares, contando desde 0, y entre ellas va el muro o el paso.
- **Nonograma:** las pistas numéricas salen solas del dibujo. El título se ve al resolverlo.

- **Connect:** `"1 . | 2_"` son tres casillas: el 1, una vacía con un muro a su derecha y el 2 con un muro debajo. El trazo va del 1 al número más alto.

## Describir las dificultades

El botón «i» de cada dificultad muestra lo que haya en `datos/dificultades.js`: un `resumen` y las `medidas` que quieras (`"nombre": "valor"`). Son textos informativos; no cambian los puzles. Si una dificultad no tiene descripción, el botón no aparece.

## Añadir un tipo de puzle

1. Añade su id a `tipos` en `js/config.js` y una entrada en `datos/catalogo.js` y en `datos/dificultades.js`.
2. Crea `css/puzles/<id>.css` y `js/puzles/<id>.js`:

   ```js
   PermanGames.registrarTipo({
     id: "kakuro",
     nombre: "Kakuro",
     descripcion: "Frase para la portada.",
     color: "#7a5bd0",                 // fondo del icono
     icono: `<path …/>`,               // SVG interior, lienzo de 48×48
     reglas: ["…"],

     estadoInicial(datos) {},          // objeto serializable a JSON
     resuelto(datos, estado) {},       // true o false
     validar(datos) {},                // lista de problemas, vacía si está bien
     comprobar(datos, estado) {},      // opcional: ids de los errores
     aviso(datos, estado) {},          // opcional: texto de ayuda

     montar(ctx) {
       // Dibuja en ctx.tablero y pon los botones en ctx.controles.
       // En cada jugada: ctx.aplicar(nuevoEstado), sin modificar ctx.estado.
       return {
         pintar(estado, errores) {},   // errores: Set con lo que devuelve comprobar()
         tecla(tecla, evento) {}       // opcional: devuelve true si la has usado
       };
     }
   });
   ```

Deshacer, rehacer, reiniciar, cronómetro, guardado y pantalla final ya los pone el motor. `sudoku.js` es un buen ejemplo de partida.

## Créditos

Contornos del globo: Natural Earth, dominio público.

Tipografía Istok Web, con licencia SIL OFL (`recursos/fuentes/LICENSE`).
