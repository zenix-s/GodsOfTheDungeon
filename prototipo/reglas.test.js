// node --test prototipo/reglas.test.js
const test = require('node:test');
const assert = require('node:assert');
const { contenido: C } = require('./contenido.js');
const R = require('./reglas.js');
const plano = { hoja: { hierro: 1, arana: 2 }, mango: { roble: 1 }, nucleo: 'igneo:comun' };
const almacen = () => ({ ...R.estadoInicial(), materiales: { hierro: 8, roble: 6, colmillo: 4, hueso: 4, arana: 3, cuerno: 3 }, nucleos: { 'igneo:comun': 4, 'gelido:comun': 2 } });
const conArma = () => R.forjar(almacen(), plano);

test('cada unidad reparte la misma fuerza entre los efectos de su material', () => {
  const hoja = h => R.calcular({ hoja: h, mango: {}, nucleo: null });
  assert.deepEqual(hoja({ hierro: 3 }), { nombre: 'Espada', dano: 30, efectos: {} });
  assert.deepEqual(hoja({ arana: 3 }), { nombre: 'Espada venenosa', dano: 10, efectos: { Veneno: 10, Lentitud: 10 } });
  assert.deepEqual(R.calcular(plano), { nombre: 'Espada venenosa de fuego', dano: 17, efectos: { Veneno: 7, Lentitud: 7, Aguante: 10, Fuego: 10 } });
});

test('el tier del núcleo multiplica el daño y todos los efectos', () => {
  const con = nucleo => R.calcular({ hoja: { arana: 3 }, mango: { roble: 1 }, nucleo });
  assert.deepEqual(con('igneo:epico'), { nombre: 'Espada venenosa de fuego', dano: 30, efectos: { Veneno: 30, Lentitud: 30, Aguante: 30, Fuego: 30 } });
  assert.equal(con('igneo:raro').dano, 20);
});

test('una partida con los materiales antiguos se conserva', () => {
  const e = R.adaptar({ ...almacen(), materiales: { hierro: 2, glandula: 3, seda: 1 }, armas: [{ id: 1, hoja: { glandula: 1, seda: 1 }, mango: { seda: 1 }, nucleo: 'igneo:raro', mejoras: 0, gastado: { glandula: 1, seda: 2 } }] });
  assert.equal(e.materiales.arana, 4);
  assert.equal(e.materiales.cuerno, 0);
  assert.deepEqual(e.armas[0].hoja, { arana: 2 });
  assert.equal(R.calcular(e.armas[0]).efectos.Veneno, 13);
});

test('forjar gasta componentes y núcleo sin tocar el estado anterior', () => {
  const antes = almacen(), e = R.forjar(antes, plano);
  assert.equal(e.materiales.arana, antes.materiales.arana - 2);
  assert.equal(e.nucleos['igneo:comun'], 3);
  assert.equal(e.armas.length, 1);
  assert.deepEqual(antes, almacen());
});

test('no se forja sin todas las partes, sin hueco o sin materiales', () => {
  const e = almacen();
  assert.throws(() => R.forjar(e, { ...plano, mango: {} }));
  assert.throws(() => R.forjar(e, { ...plano, nucleo: null }));
  assert.throws(() => R.forjar(e, { ...plano, hoja: { hierro: 4 } }));
  assert.equal(R.pega({ ...e, materiales: { hierro: 1, roble: 1, arana: 1 } }, plano), 'Faltan materiales');
});

test('cada mejora suma una unidad, cuesta más y hay un máximo', () => {
  let e = conArma();
  const habia = e.materiales.colmillo = 10;
  for (let i = 0; i < 3; i++) e = R.mejorar(e, 1, 'hoja', 'colmillo', 0).estado;
  assert.equal(R.calcular(e.armas[0]).efectos.Sangrado, 15);
  assert.equal(e.materiales.colmillo, habia - 6);
  assert.throws(() => R.mejorar(e, 1, 'hoja', 'colmillo', 0));
});

