// Reglas de fabricación. Funciones puras: no conocen el HTML ni guardan estado.
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});
  const C = Forja.contenido || require('./contenido.js').contenido;
  const limitar = x => Math.max(0, Math.min(1, x));

  function coste({ forma, metal, especial }) {
    const c = { [metal]: C.formas[forma].coste };
    if (especial !== 'ninguno') c[especial] = 1;
    return c;
  }

  function falta(inventario, diseno) {
    return Object.entries(coste(diseno))
      .filter(([id, n]) => (inventario[id] || 0) < n)
      .map(([id, n]) => ({ id, cantidad: n - (inventario[id] || 0) }));
  }

  function gastar(inventario, diseno) {
    if (falta(inventario, diseno).length) throw new Error('Faltan materiales');
    const resto = { ...inventario };
    for (const [id, n] of Object.entries(coste(diseno))) resto[id] -= n;
    return resto;
  }

  // 1 dentro de la zona del metal; baja hasta 0 al alejarse.
  function puntuarCalor(calor, metal) {
    const [min, max] = C.metales[metal].zona;
    return limitar(1 - Math.max(min - calor, calor - max, 0) / 0.3);
  }

  // distancia: separación entre martillo y marca (0 a 1). frio: 0 recién sacado, 1 frío.
  function puntuarGolpe(distancia, frio) {
    const precision = limitar(1 - Math.max(0, distancia - 0.04) / 0.3);
    return precision * (1 - 0.5 * limitar(frio));
  }

  function puntuacionFinal(calor, golpes) {
    const media = golpes.reduce((a, b) => a + b, 0) / golpes.length;
    return 0.35 * calor + 0.65 * media;
  }

  const calidad = puntuacion => C.calidades.find(q => puntuacion >= q.minimo);

  function crearArma(diseno, puntuacion) {
    const f = C.formas[diseno.forma], m = C.metales[diseno.metal], e = C.especiales[diseno.especial];
    const q = calidad(puntuacion);
    return {
      ...diseno,
      calidad: q.id,
      nombre: `${f.nombre} de ${m.nombre.toLowerCase()}${e.apodo ? ' ' + e.apodo : ''}`,
      dano: Math.round(f.dano * m.potencia * q.factor),
    };
  }

  Forja.reglas = { coste, falta, gastar, puntuarCalor, puntuarGolpe, puntuacionFinal, calidad, crearArma };
  if (typeof module !== 'undefined') module.exports = Forja.reglas;
})(globalThis);
