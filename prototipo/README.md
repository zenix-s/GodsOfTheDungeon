# Prototipo: dungeon y forja

Abre `index.html` en el navegador. No hay nada que instalar ni compilar.

Tu personaje farmea solo en la zona elegida, también con el juego cerrado (hasta 8 horas). Con lo que trae se forjan, mejoran y desmontan espadas, y se fusionan núcleos. Vencer al gólem abre la segunda zona.

| Archivo | Responsabilidad |
|---|---|
| `contenido.js` | Materiales, núcleos, recetas, efectos, zonas, boss y todos los ajustes, como datos |
| `reglas.js` | Forjar, mejorar, desmontar y fusionar. Funciones puras, con el azar como parámetro |
| `combate.js` | Combate automático y sin azar, igual para enemigos y bosses |
| `dungeon.js` | Farmeo por tiempo, zonas, arma equipada y boss. Funciones puras |
| `escena.js`, `escena-dungeon.js` | Dibujo del taller, las armas y la dungeon |
| `juego.js` | Pantallas, controles, reloj y guardado local |

Pruebas de las reglas: `node --test prototipo/reglas.test.js prototipo/dungeon.test.js`

Fuera de esta versión: ayudantes, gacha, encantamientos, armaduras, otras armas y más bosses.
