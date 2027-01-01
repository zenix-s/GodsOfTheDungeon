// Reglas de la dungeon: farmeo continuo, zonas y bosses. Funciones puras, como las de la forja.
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});
  const C = Forja.contenido || require('./contenido.js').contenido;
  const R = Forja.reglas || require('./reglas.js');
  const { combatir } = Forja.combate || require('./combate.js');

  const zona = id => C.zonas.find(z => z.id === id);
  const armaEquipada = estado => estado.armas.find(a => a.id === estado.equipada) || null;

  function abierta(estado, id) {
    const i = C.zonas.findIndex(z => z.id === id);
    return i === 0 || (i > 0 && estado.vencidos.includes(C.zonas[i - 1].boss.id));
  }

  // El combate contra el enemigo de una zona siempre sale igual, así que se calcula una vez por arma.
  const memoria = new WeakMap(), SIN_ARMA = {};
  function combateDeZona(arma, zonaId) {
    const clave = arma || SIN_ARMA;
    if (!memoria.has(clave)) memoria.set(clave, {});
    const zonas = memoria.get(clave);
    return (zonas[zonaId] ??= combatir(arma, zona(zonaId).enemigo));
  }
  const segundosPorBaja = (arma, zonaId) => C.combate.paseo + combateDeZona(arma, zonaId).tiempo;

  function elegirZona(estado, id) {
    if (!abierta(estado, id)) throw new Error('Esa zona está cerrada');
    return { ...estado, zona: id, progreso: 0 };
  }

  function equipar(estado, id) {
    if (!estado.armas.some(a => a.id === id)) throw new Error('Esa arma no existe');
    return { ...estado, equipada: id, progreso: 0 };
  }

  function sortear(pesos, azar) {
    let n = azar * R.total(pesos);
    for (const [id, peso] of Object.entries(pesos)) if ((n -= peso) < 0) return id;
    return Object.keys(pesos)[0];
  }

  // Avanza el farmeo. Sirve igual para un fotograma que para una hora con el juego cerrado.
  // Devuelve {estado, bajas, botin: {materiales, nucleos}}
  function farmear(estado, segundos, azar) {
    const z = zona(estado.zona), porBaja = segundosPorBaja(armaEquipada(estado), z.id);
    const total = estado.progreso + segundos, bajas = Math.floor(total / porBaja);
    const botin = { materiales: {}, nucleos: {} };
    const apuntar = (donde, id) => { donde[id] = (donde[id] || 0) + 1; };
    for (let i = 0; i < bajas; i++) {
      if (azar() < C.farmeo.material) apuntar(botin.materiales, sortear(z.materiales, azar()));
      if (azar() < z.nucleos.probabilidad) apuntar(botin.nucleos, `${z.nucleos.tipos[Math.floor(azar() * z.nucleos.tipos.length)]}:comun`);
    }
    return {
      bajas, botin,
      estado: {
        ...estado,
        progreso: total - bajas * porBaja,
        bajas: estado.bajas + bajas,
        materiales: bajas ? R.sumar(estado.materiales, botin.materiales) : estado.materiales,
        nucleos: bajas ? R.sumar(estado.nucleos, botin.nucleos) : estado.nucleos,
      },
    };
  }

  // Perder no quita nada. Ganar abre la zona siguiente y enseña una receta, también al repetirlo.
  function retarBoss(estado) {
    const { boss } = zona(estado.zona);
    if (!boss) throw new Error('Esta zona no tiene boss');
    const combate = combatir(armaEquipada(estado), boss);
    if (!combate.gana) return { combate, estado, receta: null, primera: false };
    const receta = R.recetaPendiente(estado) || null, primera = !estado.vencidos.includes(boss.id);
    return {
      combate, receta, primera,
      estado: {
        ...estado,
        vencidos: primera ? [...estado.vencidos, boss.id] : estado.vencidos,
        recetas: receta ? [...estado.recetas, receta] : estado.recetas,
      },
    };
  }

  Forja.dungeon = { zona, abierta, armaEquipada, combateDeZona, segundosPorBaja, elegirZona, equipar, farmear, retarBoss };
  if (typeof module !== 'undefined') module.exports = Forja.dungeon;
})(globalThis);
