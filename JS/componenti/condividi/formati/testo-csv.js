// conversione.js — Trasforma i dati della pagina in testo, CSV o JSON.
//
// Il parametro `conLink` decide se i collegamenti ai percorsi (Komoot) vanno
// inclusi: di base no, sono link personali e chi riceve i dati non sempre deve averli.
// (diviso nei file: testo-csv.js, json-nomi.js)

import { mFormati } from "./stato.js";

mFormati.oggi = () => new Date().toISOString().slice(0, 10);

mFormati.senzaTag = (valore) => {
  if (typeof valore !== "string" || !valore.includes("<")) return valore;
  const doc = new DOMParser().parseFromString(valore, "text/html");
  return doc.body.textContent.replace(/\s+/g, " ").trim();
};

// ---------- Testo (per WhatsApp, mail, note...) ----------

mFormati.comeTesto = (dati, conLink) => {
  const righe = [dati.titolo, dati.url, ""];

  if (dati.riepilogo.length) {
    righe.push("Riepilogo");
    dati.riepilogo.forEach((r) => righe.push("• " + r));
    righe.push("");
  }

  dati.tabelle.forEach((t) => {
    if (t.titolo) righe.push(t.titolo);
    if (t.intestazioni.length) righe.push(t.intestazioni.join(" | "));
    t.righe.forEach((r) => {
      let riga = r.celle.join(" | ");
      if (conLink && r.link.length) riga += " → " + r.link.join(" ");
      righe.push(riga);
    });
    righe.push("");
  });

  dati.elenchi.forEach((e) => {
    if (e.titolo) righe.push(e.titolo);
    e.voci.forEach((v, i) => {
      let riga = `${i + 1}. ${v.testo}`;
      if (conLink && v.link.length) riga += " → " + v.link.join(" ");
      righe.push(riga);
    });
    righe.push("");
  });

  dati.grafici.forEach((g) => {
    if (g.titolo) righe.push(g.titolo);
    g.etichette.forEach((etichetta, i) => {
      const valori = g.serie
        .map((s) => (g.serie.length > 1 ? `${s.nome}: ` : "") + s.valori[i])
        .join(" · ");
      righe.push(`${etichetta}: ${valori}`);
    });
    righe.push("");
  });

  return righe
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

// ---------- CSV (Excel italiano: separatore ";" e BOM per gli accenti) ----------

const cella = (v) => {
  const t = String(v == null ? "" : v);
  return /[;"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
};
const rigaCsv = (valori) => valori.map(cella).join(";");

mFormati.comeCsv = (dati, conLink) => {
  const blocchi = [];

  if (dati.riepilogo.length) {
    blocchi.push(
      [rigaCsv(["Riepilogo"]), ...dati.riepilogo.map((r) => rigaCsv([r]))].join(
        "\n",
      ),
    );
  }

  dati.tabelle.forEach((t) => {
    const righe = [];
    if (t.titolo) righe.push(rigaCsv([t.titolo]));
    const intestazioni = [...t.intestazioni];
    if (conLink) intestazioni.push("Link");
    if (intestazioni.length) righe.push(rigaCsv(intestazioni));
    t.righe.forEach((r) =>
      righe.push(rigaCsv(conLink ? [...r.celle, r.link.join(" ")] : r.celle)),
    );
    blocchi.push(righe.join("\n"));
  });

  dati.elenchi.forEach((e) => {
    const righe = [];
    if (e.titolo) righe.push(rigaCsv([e.titolo]));
    righe.push(
      rigaCsv(conLink ? ["Posizione", "Voce", "Link"] : ["Posizione", "Voce"]),
    );
    e.voci.forEach((v, i) =>
      righe.push(
        rigaCsv(
          conLink ? [i + 1, v.testo, v.link.join(" ")] : [i + 1, v.testo],
        ),
      ),
    );
    blocchi.push(righe.join("\n"));
  });

  dati.grafici.forEach((g) => {
    const righe = [];
    if (g.titolo) righe.push(rigaCsv([g.titolo]));
    righe.push(rigaCsv(["", ...g.serie.map((s) => s.nome)]));
    g.etichette.forEach((etichetta, i) =>
      righe.push(rigaCsv([etichetta, ...g.serie.map((s) => s.valori[i])])),
    );
    blocchi.push(righe.join("\n"));
  });

  return "﻿" + blocchi.join("\n\n") + "\n";
};
