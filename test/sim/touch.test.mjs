import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTouch } from '../../src/ui/touch.js';

function fakeCanvas() {
  const h = {};
  return {
    h,
    addEventListener: (t, fn) => { h[t] = fn; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 200 }),
  };
}
const ev = (...touches) => ({ preventDefault() {}, changedTouches: touches.map(([identifier, x, y]) => ({ identifier, clientX: x, clientY: y })) });

test('touch: stick + fire are independent multi-touch; lifting one finger keeps the other', () => {
  const c = fakeCanvas();
  const t = createTouch(c, { showButton: false });
  c.h.touchstart(ev([1, 120, 100])); // left zone, right of stick centre -> mx>0
  c.h.touchstart(ev([2, 300, 100])); // right zone -> fire
  let s = t.sample();
  assert.ok(s.mx > 0 && s.active && s.fire);
  c.h.touchend(ev([2, 300, 100]));
  s = t.sample();
  assert.ok(s.active && s.mx > 0 && !s.fire, 'stick survives fire finger lifting');
  c.h.touchend(ev([1, 120, 100]));
  s = t.sample();
  assert.deepEqual([s.mx, s.my, s.fire, s.active], [0, 0, false, false]);
});

test('touch: throwBawlz yields exactly one throwPressed edge', () => {
  const c = fakeCanvas();
  const t = createTouch(c, { showButton: false });
  assert.equal(t.sample().throwPressed, false);
  t.throwBawlz();
  assert.equal(t.sample().throwPressed, true);
  assert.equal(t.sample().throwPressed, false);
});
