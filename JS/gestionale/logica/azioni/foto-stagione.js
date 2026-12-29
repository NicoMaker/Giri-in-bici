"use strict";

// FOTO: aggiungere immagini a un periodo di stagione gia esistente.

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { STAGIONI } = require("../base/impostazioni");
const { leggiJson, ordinaPeriodi } = require("../base/utilita/validazione");
const { cartellaImg, elencaFoto } = require("../immagini/foto");
const { percorsoFoto, scriviGalleria } = require("./stagione");

const applicaFoto = (piano, d) => {
  const { s, periodo } = d;
  const foto = d.foto || [];
  const fileJson = `json/${s.cartella}/Foto/${periodo}.json`;
  const galleria = piano.esiste(fileJson)
    ? JSON.parse(piano.leggi(fileJson))
    : [];

  // Le foto nuove continuano la numerazione e non sovrascrivono mai quelle che ci sono.
  // Se un file caricato è identico a uno già nella cartella del periodo non lo copio:
  // uso quello (e se è già in galleria lo salto). Le foto "già presenti" scelte a mano
  // si aggiungono alla galleria senza creare nulla.
  const img = cartellaImg();
  const cartellaFoto = `${img}/Stagioni/${s.cartella}/${periodo}`;
  const dirFoto = piano.assoluto(cartellaFoto);
  const inGalleria = new Set(
    galleria.map((src) => decodeURIComponent(src.split("/").pop())),
  );
  const nellaCartella = fs.existsSync(dirFoto)
    ? fs.readdirSync(dirFoto).filter((n) => /\.jpe?g$/i.test(n))
    : [];
  let nelleCartella = 0;
  for (const n of nellaCartella) {
    const m = n.match(/^(\d+)\.jpe?g$/i);
    if (m) nelleCartella = Math.max(nelleCartella, parseInt(m[1], 10));
  }
  let prossimo = Math.max(galleria.length, nelleCartella) + 1;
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

  scriviGalleria(piano, s, periodo, [
    ...galleria,
    ...daAggiungere.map((nome) => percorsoFoto(s, periodo, nome)),
  ]);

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
    `• ${fileJson}: aggiunte ${daAggiungere.length} foto alla galleria`,
  );
};

module.exports = { applicaFoto };
