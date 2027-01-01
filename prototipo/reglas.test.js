// node --test prototipo/
const test = require('node:test');
const assert = require('node:assert');
const { contenido: C } = require('./contenido.js');
const R = require('./reglas.js');
const plano = { hoja: { hierro: 1, glandula: 2 }, mango: { seda: 1 }, nucleo: 'igneo:comun' };
const conArma = () => R.forjar(R.estadoInicial(), plano);

test('lo que se mete decide lo que sale', () => {
  const a = R.calcular(plano);
  assert.equal(a.nombre, 'Espada venenosa de fuego');
  assert.equal(a.dano, 4 + 5 + 4);
  assert.deepEqual(a.efectos, { Veneno: 2, Rapidez: 1, Fuego: 1 });
  assert.equal(R.calcular({ ...plano, hoja: { seda: 2, glandula: 1 } }).nombre, 'Espada pegajosa de fuego');
});

test('el mismo material da cosas distintas en la hoja y en el mango', () => {
  const { efectos } = R.calcular({ hoja: { seda: 1 }, mango: { seda: 1 }, nucleo: null });
  assert.deepEqual(efectos, { Lentitud: 1, Rapidez: 1 });
});

test('forjar gasta componentes y núcleo sin tocar el estado anterior', () => {
  const antes = R.estadoInicial(), e = R.forjar(antes, plano);
  assert.equal(e.materiales.glandula, antes.materiales.glandula - 2);
  assert.equal(e.nucleos['igneo:comun'], 3);
  assert.equal(e.armas.length, 1);
  assert.deepEqual(antes, R.estadoInicial());
});

test('no se forja sin todas las partes, sin hueco o sin materiales', () => {
  const e = R.estadoInicial();
  assert.throws(() => R.forjar(e, { ...plano, mango: {} }));
  assert.throws(() => R.forjar(e, { ...plano, nucleo: null }));
  assert.throws(() => R.forjar(e, { ...plano, hoja: { hierro: 4 } }));
  assert.equal(R.pega({ ...e, materiales: { hierro: 1, seda: 1, glandula: 1 } }, plano), 'Faltan materiales');
});

test('cada mejora suma un nivel, cuesta más y hay un máximo', () => {
  let e = conArma();
  const habia = e.materiales.colmillo = 10;
  for (let i = 0; i < 3; i++) e = R.mejorar(e, 1, 'hoja', 'colmillo');
  assert.equal(R.calcular(e.armas[0]).efectos.Sangrado, 3);
  assert.equal(e.materiales.colmillo, habia - 6);
  assert.throws(() => R.mejorar(e, 1, 'hoja', 'colmillo'));
});

test('desmontar devuelve el núcleo y la mitad de los materiales', () => {
  const e = R.desmontar(conArma(), 1);
  assert.equal(e.armas.length, 0);
  assert.deepEqual(e.nucleos, R.estadoInicial().nucleos);
  assert.equal(R.total(e.materiales), R.total(R.estadoInicial().materiales) - 2);
});

test('fusionar pide receta y núcleos suficientes', () => {
  const e = R.estadoInicial();
  const f = R.fusionar(e, 'igneo-raro');
  assert.equal(f.nucleos['igneo:comun'], 1);
  assert.equal(f.nucleos['igneo:raro'], 1);
  assert.throws(() => R.fusionar(f, 'igneo-raro'), 'faltan núcleos');
  assert.throws(() => R.fusionar({ ...e, nucleos: { 'gelido:comun': 9 } }, 'gelido-raro'), 'falta la receta');
});

test('los datos cuadran: cada efecto de hoja tiene apodo y cada receta existe', () => {
  for (const m of Object.values(C.materiales)) assert.ok(!m.hoja || C.apodos[m.hoja]);
  for (const r of Object.values(C.recetas)) assert.ok(C.nucleos[r.nucleo] && C.calidades[r.de] && C.calidades[r.a]);
});
