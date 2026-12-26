# Prototipo

## Decidido (2026-12-25)

- **No se empieza hasta que Sergio lo diga.**
- La primera fase es solo esto: hay unos materiales y con ellos se fabrican, mejoran o editan armas y armaduras.
- Simple, rápido y conciso.
- Se hará en HTML, con la skill de Omarchy para crear juegos. Falta comprobar su nombre y que esté instalada.
- Si el juego sigue adelante, después se valorará Godot sin C#.

## Qué puede demostrar esta fase, y qué no

Puede demostrar si fabricar se entiende y resulta agradable en una pantalla de móvil. No puede demostrar si el juego divierte: sin un sitio donde usar el equipo, no hay motivo para elegir una pieza en lugar de otra.

## Propuesta: dos añadidos pequeños

1. **Un botón que da materiales de prueba**, porque sin expediciones se agotan.
2. **Una tarjeta de encargo** con una o dos amenazas y un resultado de «sirve» o «no sirve». Es solo texto y una regla, sin mandar expediciones, y permite probar si hay decisión.

El segundo amplía el alcance decidido, así que solo entra si Sergio lo aprueba.

## Propuesta: contenido inicial

- 2 materiales base y 3 especiales.
- 2 armas y 2 armaduras.
- 1 nivel de mejora por pieza.

## Propuesta: arquitectura

- **Reglas separadas de la pantalla.** Fabricar y mejorar son funciones que no conocen el HTML. Aunque el prototipo se tire, las reglas se pueden trasladar a Godot.
- **Contenido como datos.** Materiales y formas van en una tabla, y una pieza se compone de ellos. Una clase por arma obligaría a programar cada vez que se añade una.
- Nada más por ahora: más capas en un prototipo desechable solo lo retrasan.

## Propuesta: cuándo darlo por bueno

- Alguien que no lo conoce fabrica una pieza sin ayuda en menos de un minuto.
- Con los mismos materiales, dos personas eligen piezas distintas y saben explicar por qué.
