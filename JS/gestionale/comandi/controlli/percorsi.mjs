#!/usr/bin/env node
// Controlla che ogni riferimento locale (HTML, CSS, import JS, percorsi
// json/Img/js scritti nel codice) punti a un file che esiste DAVVERO,
// maiuscole comprese: su Windows/macOS un percorso sbagliato di
// maiuscole funziona, su Linux (Netlify, GitHub Pages) dà 404.
//
//   node JS/gestionale/comandi/controlli/controlla-percorsi.mjs
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const IGNORA = new Set([".git", "node_modules", "dist"]);

const elenca = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    IGNORA.has(e.name)
      ? []
      : e.isDirectory()
        ? elenca(join(dir, e.name))
        : [join(dir, e.name)],
  );

// Esistenza con maiuscole esatte, segmento per segmento.
const esisteEsatto = (assoluto) => {
  const rel = relative(RADICE, assoluto);
  if (rel.startsWith("..")) return true;
  let cur = RADICE;
  for (const seg of rel.split(sep).filter(Boolean)) {
    let nomi;
    try {
      nomi = readdirSync(cur);
    } catch {
      return false;
    }
    if (!nomi.includes(seg)) return false;
    cur = join(cur, seg);
  }
  return existsSync(cur);
};

const esterno = (u) =>
  /^([a-z][a-z0-9+.-]*:|\/\/|#|data:|mailto:|tel:|javascript:)/i.test(u);
const pulisci = (u) => decodeURIComponent(u.split(/[?#]/)[0]);

const errori = [];
const segnala = (file, rif, motivo = "non esiste (controlla le maiuscole)") =>
  errori.push(`${relative(RADICE, file)}: "${rif}" ${motivo}`);

const risolvi = (file, rif, daRadice = false) => {
  const p = pulisci(rif);
  if (!p) return null;
  return p.startsWith("/") || daRadice
    ? join(RADICE, p)
    : resolve(dirname(file), p);
};

for (const file of elenca(RADICE)) {
  const ext = file.split(".").pop();
  if (!["html", "css", "js", "mjs"].includes(ext)) continue;
  // I file del gestionale in gestionale/, JS/gestionale/comandi/ e logica/ girano su Node o su un'altra radice.
  const rel = relative(RADICE, file);
  const inScripts = [
    "gestionale",
    join("JS", "gestionale", "server"),
    join("JS", "gestionale", "comandi"),
    join("JS", "gestionale", "logica"),
  ].some((c) => rel.startsWith(c + sep));
  if (inScripts && ext === "html") continue; // il gestionale ha la sua radice
  let testo = readFileSync(file, "utf8");
  // I commenti citano percorsi d'esempio: non vanno controllati.
  if (ext === "css") testo = testo.replace(/\/\*[\s\S]*?\*\//g, "");
  if (ext === "js" || ext === "mjs")
    testo = testo
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const trovati = new Set();
  const radice = new Set();

  if (ext === "html") {
    for (const m of testo.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/g))
      trovati.add(m[1]);
  }
  if (ext === "css") {
    for (const m of testo.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g))
      trovati.add(m[1]);
    for (const m of testo.matchAll(/@import\s+(?:url\()?['"]([^'"]+)['"]/g))
      trovati.add(m[1]);
  }
  if (ext === "js" || ext === "mjs") {
    for (const m of testo.matchAll(
      /(?:import|export)[^'"`;]*?from\s*["']([^"']+)["']/g,
    ))
      trovati.add(m[1]);
    for (const m of testo.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g))
      trovati.add(m[1]);
    if (!inScripts) {
      for (const m of testo.matchAll(
        /["'`](\/?(?:json|img|js)\/[^"'`${}*\s]+\.(?:json|js|png|jpe?g|svg|gif|webp))["'`]/g,
      ))
        radice.add(m[1]);
    }
  }

  for (const rif of radice) {
    if (rif.includes("${") || rif.includes("<")) continue;
    const ass = risolvi(file, rif, true);
    if (ass && !esisteEsatto(ass)) segnala(file, rif);
  }
  for (const rif of trovati) {
    if (esterno(rif) || rif.includes("${") || rif.includes("<")) continue;
    // Pacchetti npm (import "eslint"): non sono file del progetto.
    if (
      /^[^./]/.test(rif) &&
      !/\.(?:html?|css|js|mjs|json|png|jpe?g|svg|gif|webp|ico|webmanifest)$/i.test(
        rif,
      ) &&
      !rif.includes("/")
    )
      continue;
    if (/^@[\w-]+\//.test(rif)) continue;
    const ass = risolvi(file, rif);
    if (ass && !esisteEsatto(ass)) segnala(file, rif);
  }
}

if (errori.length) {
  console.error(`✗ ${errori.length} riferimenti non validi:\n`);
  for (const e of errori) console.error("  " + e);
  process.exit(1);
}
console.log("✓ Tutti i riferimenti locali puntano a file esistenti.");
