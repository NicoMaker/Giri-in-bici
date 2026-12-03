"use strict";

// Utilita: ordinamento periodi, lettura JSON, validazione di periodi e colori.

const { COLORI_CSS, MESI } = require("./impostazioni");

const ordinaPeriodi = (a, b) =>
  parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b);

const leggiJson = (piano, rel) => JSON.parse(piano.leggi(rel));

const periodoSuccessivo = (formato, ultimo) => {
  const anno = parseInt(ultimo, 10);
  return formato === "biennio" ? `${anno + 1}-${anno + 2}` : String(anno + 1);
};

const validaPeriodo = (formato, esistenti) => (v) => {
  if (formato === "anno") {
    if (!/^\d{4}$/.test(v)) return "Scrivi l'anno con 4 cifre, es. 2027.";
  } else {
    const m = v.match(/^(\d{4})-(\d{4})$/);
    if (!m) return "Scrivi il periodo come 2027-2028.";
    if (parseInt(m[2], 10) !== parseInt(m[1], 10) + 1)
      return "Il secondo anno deve seguire il primo (es. 2027-2028).";
  }
  if (esistenti.includes(v)) return `${v} esiste già.`;
  return null;
};

// ---------------------------------------------------------------------------
// COLORI. Formati accettati (maiuscole/minuscole indifferenti):
//   • esadecimale:  #f06  #f06a  #ff0066  #ff0066aa   (anche senza #: ff0066)
//   • nome CSS:     gold, tomato, teal ...
//   • rgb / rgba:   rgb(255, 0, 96)   rgba(255 0 96 / 50%)   255, 0, 96
//   • hsl / hsla:   hsl(340, 100%, 50%)   hsla(340 100% 50% / 0.5)
// Qualunque formato arrivi, il colore si SALVA sempre in esadecimale minuscolo
// (#rrggbb, oppure #rrggbbaa se c'è trasparenza).
// ---------------------------------------------------------------------------

const limita = (n, min, max) => Math.min(max, Math.max(min, n));

// Numero oppure percentuale -> valore (percentuale riportata alla scala "massimo").
const numero = (testo, massimo) => {
  const t = String(testo).trim();
  if (!/^[+-]?(\d+\.?\d*|\.\d+)%?$/.test(t)) return null;
  return t.endsWith("%") ? (parseFloat(t) / 100) * massimo : parseFloat(t);
};

const alfa = (testo) => {
  if (testo === undefined) return 1;
  const a = numero(testo, 1);
  return a === null ? null : limita(a, 0, 1);
};

// Divide "255, 0, 96" / "255 0 96 / 50%" in parti, accettando virgole, spazi e "/".
const parti = (corpo) =>
  corpo
    .trim()
    .split(/\s*[,/]\s*|\s+/)
    .filter((x) => x !== "");

const hslInRgb = (h, s, l) => {
  h = (((h % 360) + 360) % 360) / 360;
  s = limita(s, 0, 1);
  l = limita(l, 0, 1);
  if (s === 0) return [l, l, l].map((x) => x * 255);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const canale = (t) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [canale(h + 1 / 3), canale(h), canale(h - 1 / 3)].map((x) => x * 255);
};

// Legge un colore in uno qualsiasi dei formati sopra: { r, g, b, a } oppure null.
const leggiColore = (valore) => {
  let v = String(valore ?? "")
    .trim()
    .toLowerCase();
  if (!v) return null;

  // nome CSS -> esadecimale
  if (COLORI_CSS[v]) v = COLORI_CSS[v].toLowerCase();

  // esadecimale (con o senza #)
  const hex = v.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((x) => x + x).join("");
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }

  // rgb(...) / rgba(...)  oppure semplicemente "255, 0, 96"
  const funz = v.match(/^(rgba?|hsla?)\(\s*([^)]*?)\s*\)$/);
  const tipo = funz
    ? funz[1].slice(0, 3)
    : /^[\d.%\s,+-]+$/.test(v)
      ? "rgb"
      : null;
  if (!tipo) return null;
  const p = parti(funz ? funz[2] : v);
  if (p.length < 3 || p.length > 4) return null;

  const a = alfa(p[3]);
  if (a === null) return null;

  if (tipo === "rgb") {
    const c = p.slice(0, 3).map((x) => numero(x, 255));
    if (c.some((x) => x === null)) return null;
    const [r, g, b] = c.map((x) => Math.round(limita(x, 0, 255)));
    return { r, g, b, a };
  }

  // hsl: tonalità in gradi (accetta anche "deg"), saturazione e luminosità in %
  const h = parseFloat(String(p[0]).replace(/deg$/, ""));
  const s = numero(p[1], 1);
  const l = numero(p[2], 1);
  if (Number.isNaN(h) || s === null || l === null) return null;
  const [r, g, b] = hslInRgb(h, s, l).map((x) => Math.round(limita(x, 0, 255)));
  return { r, g, b, a };
};

const validaColore = (v) => {
  if (!v) return "Il colore lo scegli tu: scrivi un esadecimale (es. #ff0060).";
  if (leggiColore(v)) return null;
  return `"${v}" non è un colore valido: usa un esadecimale (es. #ff0060), un nome CSS inglese (es. gold, tomato, teal), rgb (es. rgb(255, 0, 96)) oppure hsl (es. hsl(340, 100%, 50%)).`;
};

// Il formato con cui i colori si salvano: sempre esadecimale minuscolo
// (gold -> #ffd700, #ABC -> #aabbcc, rgb(255,0,96) -> #ff0060).
// La trasparenza, se c'è, resta (#rrggbbaa). Se non si capisce, torna il testo com'era.
const coloreInHex = (colore) => {
  const c = leggiColore(colore);
  if (!c) {
    return String(colore || "")
      .trim()
      .toLowerCase();
  }
  const due = (n) => Math.round(n).toString(16).padStart(2, "0");
  const base = `#${due(c.r)}${due(c.g)}${due(c.b)}`;
  return c.a < 1 ? base + due(c.a * 255) : base;
};

// Componenti [r, g, b] (0-255), qualunque sia il formato di partenza.
const coloreInRgb = (colore) => {
  const c = leggiColore(colore);
  if (!c) throw new Error(`Colore non valido: "${colore}".`);
  return [c.r, c.g, c.b];
};

const normalizzaData = (v) => {
  const m = v.match(/^(\d{1,2})\s+([A-Za-zàèéìòù]+)$/);
  if (!m) return null;
  const giorno = parseInt(m[1], 10);
  const mese = MESI.find((x) => x.toLowerCase() === m[2].toLowerCase());
  if (!mese || giorno < 1 || giorno > 31) return null;
  return `${String(giorno).padStart(2, "0")} ${mese}`;
};

module.exports = {
  ordinaPeriodi,
  leggiJson,
  periodoSuccessivo,
  validaPeriodo,
  validaColore,
  coloreInRgb,
  coloreInHex,
  leggiColore,
  normalizzaData,
};
