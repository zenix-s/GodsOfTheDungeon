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

## Después de la forja

Como el juego es un idle incremental, la segunda fase natural es añadir una zona que dé materiales sola y un boss que pruebe el arma. Es el mínimo para saber si el juego engancha. **Propuesta**, pendiente de que Sergio lo pida.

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
