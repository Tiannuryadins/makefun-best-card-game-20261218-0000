// EMBERFALL LANTERNS — entry program (Node 22, standard library only).
// A duel of rival lighthouse keepers: 28 harbour cards across 4 suits on a
// counter wheel (Tide > Ember > Stone > Gale > Tide, +50% counters),
// harbour weather that favours one suit and taxes another every two
// rounds, combo chains for same-suit runs, burn/chill/shield status,
// discard pressure, a hint search that simulates every legal play, a
// rival AI that reads your most-played suit and hoards its counter, 12
// stackable relic boons drafted between wins, and a campaign of 8 rival
// keepers up a storm coast. The game itself is the static site in game/
// (offline, no network); this program hands game/ and screenshots/ to
// the output directory and writes dossier.json with the vendored
// make.fun library so the judge reads exactly what was built.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('EMBERFALL LANTERNS: game, screenshots and dossier written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
