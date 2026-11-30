# Next steps (as of 2026-11-27)

Factory promotion is landed (game-factory branch `multilang`, 316/316 tests):
- `web.*` capabilities (validate-level, botplay, sheet, verify, serve) on registry/HTTP/MCP/clients; openapi + MCP parity asserted in `test/webtools.test.mjs`.
- `--web` scaffolds ship generic `tools/validate-level.mjs`, `tools/botplay.mjs`, `scripts/verify.sh` (levels discovered from `src/levels/*.json`), the new `sheet.mjs`, and mount the start menu in `main.js` (smoke-checked in headless Chrome, no console errors).
- Scaffolds drop the 7 `test/lib` tests that read factory-root `spec/` (213 tests pass in a fresh scaffold).
- pixbuf-web adapter exports px32 variants and per-frame PNGs. MicroMaze `scripts/verify.sh` loops over levels.

- `tools/menu-smoke.mjs` (run by verify.sh) clicks through main, Controls, Options, Scores, and the level picker (difficulty/size), strict on console errors.

## Still open
- Character lore stays in `tools/export-characters.mjs` (game-specific; no generic convention yet).
- draw.io files are only XML-parsed; "Node 22+" in running.md is a guess; touch can't throw Bawlz.
- Bot (`src/sim/autopilot.js`) now guards the register under most threat and paths there via a per-register flow field (it used to push into shelves from the midpoint, which stalled gtadrop at ~50%). Seeds 1-40 at medium: gtadrop 40/40 (original wide layout restored), store01/backtoschool/blackfriday 40/40, gpuscalper 16/40 before tuning.
- gpuscalper tuned (register hp 90→110, startAmmo 8→10, dropChance 0.3→0.4): 35/40 at medium; waves unchanged. Every level is now ≥80% botplay at medium.