test('una mejora fallida gasta el material y desgasta el núcleo, sin tocar el arma', () => {
  const e = conArma(), r = R.mejorar(e, 1, 'hoja', 'hierro', 0.99);
  assert.equal(r.exito, false);
  assert.equal(r.desmontada, null);
  assert.equal(r.estado.materiales.hierro, e.materiales.hierro - 1);
  assert.deepEqual(r.estado.armas[0], { ...e.armas[0], desgaste: 1 });
});

test('al tercer fallo el arma se desmonta, aunque haya habido aciertos entre medias', () => {
  let e = conArma(), r;
  for (const azar of [0.99, 0, 0.99, 0.99]) { r = R.mejorar(e, 1, 'hoja', 'hierro', azar, 0.69); e = r.estado; }
  assert.equal(e.armas.length, 0);
  assert.equal(r.desmontada.nucleo, null);
});

test('el límite de fallos es de cada arma', () => {
  let e = conArma(), r;
  e.armas[0].maxFallos = 4;
  for (let i = 0; i < 3; i++) { r = R.mejorar(e, 1, 'hoja', 'hierro', 0.99, 0); e = r.estado; }
  assert.equal(r.desmontada, null);
  assert.ok(R.mejorar(e, 1, 'hoja', 'hierro', 0.99, 0).desmontada);
});

test('el desgaste sube la probabilidad de perder el núcleo', () => {
  const e = conArma(), gastada = { ...e, armas: [{ ...e.armas[0], desgaste: 2 }] };
  assert.equal(R.desmontar(e, 1, 0.4).recuperado.nucleo, 'igneo:comun');
  assert.equal(R.desmontar(gastada, 1, 0.4).recuperado.nucleo, null);
});

test('un arma guardada sin desgaste cuenta como nueva', () => {
  const e = conArma(); delete e.armas[0].desgaste;
  assert.equal(R.perdidaNucleo(e.armas[0]), C.ajustes.perdidaNucleo[0]);
  assert.equal(R.mejorar(e, 1, 'hoja', 'hierro', 0.99).estado.armas[0].desgaste, 1);
});

test('desmontar devuelve la mitad de los materiales, y el núcleo si aguanta', () => {
  const { estado: e } = R.desmontar(conArma(), 1, 0.5);
  assert.equal(e.armas.length, 0);
  assert.deepEqual(e.nucleos, almacen().nucleos);
  assert.equal(R.total(e.materiales), R.total(almacen().materiales) - 2);
  assert.equal(R.desmontar(conArma(), 1, 0.05).estado.nucleos['igneo:comun'], 3);
});

test('fusionar pide receta y núcleos suficientes', () => {
  const e = almacen();
  const f = R.fusionar(e, 'igneo-raro');
  assert.equal(f.nucleos['igneo:comun'], 1);
  assert.equal(f.nucleos['igneo:raro'], 1);
  assert.throws(() => R.fusionar(f, 'igneo-raro'), 'faltan núcleos');
  assert.throws(() => R.fusionar({ ...e, nucleos: { 'gelido:comun': 9 } }, 'gelido-raro'), 'falta la receta');
});

test('los datos cuadran: el rango limita los efectos y cada receta existe', () => {
  for (const m of Object.values(C.materiales)) for (const p of ['hoja', 'mango']) assert.equal(m[p].length, m.rango, m.nombre);
  for (const m of Object.values(C.materiales)) assert.ok(m.hoja.includes('Daño'));
  for (const r of Object.values(C.recetas)) assert.ok(C.nucleos[r.nucleo] && C.calidades[r.de] && C.calidades[r.a]);
  assert.equal(C.ajustes.exitoMejora.length, C.ajustes.maxMejoras);
  assert.equal(C.ajustes.perdidaNucleo.length, C.ajustes.maxFallos + 1);
});
