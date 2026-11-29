"use strict";

// FOTO: aggiungere immagini a un periodo di stagione gia esistente.

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { STAGIONI } = require("../base/impostazioni");
const { leggiJson, ordinaPeriodi } = require("../base/utilita");
const { cartellaImg, elencaFoto } = require("../immagini/foto");

const applicaFoto = (piano, d) => {
  const { s, periodo } = d;
  const foto = d.foto || [];
  const fileHtml = `${s.cartella}/${periodo}.html`;
  let html = piano.leggi(fileHtml);
  const gal = html.match(/(<div class="gallery">)([\s\S]*?)(\n[ \t]*<\/div>)/);
  if (!gal) throw new Error(`In ${fileHtml} non trovo <div class="gallery">.`);

  // Le foto nuove continuano la numerazione e non sovrascrivono mai quelle che ci sono.
  // Se un file caricato è identico a uno già nella cartella del periodo non lo copio:
  // uso quello (e se è già in galleria lo salto). Le foto "già presenti" scelte a mano
  // si aggiungono alla galleria senza creare nulla.
  const img = cartellaImg();
  const cartellaFoto = `${img}/${s.cartella}/${periodo}`;
  const dirFoto = piano.assoluto(cartellaFoto);
  const nelHtml = (gal[2].match(/class="shot"/g) || []).length;
  const inGalleria = new Set(
    [...gal[2].matchAll(/href="[^"]*\/([^"\/]+)"/g)].map((m) =>
      decodeURIComponent(m[1]),
    ),
  );
  const nellaCartella = fs.existsSync(dirFoto)
    ? fs.readdirSync(dirFoto).filter((n) => /\.jpe?g$/i.test(n))
    : [];
  let nelleCartella = 0;
  for (const n of nellaCartella) {
    const m = n.match(/^(\d+)\.jpe?g$/i);
    if (m) nelleCartella = Math.max(nelleCartella, parseInt(m[1], 10));
  }
  let prossimo = Math.max(nelHtml, nelleCartella) + 1;
  const impronta = (b) => crypto.createHash("sha1").update(b).digest("hex");
  const hashCartella = new Map(); // nome -> impronta (calcolata solo se serve)
  const trovaIdentica = (buf) => {
    for (const n of nellaCartella) {
      const file = path.join(dirFoto, n);
      if (fs.statSync(file).size !== buf.length) continue;
      if (!hashCartella.has(n))
        hashCartella.set(n, impronta(fs.readFileSync(file)));
      if (hashCartella.get(n) === impronta(buf)) return n;
    }
    return null;
  };
  const daAggiungere = []; // nomi file (nella cartella del periodo) da mostrare in galleria
  const nuove = []; // file davvero copiati
  const riusate = [];
  const gia = [];
  const inserisci = (nome) => {
    if (inGalleria.has(nome) || daAggiungere.includes(nome))
      return gia.push(nome);
    daAggiungere.push(nome);
  };
  for (const nome of d.presenti || []) {
    const pulito = path.basename(String(nome));
    if (!/^[^\\/]+\.jpe?g$/i.test(pulito) || !nellaCartella.includes(pulito))
      throw new Error(`La foto ${nome} non è in ${cartellaFoto}.`);
    inserisci(pulito);
  }
  for (const origine of foto) {
    const buf = fs.readFileSync(origine);
    const uguale = trovaIdentica(buf);
    if (uguale) {
      riusate.push(uguale);
      inserisci(uguale);
      continue;
    }
    const nome = `${prossimo++}.jpg`;
    piano.creaBinario(`${cartellaFoto}/${nome}`, buf);
    nellaCartella.push(nome);
    hashCartella.set(nome, impronta(buf));
    nuove.push(nome);
    daAggiungere.push(nome);
  }
  if (!daAggiungere.length)
    throw new Error(
      "Niente da aggiungere: le foto scelte sono già nella galleria di questo periodo.",
    );

  const rientroDiv = html.slice(
    html.lastIndexOf("\n", gal.index) + 1,
    gal.index,
  );
  const r1 = `${rientroDiv}  `;
  const r2 = `${r1}  `;
  const r3 = `${r2}  `;
  const blocchi = daAggiungere.map((nome) => {
    const src = `/img/${s.cartella}/${periodo}/${encodeURIComponent(nome)}`;
    const numero = nome.replace(/\.jpe?g$/i, "");
    return [
      `${r1}<a`,
      `${r2}class="shot"`,
      `${r2}href="${src}"`,
      `${r2}download`,
      `${r2}target="_blank"`,
      `${r2}rel="noopener"`,
      `${r1}>`,
      `${r2}<img`,
      `${r3}class="immagine"`,
      `${r3}src="${src}"`,
      `${r3}alt="Foto ${s.testo} ${periodo} numero ${numero}"`,
      `${r3}loading="lazy"`,
      `${r2}/>`,
      `${r1}</a>`,
    ].join("\n");
  });

  // tolgo il commento segnaposto della galleria vuota, se c'è
  const dentro = gal[2].replace(/\n[ \t]*<!-- Foto:[\s\S]*?-->/, "");
  html =
    html.slice(0, gal.index) +
    gal[1] +
    dentro +
    "\n" +
    blocchi.join("\n") +
    gal[3] +
    html.slice(gal.index + gal[0].length);
  piano.modifica(fileHtml, html);

  piano.note.push(
    `${daAggiungere.length} foto aggiunte alla galleria di ${s.testo} ${periodo}`,
    nuove.length
      ? `• copiate in ${cartellaFoto}/: ${nuove.join(", ")}`
      : `• nessuna foto copiata: ${cartellaFoto}/ contiene già tutto`,
    ...(riusate.length
      ? [
          `• già nella cartella, uso quelle senza ricopiarle: ${riusate.join(", ")}`,
        ]
      : []),
    ...(gia.length ? [`• già in galleria, saltate: ${gia.join(", ")}`] : []),
    `• ${fileHtml}: aggiunti ${daAggiungere.length} blocchi alla galleria`,
  );
};

module.exports = { applicaFoto };
