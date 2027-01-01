// Contenido y ajustes del juego como datos. Para añadir un material basta una fila en "materiales";
// un núcleo nuevo necesita además sus filas en "recetas".
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});

  Forja.contenido = {
    ajustes: {
      danoBase: 4,
      huecos: { hoja: 3, mango: 2 },
      maxMejoras: 3, // la mejora número n cuesta n unidades del material elegido
      recuperado: 0.5, // parte de los materiales que vuelve al desmontar; el núcleo vuelve siempre
    },

    partes: {
      hoja: { nombre: 'Hoja', pista: 'Daño y lo que le pasa al enemigo' },
      mango: { nombre: 'Mango', pista: 'Lo que gana quien la empuña' },
      nucleo: { nombre: 'Núcleo', pista: 'El poder del arma. Su calidad multiplica el daño' },
    },

    // Cada unidad suma un nivel de su efecto. El efecto depende de la parte en la que se usa.
    materiales: {
      hierro: { nombre: 'Hierro', color: '#b9c3cf', dano: 5, hoja: null, mango: 'Bloqueo' },
      roble: { nombre: 'Roble', color: '#b9773f', dano: 1, hoja: 'Aturdir', mango: 'Aguante' },
      glandula: { nombre: 'Glándula de araña', color: '#a9dc45', dano: 2, hoja: 'Veneno', mango: 'Antídoto' },
      seda: { nombre: 'Seda de araña', color: '#e9e4f5', dano: 1, hoja: 'Lentitud', mango: 'Rapidez' },
      colmillo: { nombre: 'Colmillo de lobo', color: '#f2dfae', dano: 3, hoja: 'Sangrado', mango: 'Crítico' },
      hueso: { nombre: 'Hueso antiguo', color: '#d8a9a0', dano: 2, hoja: 'Perforar', mango: 'Furia' },
    },

    nucleos: {
      igneo: { nombre: 'Núcleo ígneo', color: '#ff7a2e', efecto: 'Fuego', apellido: 'de fuego' },
      gelido: { nombre: 'Núcleo gélido', color: '#7fe3ff', efecto: 'Hielo', apellido: 'de hielo' },
      vampirico: { nombre: 'Núcleo vampírico', color: '#ff4f7b', efecto: 'Robo de vida', apellido: 'vampírica' },
    },

    calidades: {
      comun: { nombre: 'Común', nivel: 1, factor: 1 },
      raro: { nombre: 'Raro', nivel: 2, factor: 1.25 },
      epico: { nombre: 'Épico', nivel: 3, factor: 1.6 },
    },

    recetas: {
      'igneo-raro': { nucleo: 'igneo', de: 'comun', a: 'raro', cantidad: 3 },
      'gelido-raro': { nucleo: 'gelido', de: 'comun', a: 'raro', cantidad: 3 },
      'vampirico-raro': { nucleo: 'vampirico', de: 'comun', a: 'raro', cantidad: 3 },
      'igneo-epico': { nucleo: 'igneo', de: 'raro', a: 'epico', cantidad: 3 },
      'gelido-epico': { nucleo: 'gelido', de: 'raro', a: 'epico', cantidad: 3 },
      'vampirico-epico': { nucleo: 'vampirico', de: 'raro', a: 'epico', cantidad: 3 },
    },

    apodos: { Aturdir: 'contundente', Veneno: 'venenosa', Lentitud: 'pegajosa', Sangrado: 'sangrienta', Perforar: 'perforante' },

    inicial: {
      materiales: { hierro: 8, roble: 6, glandula: 4, seda: 4, colmillo: 4, hueso: 4 },
      nucleos: { 'igneo:comun': 4, 'gelido:comun': 2, 'vampirico:comun': 2 },
      recetas: ['igneo-raro'],
    },

    // Sustituye a las expediciones mientras no existan. Además enseña la siguiente receta.
    botin: {
      materiales: { hierro: 4, roble: 3, glandula: 2, seda: 2, colmillo: 2, hueso: 2 },
      nucleos: { 'igneo:comun': 2, 'gelido:comun': 2, 'vampirico:comun': 2 },
    },
  };

  if (typeof module !== 'undefined') module.exports = Forja;
})(globalThis);
