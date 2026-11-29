#!/usr/bin/env node
// Clicks through every start-menu view (Controls, Options, Scores, level picker) in headless Chrome via tools/shot.mjs --strict.
// node tools/menu-smoke.mjs   -> prints MENU_SMOKE OK or the failing step; exit 1 on failure/console errors.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const steps = [];
  const root = () => document.getElementById('startmenu');
  const text = () => root().textContent;
  const click = async (label) => {
    const b = [...root().querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(label));
    if (!b) throw new Error('no button "' + label + '" in: ' + text().slice(0, 120));
    b.click(); await sleep(50); steps.push(label);
  };
  const expect = (s) => { if (!text().includes(s)) throw new Error('expected "' + s + '" in: ' + text().slice(0, 160)); };
  if (root().hidden) throw new Error('menu not open at start');
  expect('MICRO MAZE');
  await click('Controls'); expect('Controls'); await click('«');
  expect('MICRO MAZE');
  await click('Options'); expect('Master volume');
  await click(root().querySelector('.row button').textContent); // mute toggle (ON/OFF)
  const sl = root().querySelector('input[type=range]'); sl.value = 40; sl.dispatchEvent(new Event('input', { bubbles: true }));
  expect('40%');
  const gfx = [...root().querySelectorAll('.row')].find((r) => r.textContent.startsWith('Graphics')).querySelector('button');
  const g0 = gfx.textContent; gfx.click(); await sleep(50);
  if (gfx.textContent === g0) throw new Error('graphics toggle did not change');
  gfx.click(); await sleep(50);
  const crt = [...root().querySelectorAll('.row')].find((r) => r.textContent.startsWith('CRT')).querySelector('button');
  crt.click(); crt.click();
  await click('«');
  await click('Top Scores'); expect('Top Scores'); await click('Clear scores'); expect('No runs yet'); await click('«');
  await click('Play'); expect('Choose a level');
  for (const d of ['EASY', 'MEDIUM', 'HARD', 'INSANE']) { await click(d); expect('Choose a level'); }
  for (const z of ['2x', '3x', '1x']) { await click(z); expect('Store size'); }
  const levelBtns = [...root().querySelectorAll('button')].filter((b) => !b.classList.contains('small') && !b.classList.contains('sub'));
  if (levelBtns.length < 5) throw new Error('expected >=5 level buttons, got ' + levelBtns.length);
  await click('«');
  expect('MICRO MAZE');
  return { ok: true, steps: steps.length, levels: levelBtns.length };
})()`;

const r = spawnSync('node', [path.join(ROOT, 'tools/shot.mjs'), '--url', '/index.html', '--out', path.join(ROOT, 'out/shots/menu_smoke.png'),
  '--wait', '1500', '--strict', '--eval', script], { encoding: 'utf8' });
const out = (r.stdout || '') + (r.stderr || '');
if (r.status !== 0 || !/"ok":\s*true/.test(out)) { console.error(out); console.error('MENU_SMOKE FAIL'); process.exit(1); }
console.log('MENU_SMOKE OK');
