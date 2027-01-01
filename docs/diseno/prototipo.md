# Prototipo

## Decidido

- La primera fase es solo esto: hay unos materiales y con ellos se fabrican, mejoran o editan armas y armaduras (2026-12-25).
- Simple, rápido y conciso (2026-12-25).
- Se hace en HTML. Si el juego sigue adelante, después se valorará Godot sin C# (2026-12-25).
- Se empieza por **fabricar el arma** (2026-12-31).
- La forja funciona por componentes, sin minijuego (2027-01-01). Las reglas están en [fabricacion.md](fabricacion.md).

El código está en el [PR 2](https://github.com/zenix-s/GodsOfTheDungeon/pull/2). Sergio pensaba usar la skill de Omarchy para crear juegos; el prototipo actual no la usa.

## Qué puede demostrar esta fase, y qué no

Puede demostrar si fabricar se entiende y resulta agradable en una pantalla de móvil. No puede demostrar si el juego divierte: sin un sitio donde usar el equipo, no hay motivo para elegir una pieza en lugar de otra.

## Segunda fase: una zona y un boss

**Decidido** (2027-01-01): el prototipo añade una zona que farmea sola y un boss. Lo que sigue es la propuesta para hacerlo con lo mínimo.

- **Dos zonas.** La primera está abierta. La segunda se abre al vencer al boss y da materiales de más rango.
- **Solo el personaje principal**, con un arma equipada. El ritmo de farmeo depende de la fuerza del arma. Sin arma también se farmea, más despacio, para que nadie se quede bloqueado.
- **Un boss: el gólem.** Es un combate automático con tiempo límite. Su blindaje reduce el daño, y el efecto de perforar lo atraviesa. Perforar se consigue con materiales de la primera zona.
- **La debilidad se ve antes de entrar**, y al perder se explica por qué. Perder no quita nada.
- **Farmeo con el juego cerrado**, hasta 8 horas, con un resumen al volver.
- El farmeo sustituye al botón de materiales de prueba.

Quedan fuera los ayudantes, el gacha, los encantamientos, las armaduras y otros bosses.

La fase sale bien si:

- El gólem cae en la primera sesión, en unos 10 minutos.
- Con perforar se vence bastante antes que a fuerza bruta, pero la fuerza bruta también acaba funcionando.
- Después de ganar apetece forjar algo con los materiales nuevos.

### Cómo ha quedado en el prototipo

Hecho el 2027-01-01 en el PR 2. Son elecciones de Claude para poder probarlo, **sin confirmar por Sergio**.

- **El combate no tiene azar.** La misma arma contra el mismo enemigo da siempre el mismo resultado.
- **El blindaje frena más los golpes flojos:** daño × daño / (daño + blindaje). Restar una cantidad fija hacía inútil un poco de perforar.
- **Gólem:** 1100 de vida, 300 de blindaje y 30 segundos de límite. Con núcleo de tier 2, tres huesos y un mango de bloqueo bastan sin mejoras. Con tres hierros hace falta llegar a +3.
- **Cada victoria contra el boss enseña la siguiente receta de fusión**, también al repetirlo.
- **Los núcleos de tier 1 caen al farmear:** 5 % por enemigo en la primera zona y 8 % en la segunda.

Lo que enseñan las simulaciones:

- Preparando hueso, el gólem cae en 6,5 minutos de mediana. El 80 % central de las partidas está entre 3 y 11,5.
- Usando solo hierro cae siempre, en 9,5 minutos de mediana. El 80 % central está entre 5,3 y 17,8. La fuerza bruta funciona y llega más tarde, como se buscaba.
- La diferencia entre ambas es pequeña, porque lo que más tarda es juntar tres núcleos ígneos. Si al jugar no se nota la ventaja de elegir bien, hay que ajustar eso.
- En 8 horas con el juego cerrado salen miles de materiales, y una espada cuesta 5. Los costes tendrán que crecer por zona, o perder un arma no dolerá.

## Propuesta: dos añadidos pequeños

1. **Un botón que da materiales de prueba**, porque sin farmeo se agotan.
2. **Una tarjeta de encargo** con una o dos amenazas y un resultado de «sirve» o «no sirve». Es solo texto y una regla, sin combate, y permite probar si hay decisión.

El segundo amplía el alcance decidido, así que solo entra si Sergio lo aprueba.

## Propuesta: contenido inicial

- 1 tipo de arma, la espada, con hoja, mango y núcleo.
- 4 materiales que sirvan para hoja y mango: 2 de rango bajo y 2 de rango alto.
- 2 tiers de núcleo y 1 receta de fusión.
- Mejorar y desmontar. El encantamiento queda fuera, porque es del midgame.

## Propuesta: arquitectura

- **Reglas separadas de la pantalla.** Fabricar y mejorar son funciones que no conocen el HTML. Aunque el prototipo se tire, las reglas se pueden trasladar a Godot.
- **Contenido como datos.** El efecto de cada material en cada parte va en una tabla, y un arma es la composición de sus tres partes. Una clase por arma obligaría a programar cada vez que se añade una.
- **El tiempo entra como dato.** Una función recibe el estado y los segundos pasados, y devuelve el estado nuevo. Sirve igual con el juego abierto y al volver tras horas cerrado, y se puede probar sin esperar.
- Nada más por ahora: más capas en un prototipo desechable solo lo retrasan.

## Propuesta: cuándo darlo por bueno

- Alguien que no lo conoce fabrica una pieza sin ayuda en menos de un minuto.
- Con los mismos materiales, dos personas eligen piezas distintas y saben explicar por qué.
