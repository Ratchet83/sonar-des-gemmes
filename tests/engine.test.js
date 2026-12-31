import test from 'node:test';
import assert from 'node:assert/strict';
import { PIECES, COL, makeGrid, legal, visible, shoot, generate, dailyMine } from '../js/engine.js';

test('les mines tirées respectent les règles de pose', () => {
  for (let i = 0; i < 200; i++) {
    const m = generate();
    assert.equal(m.length, PIECES.length);
    assert.ok(legal(m) && visible(m));
  }
});

test('une onde est réversible et sa couleur est connue', () => {
  for (let i = 0; i < 200; i++) {
    const g = makeGrid(generate());
    for (let n = 0; n < 36; n++) {
      const a = shoot(g, n), b = shoot(g, a.out);
      assert.equal(b.out, n);
      assert.equal(b.col, a.col);
      assert.ok(a.col in COL);
    }
  }
});

test('deux gemmes qui se chevauchent sont refusées', () => {
  const o = { x: 2, y: 2, rot: 0, flip: false };
  assert.equal(legal([o, { ...o }]), false);
});

// Si ce test casse, les défis du jour ont changé : les joueurs n'auraient plus la même mine.
test('la mine du jour ne change pas', () => {
  assert.deepEqual(dailyMine('2027-01-01'), dailyMine('2027-01-01'));
  assert.equal(JSON.stringify(dailyMine('2027-01-01')), '[{"x":7,"y":6,"rot":0,"flip":true},{"x":3,"y":0,"rot":3,"flip":true},{"x":5,"y":0,"rot":0,"flip":true},{"x":0,"y":6,"rot":0,"flip":false},{"x":8,"y":4,"rot":0,"flip":false}]');
});
