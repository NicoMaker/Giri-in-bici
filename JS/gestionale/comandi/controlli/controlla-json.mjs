#!/usr/bin/env node
// Verifica che tutti i file in json/ siano JSON validi.
//   node JS/gestionale/comandi/controlli/controlla-json.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const elenca = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? elenca(join(dir, e.name)) : [join(dir, e.name)],
  );

let errori = 0;
const file = elenca(join(RADICE, "json")).filter((f) => f.endsWith(".json"));
for (const f of file) {
  try {
    JSON.parse(readFileSync(f, "utf8"));
  } catch (e) {
    errori++;
    console.error(`✗ ${relative(RADICE, f)}: ${e.message}`);
  }
}
if (errori) process.exit(1);
console.log(`✓ ${file.length} file JSON validi.`);
