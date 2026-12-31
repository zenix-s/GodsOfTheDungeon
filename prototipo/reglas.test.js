// node --test prototipo/
const test = require('node:test');
const assert = require('node:assert');
const { contenido: C } = require('./contenido.js');
const R = require('./reglas.js');
const espada = { forma: 'espada', metal: 'acero', especial: 'escama' };

test('gastar descuenta el coste y no modifica el inventario original', () => {
  const inv = { acero: 3, escama: 1 };
  assert.deepEqual(R.gastar(inv, espada), { acero: 0, escama: 0 });
  assert.deepEqual(inv, { acero: 3, escama: 1 });
});

test('sin materiales no se puede fabricar', () => {
  assert.deepEqual(R.falta({ acero: 1 }, espada), [{ id: 'acero', cantidad: 2 }, { id: 'escama', cantidad: 1 }]);
  assert.throws(() => R.gastar({ acero: 1 }, espada));
});

test('el acero perdona menos calor que el hierro', () => {
  assert.equal(R.puntuarCalor(0.6, 'hierro'), 1);
  assert.ok(R.puntuarCalor(0.6, 'acero') < 1);
});

test('un golpe pierde valor por imprecisión y por frío', () => {
  assert.equal(R.puntuarGolpe(0, 0), 1);
  assert.equal(R.puntuarGolpe(0, 1), 0.5);
  assert.equal(R.puntuarGolpe(0.5, 0), 0);
});

test('la calidad cambia el daño y el aprendiz siempre hace una buena', () => {
  assert.equal(R.crearArma(espada, R.puntuacionFinal(1, [1, 1, 1, 1, 1])).dano, 18);
  assert.equal(R.crearArma(espada, C.puntuacionAprendiz).calidad, 'buena');
  assert.equal(R.crearArma(espada, 0).calidad, 'tosca');
  assert.equal(R.crearArma(espada, 1).nombre, 'Espada de acero ígnea');
});
