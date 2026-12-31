// Contenido del juego como datos: para añadir un arma o un material basta con una fila nueva.
// "perfil" es el medio grosor de la pieza a lo largo de su longitud (t de 0 a 1); la pantalla lo dibuja.
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});

  Forja.contenido = {
    golpes: 5,

    formas: {
      espada: {
        nombre: 'Espada', uso: 'Rápida. Corta bien, rebota en blindaje.',
        dano: 10, coste: 3, largo: 270, mango: 0.24,
        perfil: t => (t < 0.24 ? 5 : t < 0.8 ? 13 - (t - 0.24) * 5 : 10.2 * Math.sqrt(Math.max(0, (1 - t) / 0.2))),
      },
      maza: {
        nombre: 'Maza', uso: 'Lenta. Revienta blindaje.',
        dano: 14, coste: 4, largo: 240, mango: 0.3,
        perfil: t => (t < 0.66 ? 5.5 : 6 + 25 * Math.sqrt(Math.max(0, Math.sin(((t - 0.66) / 0.34) * Math.PI)))),
      },
    },

    // zona: tramo de calor correcto. El acero pega más, pero perdona menos.
    metales: {
      hierro: { nombre: 'Hierro', detalle: 'Fácil de trabajar', potencia: 1, zona: [0.58, 0.82], color: '#a3a9b3' },
      acero: { nombre: 'Acero', detalle: 'Más daño, menos margen', potencia: 1.4, zona: [0.7, 0.82], color: '#d3dfe8' },
    },

    especiales: {
      ninguno: { nombre: 'Sin especial', apodo: '', efecto: null, color: null },
      escama: { nombre: 'Escama ígnea', apodo: 'ígnea', efecto: 'Quema al golpear', color: '#ff7a2e' },
      cristal: { nombre: 'Cristal helado', apodo: 'helada', efecto: 'Congela y frena', color: '#7fe3ff' },
      colmillo: { nombre: 'Colmillo tóxico', apodo: 'tóxica', efecto: 'Envenena poco a poco', color: '#b6ec4f' },
    },

    // Ordenadas de mejor a peor: vale la primera cuyo mínimo se alcanza.
    calidades: [
      { id: 'magistral', nombre: 'Magistral', minimo: 0.8, factor: 1.25 },
      { id: 'buena', nombre: 'Buena', minimo: 0.45, factor: 1 },
      { id: 'tosca', nombre: 'Tosca', minimo: 0, factor: 0.8 },
    ],

    puntuacionAprendiz: 0.6,
    inventarioInicial: { hierro: 12, acero: 8, escama: 2, cristal: 2, colmillo: 2 },
  };

  if (typeof module !== 'undefined') module.exports = Forja;
})(globalThis);
