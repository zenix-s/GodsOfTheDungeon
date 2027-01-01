// Contenido y ajustes del juego como datos. Para añadir un material basta una fila en "materiales";
// un núcleo nuevo necesita además sus filas en "recetas".
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});

  Forja.contenido = {
    ajustes: {
      fuerza: 10, // puntos de cada unidad con tier 1, a repartir entre los efectos del material
      huecos: { hoja: 3, mango: 2 },
      maxMejoras: 3, // la mejora número n cuesta n unidades del material elegido
      recuperado: 0.5, // parte de los materiales que vuelve al desmontar
      exitoMejora: [0.8, 0.6, 0.4], // primera, segunda y tercera mejora
      maxFallos: 3, // fallos que aguanta un arma recién forjada; se guarda en cada arma
      perdidaNucleo: [0.1, 0.3, 0.6, 0.8], // al desmontar, según los fallos que arrastra el núcleo
    },

    partes: {
      hoja: { nombre: 'Hoja', pista: 'Más rango da más efectos, pero se reparten la fuerza' },
      mango: { nombre: 'Mango', pista: 'Ventajas para quien la empuña, también repartidas' },
      nucleo: { nombre: 'Núcleo', pista: 'Su tier multiplica todo lo demás' },
    },

    // El rango decide cuántos efectos distintos puede dar un material: con rango 1, solo uno.
    // Cada unidad reparte la misma fuerza entre sus efectos: poco rango concentra, mucho rango diversifica.
    materiales: {
      hierro: { nombre: 'Hierro', rango: 1, color: '#b9c3cf', hoja: ['Daño'], mango: ['Bloqueo'] },
      roble: { nombre: 'Roble', rango: 1, color: '#b9773f', hoja: ['Daño'], mango: ['Aguante'] },
      colmillo: { nombre: 'Colmillo de lobo', rango: 2, color: '#f2dfae', hoja: ['Daño', 'Sangrado'], mango: ['Crítico', 'Bloqueo'] },
      hueso: { nombre: 'Hueso antiguo', rango: 2, color: '#d8a9a0', hoja: ['Daño', 'Perforar'], mango: ['Furia', 'Aguante'] },
      arana: { nombre: 'Aguijón de araña', rango: 3, color: '#a9dc45', hoja: ['Daño', 'Veneno', 'Lentitud'], mango: ['Rapidez', 'Antídoto', 'Crítico'] },
      cuerno: { nombre: 'Cuerno oscuro', rango: 3, color: '#b07be0', hoja: ['Daño', 'Aturdir', 'Perforar'], mango: ['Furia', 'Aguante', 'Bloqueo'] },
    },

    nucleos: {
      igneo: { nombre: 'Núcleo ígneo', color: '#ff7a2e', efecto: 'Fuego', apellido: 'de fuego' },
      gelido: { nombre: 'Núcleo gélido', color: '#7fe3ff', efecto: 'Hielo', apellido: 'de hielo' },
      vampirico: { nombre: 'Núcleo vampírico', color: '#ff4f7b', efecto: 'Robo de vida', apellido: 'vampírica' },
    },

    // El tier del núcleo multiplica todo lo que dan la hoja, el mango y el propio núcleo.
    calidades: {
      comun: { nombre: 'Tier 1', nivel: 1, factor: 1 },
      raro: { nombre: 'Tier 2', nivel: 2, factor: 2 },
      epico: { nombre: 'Tier 3', nivel: 3, factor: 3 },
    },

    recetas: {
      'igneo-raro': { nucleo: 'igneo', de: 'comun', a: 'raro', cantidad: 3 },
      'gelido-raro': { nucleo: 'gelido', de: 'comun', a: 'raro', cantidad: 3 },
      'vampirico-raro': { nucleo: 'vampirico', de: 'comun', a: 'raro', cantidad: 3 },
      'igneo-epico': { nucleo: 'igneo', de: 'raro', a: 'epico', cantidad: 3 },
      'gelido-epico': { nucleo: 'gelido', de: 'raro', a: 'epico', cantidad: 3 },
      'vampirico-epico': { nucleo: 'vampirico', de: 'raro', a: 'epico', cantidad: 3 },
    },

    apodos: { Aturdir: 'contundente', Veneno: 'venenosa', Sangrado: 'sangrienta', Perforar: 'perforante' },

    inicial: {
      materiales: { hierro: 8, roble: 6, colmillo: 4, hueso: 4, arana: 3, cuerno: 3 },
      nucleos: { 'igneo:comun': 4, 'gelido:comun': 2, 'vampirico:comun': 2 },
      recetas: ['igneo-raro'],
    },

    // Sustituye a las expediciones mientras no existan. Además enseña la siguiente receta.
    botin: {
      materiales: { hierro: 4, roble: 3, colmillo: 2, hueso: 2, arana: 1, cuerno: 1 },
      nucleos: { 'igneo:comun': 2, 'gelido:comun': 2, 'vampirico:comun': 2 },
    },
  };

  if (typeof module !== 'undefined') module.exports = Forja;
})(globalThis);
