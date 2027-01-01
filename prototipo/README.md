# Prototipo: la forja

Abre `index.html` en el navegador. No hay nada que instalar ni compilar.

Se juntan componentes en la hoja, el mango y el núcleo de una espada. El rango del material decide qué efectos da, el tier del núcleo cuánta cantidad, y cada unidad (x1, x2, x3) suma más fuerza. Mejorar puede fallar: cada fallo desgasta el núcleo y el tercero desmonta el arma. Al desmontar se puede perder el núcleo, con más riesgo cuanto más desgaste. Los núcleos se fusionan si se tiene la receta. «Botín de prueba» hace de expedición: da materiales, núcleos y la siguiente receta.

| Archivo | Responsabilidad |
|---|---|
| `contenido.js` | Materiales, núcleos, recetas y ajustes (fuerza por unidad, huecos, probabilidades, parte recuperada), como datos |
| `reglas.js` | Forjar, mejorar, desmontar y fusionar. Funciones puras `(estado, orden) -> estado`, trasladables a otro motor |
| `escena.js` | Dibujo del taller y de las armas |
| `juego.js` | Pantallas, controles y guardado local |

Pruebas de las reglas: `node --test prototipo/reglas.test.js`

Fuera de esta versión: armaduras, otras armas y expediciones.
