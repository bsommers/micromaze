# Next steps (as of 2026-11-27)

Factory promotion is landed (game-factory branch `multilang`, 316/316 tests):
- `web.*` capabilities (validate-level, botplay, sheet, verify, serve) on registry/HTTP/MCP/clients; openapi + MCP parity asserted in `test/webtools.test.mjs`.
- `--web` scaffolds ship generic `tools/validate-level.mjs`, `tools/botplay.mjs`, `scripts/verify.sh` (levels discovered from `src/levels/*.json`), the new `sheet.mjs`, and mount the start menu in `main.js` (smoke-checked in headless Chrome, no console errors).
- Scaffolds drop the 7 `test/lib` tests that read factory-root `spec/` (213 tests pass in a fresh scaffold).
- pixbuf-web adapter exports px32 variants and per-frame PNGs. MicroMaze `scripts/verify.sh` loops over levels.

- `tools/menu-smoke.mjs` (run by verify.sh) clicks through main, Controls, Options, Scores, and the level picker (difficulty/size), strict on console errors.

## Still open
- Touch: BAWLZ button verified in emulated phone viewport (`node tools/shot.mjs --touch --size 844x390 ...`); moved to bottom-right to clear the HUD. Real-device feel still untested.
- Lore convention `lore/v1` (src/lore/lore.json + tools/validate-lore.mjs) landed; ported to game-factory scaffold + library adapter (see factory CHANGELOG).
- draw.io files structurally validated (unique ids, edge endpoints, parents); Node 22+ confirmed as the floor (global WebSocket), tested on 22/24/26, 20 fails; `engines` added.
- Bot (`src/sim/autopilot.js`) now guards the register under most threat and paths there via a per-register flow field (it used to push into shelves from the midpoint, which stalled gtadrop at ~50%). Seeds 1-40 at medium: gtadrop 40/40 (original wide layout restored), store01/backtoschool/blackfriday 40/40, gpuscalper 16/40 before tuning.
- gpuscalper tuned (register hp 90→110, startAmmo 8→10, dropChance 0.3→0.4): 35/40 at medium; waves unchanged. Every level is now ≥80% botplay at medium.
