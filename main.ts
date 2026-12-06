// Blend Lab hand-in (Node 22, standard library only): copies this
// repository's game/ and screenshots/ to /output and writes the dossier
// the judge reads, using the vendored make.fun library. Run it locally with
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";
import {
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps for a game entry: the dossier text cap, at most 4
// screenshots of at most 256 KiB each, and the game/ tree caps.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, "game", "index.html"))) {
  console.error("main.ts: game/index.html is missing — nothing to hand in.");
  process.exitCode = 1;
  process.exit(1);
}
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("dossier written to", join(out, "dossier.json"));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
