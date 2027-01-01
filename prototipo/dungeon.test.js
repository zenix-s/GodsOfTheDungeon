// node --test prototipo/dungeon.test.js
const test = require('node:test');
const assert = require('node:assert');
const { contenido: C } = require('./contenido.js');
const R = require('./reglas.js');
const K = require('./combate.js');
const D = require('./dungeon.js');
const [galeria, nido] = C.zonas, golem = galeria.boss;
const espada = (hoja, tier = 'comun', mango = { hierro: 2 }) => ({ id: 1, hoja, mango, nucleo: `igneo:${tier}`, mejoras: 0, desgaste: 0, gastado: {} });
const con = arma => ({ ...R.estadoInicial(), armas: arma ? [arma] : [], equipada: arma ? 1 : null });
const siempre = n => () => n;

test('se puede empezar: el inventario inicial da para una espada y queda equipada', () => {
  const e = R.forjar(R.estadoInicial(), { hoja: { hierro: 3 }, mango: { roble: 2 }, nucleo: 'igneo:comun' });
  assert.equal(e.equipada, 1);
  assert.equal(R.desmontar(e, 1, 1).estado.equipada, null);
});

test('sin arma también se farmea, pero más despacio', () => {
  assert.ok(Number.isFinite(D.segundosPorBaja(null, 'galeria')));
  assert.ok(D.segundosPorBaja(null, 'galeria') > D.segundosPorBaja(espada({ hierro: 1 }), 'galeria'));
});

test('farmear de golpe o a trozos da las mismas bajas', () => {
  const e = con(espada({ hierro: 3 }));
  const junto = D.farmear(e, 600, siempre(0)).estado;
  let trozos = e;
  for (let i = 0; i < 6000; i++) trozos = D.farmear(trozos, 0.1, siempre(0)).estado;
  assert.ok(Math.abs(junto.bajas - trozos.bajas) <= 1);
  assert.ok(junto.bajas > 50);
});

test('cada zona da solo sus materiales', () => {
  let n = 0; const azar = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
  const { botin } = D.farmear({ ...con(espada({ hueso: 3 }, 'raro')), zona: 'nido' }, 20000, azar);
  assert.deepEqual(Object.keys(botin.materiales).sort(), ['arana', 'cuerno']);
  assert.ok(Object.keys(botin.nucleos).every(k => nido.nucleos.tipos.includes(k.split(':')[0])));
});

test('la segunda zona está cerrada hasta vencer al gólem', () => {
  const e = con(espada({ hueso: 3 }, 'raro'));
  assert.throws(() => D.elegirZona(e, 'nido'));
  const r = D.retarBoss(e);
  assert.ok(r.combate.gana && r.primera && r.receta);
  assert.equal(D.elegirZona(r.estado, 'nido').zona, 'nido');
});

test('perder contra el boss no cambia nada', () => {
  const e = con(espada({ hierro: 3 })), r = D.retarBoss(e);
  assert.equal(r.combate.gana, false);
  assert.equal(r.estado, e);
});

test('contra el gólem gana el hueso donde la fuerza bruta pierde', () => {
  const hueso = K.combatir(espada({ hueso: 3 }, 'raro'), golem), hierro = K.combatir(espada({ hierro: 3 }, 'raro'), golem);
  assert.ok(hueso.gana && !hierro.gana);
  assert.match(K.consejo(hierro), /Perforar/);
  assert.ok(K.combatir(espada({ hierro: 6 }, 'raro'), golem).gana, 'con fuerza de sobra también cae');
});

test('ningún efecto es de adorno: todos cambian un combate contra un boss', () => {
  const base = { hoja: { hierro: 3 }, mango: { roble: 1 }, nucleo: 'igneo:comun' }, original = R.calcular;
  const normal = JSON.stringify(K.combatir(base, golem).traza);
  for (const nombre of Object.keys(C.efectos)) {
    R.calcular = a => { const v = original(a); return { ...v, efectos: { ...v.efectos, [nombre]: (v.efectos[nombre] || 0) + 20 } }; };
    assert.ok(JSON.stringify(K.combatir(base, golem).traza) !== normal, nombre);
  }
  R.calcular = original;
});

test('todo efecto que da un material o un núcleo está explicado', () => {
  const dados = [...Object.values(C.materiales).flatMap(m => [...m.hoja, ...m.mango]), ...Object.values(C.nucleos).map(n => n.efecto)];
  for (const e of dados) assert.ok(e === 'Daño' || C.efectos[e], e);
});
