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
      arana: { nombre: 'Aguijón de araña', rango: 3, color: '#a9dc45', hoja: ['Daño', 'Veneno', 'Lentitud'], mango: ['Rapidez', 'Crítico', 'Bloqueo'] },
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

    // Lo justo para forjar una primera espada sencilla.
    inicial: {
      materiales: { hierro: 3, roble: 2, colmillo: 0, hueso: 0, arana: 0, cuerno: 0 },
      nucleos: { 'igneo:comun': 1 },
      recetas: ['igneo-raro'],
    },

    combate: {
      vida: 100, // del personaje, sin contar el Aguante
      punos: 6, // daño sin arma
      paseo: 1.5, // segundos entre un enemigo y el siguiente
      maximo: 120, // tope de segundos; un boss puede traer el suyo en "limite"
    },

    // Qué hace cada efecto. "valor" es lo que aporta cada punto; la fórmula está en combate.js.
    efectos: {
      Sangrado: { valor: 0.4, texto: 'Daño por segundo que ignora el blindaje' },
      Veneno: { valor: 0.08, texto: 'Daño que crece cada segundo e ignora el blindaje. Mejor en combates largos' },
      Perforar: { valor: 10, texto: 'Atraviesa el blindaje' },
      Lentitud: { valor: 0.02, texto: 'El enemigo ataca más despacio' },
      Aturdir: { valor: 0.01, texto: 'El enemigo pierde parte de sus ataques' },
      Fuego: { valor: 0.5, texto: 'Daño extra en cada golpe que ignora el blindaje' },
      Hielo: { valor: 0.015, texto: 'El enemigo ataca más despacio' },
      'Robo de vida': { valor: 0.15, texto: 'Te cura mientras peleas' },
      Bloqueo: { valor: 0.35, texto: 'Resta daño a cada golpe que recibes' },
      Aguante: { valor: 3, texto: 'Más vida' },
      Crítico: { valor: 0.01, texto: 'Tus golpes hacen más daño' },
      Furia: { valor: 0.03, texto: 'Pegas más fuerte cuanta menos vida te queda' },
      Rapidez: { valor: 0.01, texto: 'Atacas más a menudo' },
    },

    farmeo: {
      material: 0.5, // probabilidad de material por enemigo
      maxAusencia: 8 * 3600, // segundos que se acumulan con el juego cerrado
    },

    // Una zona se abre al vencer al boss de la anterior. Cada una da materiales que no salen en otra.
    zonas: [
      {
        id: 'galeria', nombre: 'Galería de los huesos', enemigos: ['lobo', 'esqueleto'],
        enemigo: { vida: 120, blindaje: 0 },
        materiales: { hierro: 4, roble: 3, colmillo: 3, hueso: 3 }, // peso de cada uno
        nucleos: { probabilidad: 0.05, tipos: ['igneo', 'igneo', 'gelido'] },
        boss: {
          id: 'golem', nombre: 'Gólem de la puerta', vida: 1100, blindaje: 300, dano: 14, ritmo: 1.6, limite: 30,
          rasgo: 'Su blindaje frena los golpes, sobre todo los flojos. El hueso en la hoja da Perforar, que lo atraviesa',
        },
      },
      {
        id: 'nido', nombre: 'Nido de las arañas', enemigos: ['arana', 'diablillo'],
        enemigo: { vida: 320, blindaje: 20 },
        materiales: { arana: 3, cuerno: 2 },
        nucleos: { probabilidad: 0.08, tipos: ['gelido', 'vampirico'] },
        boss: null,
      },
    ],
  };

  if (typeof module !== 'undefined') module.exports = Forja;
})(globalThis);
