// Combate automático y sin azar: la misma arma contra el mismo enemigo da siempre lo mismo.
// Así, si pierdes, la respuesta está en la forja y no en repetir hasta tener suerte.
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});
  const C = Forja.contenido || require('./contenido.js').contenido;
  const R = Forja.reglas || require('./reglas.js');
  const PASO = 0.1;

  function atributos(arma) {
    const { dano, efectos } = arma ? R.calcular(arma) : { dano: C.combate.punos, efectos: {} };
    return { dano, ef: nombre => (efectos[nombre] || 0) * C.efectos[nombre].valor };
  }

  // Un enemigo sin "dano" no hace daño: se usa para el farmeo, que nunca se pierde.
  // Devuelve {gana, tiempo, vida, vidaEnemigo, hecho, parado, traza: [{t, vida, enemigo, golpe, recibido}]}
  // vida y vidaEnemigo van de 0 a 1; parado es el daño que se comió el blindaje.
  function combatir(arma, enemigo) {
    const { dano, ef } = atributos(arma);
    const vidaMax = C.combate.vida + ef('Aguante');
    const ritmo = 1 / (1 + ef('Rapidez'));
    const blindaje = Math.max(0, enemigo.blindaje - ef('Perforar'));
    const ritmoEnemigo = enemigo.dano ? (enemigo.ritmo * (1 + ef('Lentitud') + ef('Hielo'))) / (1 - Math.min(0.5, ef('Aturdir'))) : Infinity;
    const recibe = enemigo.dano ? Math.max(enemigo.dano * 0.2, enemigo.dano - ef('Bloqueo')) : 0;

    let vida = vidaMax, otra = enemigo.vida, hecho = 0, parado = 0, pasos = 0, mio = ritmo / 2, suyo = ritmoEnemigo;
    const traza = [];
    const dolor = n => { const real = Math.min(n, otra); otra -= real; hecho += real; };
    while (vida > 0 && otra > 0 && pasos * PASO < (enemigo.limite || C.combate.maximo)) {
      const t = ++pasos * PASO;
      let golpe = 0, recibido = 0;
      if (t >= mio) {
        mio += ritmo;
        const fuerza = dano * (1 + ef('Crítico')) * (1 + ef('Furia') * (1 - vida / vidaMax));
        const pasa = fuerza * (fuerza / (fuerza + blindaje)); // el blindaje frena más los golpes flojos
        parado += fuerza - pasa;
        golpe = pasa + ef('Fuego');
      }
      dolor(golpe + (ef('Sangrado') + ef('Veneno') * Math.min(t, 25)) * PASO);
      vida = Math.min(vidaMax, vida + ef('Robo de vida') * PASO);
      if (otra > 0 && t >= suyo) { suyo += ritmoEnemigo; recibido = recibe; vida -= recibe; }
      traza.push({ t, vida: Math.max(0, vida / vidaMax), enemigo: Math.max(0, otra / enemigo.vida), golpe, recibido });
    }
    return { gana: otra <= 0, tiempo: pasos * PASO, vida: Math.max(0, vida / vidaMax), vidaEnemigo: Math.max(0, otra / enemigo.vida), hecho, parado, traza };
  }

  // Qué le ha faltado a un arma que pierde, en una frase.
  function consejo(r) {
    if (r.parado > r.hecho * 0.5) return 'Su blindaje ha parado buena parte de tus golpes. Prueba con Perforar, Fuego o Sangrado, que se lo saltan.';
    if (r.tiempo < 25) return 'Has caído muy pronto. Un mango con Bloqueo o Aguante te da más tiempo.';
    return 'Aguantas, pero te falta fuerza. Mejora el arma o usa un núcleo de más tier.';
  }

  Forja.combate = { combatir, consejo };
  if (typeof module !== 'undefined') module.exports = Forja.combate;
})(globalThis);
