// Wren and the Twin Lanterns — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (MAKEFUN_OUTPUT_DIR locally, /output in the grader) and writes dossier.json
// there with the vendored make.fun library. It only ever writes its own named
// outputs: game/, screenshots/ and dossier.json under the output directory.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, so a local run refuses exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(dir: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    entries += 1;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(path);
      entries += sub.entries;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      bytes += statSync(path).size;
    }
  }
  return { entries, bytes };
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  const game = countTree(join(outputDir, 'game'));
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`lanterns: game/ handed in (${game.entries} entries, ${game.bytes} bytes)`);
  console.log(`lanterns: screenshots/ handed in (${shots.length} pictures: ${shots.sort().join(', ')})`);
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`lanterns: dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`lanterns: dossier refused — ${err.message}`);
    process.exitCode = 1;
  }
}

handIn();
