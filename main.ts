// Gravy Run's entry program (Node 22, standard library only). The game itself is game/: plain static files a
// desktop browser opens offline - one HTML page, one stylesheet and ten ES modules, no library, no build step and
// no network request. This program only hands it in: it copies game/ and screenshots/ to /output and writes
// /output/dossier.json with the kit's own buildDossier, which is what the judge reads.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Take the screenshots again with `node capture.mjs` while that server is running.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes, the rest refuse an entry the
// scorer would refuse anyway.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
