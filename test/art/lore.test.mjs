import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLore, validateLore, unloredCharacterArt } from '../../tools/validate-lore.mjs';
import { ART } from '../../src/core/defs.js';

const names = new Set(ART.map((a) => a.name));
const good = () => structuredClone(loadLore());

test('shipped lore is valid and covers every chars-module sprite', () => {
  const lore = good();
  assert.deepEqual(validateLore(lore, names), []);
  assert.deepEqual(unloredCharacterArt(lore), []);
});

test('validator rejects bad shape, duplicate ids, unknown and double-owned art', () => {
  const l = good();
  l.characters[1].id = l.characters[0].id;
  l.characters[2].art = ['no_such_sprite'];
  l.characters[3].art = [...l.characters[0].art];
  delete l.world.tone;
  l.characters[4].description = '  ';
  const p = validateLore(l, names).join('\n');
  assert.match(p, /duplicate id/);
  assert.match(p, /not in the ART manifest/);
  assert.match(p, /already owned by/);
  assert.match(p, /world\.tone/);
  assert.match(p, /description required/);
});

test('orphaned character art is reported', () => {
  const l = good();
  const dropped = l.characters.find((c) => c.art.length).art.pop();
  assert.ok(unloredCharacterArt(l).includes(dropped));
});
