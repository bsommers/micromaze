/**
 * Optional on-screen controls for mobile. Multi-touch aware: each finger is tracked by identifier.
 *   left 40% of the canvas  = move stick (centered at x=20%, y=50%)
 *   rest of the canvas      = hold to fire the scanner
 *   BAWLZ button (DOM, shown only on touch devices) = tap to throw one Bawlz
 * sample() returns { mx, my, fire, throwPressed, active }; throwPressed is a one-shot edge.
 */
export function createTouch(canvas, { showButton = true } = {}) {
  const state = { mx: 0, my: 0, fire: false, throwPressed: false, active: false };
  if (!canvas || typeof canvas.addEventListener !== 'function') {
    return { sample: () => ({ ...state }), throwBawlz() {}, dispose() {} };
  }
  let stickId = null;
  const fireIds = new Set();
  const on = (type, fn) => canvas.addEventListener(type, fn, { passive: false });

  function pos(t) {
    const rect = canvas.getBoundingClientRect();
    return { x: (t.clientX - rect.left) / rect.width, y: (t.clientY - rect.top) / rect.height };
  }
  function setStick(t) {
    const { x, y } = pos(t);
    state.mx = (x - 0.2) * 5;
    state.my = (y - 0.5) * 2;
    const L = Math.hypot(state.mx, state.my) || 1;
    if (L > 1) { state.mx /= L; state.my /= L; }
    state.active = true;
  }
  function refresh() {
    state.fire = fireIds.size > 0;
    if (stickId === null) { state.mx = 0; state.my = 0; state.active = false; }
  }
  const start = (e) => {
    e.preventDefault();
    for (const t of e.changedTouches ?? [e]) {
      const id = t.identifier ?? 'ptr';
      if (pos(t).x < 0.4) { if (stickId === null) { stickId = id; setStick(t); } }
      else fireIds.add(id);
    }
    refresh();
  };
  const move = (e) => {
    e.preventDefault();
    for (const t of e.changedTouches ?? [e]) if ((t.identifier ?? 'ptr') === stickId) setStick(t);
  };
  const end = (e) => {
    e.preventDefault();
    for (const t of e.changedTouches ?? [e]) {
      const id = t.identifier ?? 'ptr';
      if (id === stickId) stickId = null;
      fireIds.delete(id);
    }
    refresh();
  };
  on('touchstart', start); on('touchmove', move); on('touchend', end); on('touchcancel', end);

  const throwBawlz = () => { state.throwPressed = true; };
  let button = null;
  if (showButton && typeof document !== 'undefined' && typeof window !== 'undefined' && 'ontouchstart' in window) {
    button = document.createElement('button');
    button.id = 'touch-throw';
    button.type = 'button';
    button.textContent = 'BAWLZ';
    button.setAttribute('aria-label', 'Throw Bawlz');
    button.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); throwBawlz(); }, { passive: false });
    button.addEventListener('click', throwBawlz); // non-touch activation (keyboard / assistive tech)
    document.body.appendChild(button);
  }

  return {
    sample() {
      const out = { mx: state.mx, my: state.my, fire: state.fire, throwPressed: state.throwPressed, active: state.active };
      state.throwPressed = false;
      return out;
    },
    throwBawlz,
    dispose() { button?.remove(); },
  };
}
