// Reglas de la forja. Funciones puras: reciben el estado y devuelven uno nuevo, sin conocer el HTML.
// El azar entra como parámetro (un número de 0 a 1), así cada caso se puede probar.
// estado: {materiales, nucleos: {'igneo:comun': n}, recetas: [id], armas: [arma], siguienteId,
//          zona, vencidos: [boss], equipada: id de arma o null, progreso: segundos hacia la próxima baja, bajas}
// arma:   {id, hoja: {material: n}, mango: {material: n}, nucleo: 'igneo:comun', mejoras, desgaste, maxFallos, gastado: {material: n}}
(function (raiz) {
  const Forja = (raiz.Forja = raiz.Forja || {});
  const C = Forja.contenido || require('./contenido.js').contenido;
  const A = C.ajustes;

  const total = cosas => Object.values(cosas).reduce((a, b) => a + b, 0);
  function sumar(a, b, signo = 1) {
    const r = { ...a };
    for (const [id, n] of Object.entries(b)) {
      r[id] = (r[id] || 0) + signo * n;
      if (r[id] < 0) throw new Error(`Falta ${id}`);
    }
    return r;
  }
  const exigir = (ok, motivo) => { if (!ok) throw new Error(motivo); };
  const buscar = (estado, id) => {
    const arma = estado.armas.find(a => a.id === id);
    exigir(arma, 'Esa arma no existe');
    return arma;
  };
  const partirNucleo = clave => { const [tipo, calidad] = clave.split(':'); return { tipo, calidad }; };

  // Completa una partida guardada por una versión anterior. Glándula y seda son ahora el aguijón.
  const ANTIGUOS = { glandula: 'arana', seda: 'arana' };
  function adaptar(estado) {
    const cambiar = cosas => Object.entries(cosas).reduce((r, [id, n]) => sumar(r, { [ANTIGUOS[id] || id]: n }), {});
    const vacio = Object.fromEntries(Object.keys(C.materiales).map(id => [id, 0]));
    return {
      ...dungeonInicial(),
      equipada: estado.armas[0]?.id ?? null,
      ...estado,
      materiales: { ...vacio, ...cambiar(estado.materiales) },
      armas: estado.armas.map(a => ({ ...a, hoja: cambiar(a.hoja), mango: cambiar(a.mango), gastado: cambiar(a.gastado) })),
    };
  }

  const dungeonInicial = () => ({ zona: C.zonas[0].id, vencidos: [], equipada: null, progreso: 0, bajas: 0 });
  const estadoInicial = () => ({ ...structuredClone(C.inicial), armas: [], siguienteId: 1, ...dungeonInicial() });

  // El material y su cantidad dicen qué da cada parte; el tier del núcleo multiplica el total.
  // Admite un plano a medias, para enseñar el resultado mientras se eligen los componentes.
  function calcular({ hoja, mango, nucleo }) {
    const puntos = {};
    const anadir = (dones, n = 1) => { for (const e of dones) puntos[e] = (puntos[e] || 0) + (A.fuerza * n) / dones.length; };
    for (const [id, n] of Object.entries(hoja)) anadir(C.materiales[id].hoja, n);
    const principal = Object.entries(puntos).filter(([e]) => C.apodos[e]).sort((a, b) => b[1] - a[1])[0];
    for (const [id, n] of Object.entries(mango)) anadir(C.materiales[id].mango, n);
    let nombre = 'Espada' + (principal ? ' ' + C.apodos[principal[0]] : ''), factor = 1;
    if (nucleo) {
      const { tipo, calidad } = partirNucleo(nucleo);
      factor = C.calidades[calidad].factor;
      anadir([C.nucleos[tipo].efecto]);
      nombre += ' ' + C.nucleos[tipo].apellido;
    }
    const { Daño: dano = 0, ...efectos } = Object.fromEntries(Object.entries(puntos).map(([e, v]) => [e, Math.round(v * factor)]));
    return { nombre, dano, efectos };
  }

  // Devuelve la primera pega del plano, o null si se puede forjar.
  function pega(estado, { hoja, mango, nucleo }) {
    if (!total(hoja)) return 'Pon algo en la hoja';
    if (!total(mango)) return 'Pon algo en el mango';
    if (!nucleo) return 'Elige un núcleo';
    if (total(hoja) > A.huecos.hoja || total(mango) > A.huecos.mango) return 'No caben tantos componentes';
    if (Object.entries(sumar(hoja, mango)).some(([id, n]) => (estado.materiales[id] || 0) < n)) return 'Faltan materiales';
    if (!estado.nucleos[nucleo]) return 'No te queda ese núcleo';
    return null;
  }

  function forjar(estado, plano) {
    const motivo = pega(estado, plano);
    exigir(!motivo, motivo);
    const gastado = sumar(plano.hoja, plano.mango);
    const arma = { id: estado.siguienteId, hoja: { ...plano.hoja }, mango: { ...plano.mango }, nucleo: plano.nucleo, mejoras: 0, desgaste: 0, maxFallos: A.maxFallos, gastado };
    return {
      ...estado,
      materiales: sumar(estado.materiales, gastado, -1),
      nucleos: sumar(estado.nucleos, { [plano.nucleo]: 1 }, -1),
      armas: [arma, ...estado.armas],
      equipada: estado.equipada ?? arma.id, // la primera arma se empuña sola
      siguienteId: estado.siguienteId + 1,
    };
  }

  const costeMejora = arma => (arma.mejoras < A.maxMejoras ? arma.mejoras + 1 : null);

  // Mejorar añade un componente más a la hoja o al mango, por encima de los huecos normales.
  const conMejora = (arma, parte, material) => ({
    ...arma,
    [parte]: sumar(arma[parte], { [material]: 1 }),
    gastado: sumar(arma.gastado, { [material]: costeMejora(arma) }),
    mejoras: arma.mejoras + 1,
  });

  const exitoMejora = arma => A.exitoMejora[arma.mejoras];
  const desgaste = arma => arma.desgaste || 0;
  const maxFallos = arma => arma.maxFallos || A.maxFallos; // cada arma lleva el suyo
  const perdidaNucleo = arma => A.perdidaNucleo[Math.min(desgaste(arma), A.perdidaNucleo.length - 1)];

  // Si falla, se pierde el material y el núcleo se desgasta. Con demasiados fallos, el arma se desmonta.
  // Devuelve {estado, exito, desmontada}; desmontada es lo recuperado, o null si el arma sigue entera.
  function mejorar(estado, id, parte, material, azar, azarNucleo) {
    const arma = buscar(estado, id), n = costeMejora(arma);
    exigir(n, 'Ya está al máximo');
    exigir(parte === 'hoja' || parte === 'mango', 'Solo se mejoran la hoja y el mango');
    const exito = azar < exitoMejora(arma);
    const nueva = exito ? conMejora(arma, parte, material) : { ...arma, desgaste: desgaste(arma) + 1 };
    const siguiente = {
      ...estado,
      materiales: sumar(estado.materiales, { [material]: n }, -1),
      armas: estado.armas.map(a => (a.id === id ? nueva : a)),
    };
    if (desgaste(nueva) < maxFallos(nueva)) return { estado: siguiente, exito, desmontada: null };
    const fin = desmontar(siguiente, id, azarNucleo);
    return { estado: fin.estado, exito, desmontada: fin.recuperado };
  }

  // Reparte lo recuperado entre los materiales gastados, empezando por los más abundantes.
  function recuperar(arma) {
    const unidades = Object.entries(arma.gastado).sort((a, b) => b[1] - a[1]).flatMap(([id, n]) => Array(n).fill(id));
    const n = Math.floor(unidades.length * A.recuperado), vuelve = {};
    for (let i = 0; i < n; i++) { const id = unidades[Math.floor((i * unidades.length) / n)]; vuelve[id] = (vuelve[id] || 0) + 1; }
    return vuelve;
  }

  // Los materiales vuelven siempre; el núcleo puede romperse, y más cuanto más desgastado esté.
  function desmontar(estado, id, azar) {
    const arma = buscar(estado, id), materiales = recuperar(arma);
    const nucleo = azar < perdidaNucleo(arma) ? null : arma.nucleo;
    return {
      recuperado: { materiales, nucleo },
      estado: {
        ...estado,
        materiales: sumar(estado.materiales, materiales),
        nucleos: nucleo ? sumar(estado.nucleos, { [nucleo]: 1 }) : estado.nucleos,
        armas: estado.armas.filter(a => a.id !== id),
        equipada: estado.equipada === id ? null : estado.equipada,
      },
    };
  }

  function puedeFusionar(estado, recetaId) {
    const r = C.recetas[recetaId];
    return estado.recetas.includes(recetaId) && (estado.nucleos[`${r.nucleo}:${r.de}`] || 0) >= r.cantidad;
  }

  function fusionar(estado, recetaId) {
    exigir(puedeFusionar(estado, recetaId), 'Falta la receta o núcleos');
    const r = C.recetas[recetaId];
    const nucleos = sumar(estado.nucleos, { [`${r.nucleo}:${r.de}`]: r.cantidad }, -1);
    return { ...estado, nucleos: sumar(nucleos, { [`${r.nucleo}:${r.a}`]: 1 }) };
  }

  const recetaPendiente = estado => Object.keys(C.recetas).find(id => !estado.recetas.includes(id));

  Forja.reglas = { total, partirNucleo, estadoInicial, adaptar, calcular, pega, forjar, costeMejora, exitoMejora, desgaste, maxFallos, perdidaNucleo, mejorar, recuperar, desmontar, puedeFusionar, fusionar, recetaPendiente, sumar };
  if (typeof module !== 'undefined') module.exports = Forja.reglas;
})(globalThis);
