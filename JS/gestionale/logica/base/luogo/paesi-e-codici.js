"use strict";

const fs = require("fs");
const path = require("path");
const { RADICE } = require("./impostazioni");

// Luogo di un giro: nome + eventuali bandiere + uno o più link (ciascuno con il suo titolo).
//
// La bandiera sta nel testo, subito dopo il posto a cui si riferisce, come segnaposto {CODICE}:
//   "Da Tarvisio a Bled {SLOVENIA}"   →   <img src="/Img/Icons/Bandiere/Slovenia.png" alt="Slovenia">
// Esistono SOLO le bandiere create dall'utente (sezione "Bandiere" dell'interfaccia): ogni
// immagine sta direttamente in Img/Icons/Bandiere/<Nome>.png|jpg|webp ed è registrata in
// json/Bandiere/Bandiere-personalizzate.json (codice, nome, file).
// Se un'immagine viene messa in quella cartella a mano (o da codice), sincronizzaBandiere() la
// registra da sola nel catalogo: compare subito nel gestionale e nelle pagine del sito.
//
// Il JSON dei giri continua a salvare tutto in `place` (HTML), il formato che il sito pubblico già legge:
//   senza link          →  "Cividale + Dobrovo <img…>"
//   un link senza titolo →  "<a href=…>Dobrovo <img…></a>"
//   uno o più link       →  "Udine <br><a href=…>Andata</a><br><a href=…>Ritorno</a>"

const CARTELLA_BANDIERE = "Img/Icons/Bandiere";
const FILE_BANDIERE_PERSONALIZZATE = path.join(
  RADICE,
  "json",
  "Bandiere",
  "Bandiere-personalizzate.json",
);
const RE_FILE_BANDIERA = /^[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/i;
// Il codice è il nome in maiuscolo (SLOVENIA) oppure un codice scelto alla creazione (es. ISO: SI, SVN).
const RE_CODICE_BANDIERA = /^[A-Z][A-Z0-9_]{1,63}$/;
const cartellaBandiere = () => path.join(RADICE, CARTELLA_BANDIERE);

// "Friuli Venezia Giulia" → "Friuli_Venezia_Giulia" (nome del file, senza accenti né simboli)
const nomeCartella = (nome) =>
  String(nome || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48)
    .replace(/_+$/g, "");

// Nome → codice: "Slovenia" → SLOVENIA, "San-Marino" → SAN_MARINO (sempre con una lettera in testa).
const codiceDaNome = (nome) => {
  let c = String(nome || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!/^[A-Z]/.test(c)) c = `B_${c}`;
  if (c.length < 2) c = `${c}_`;
  return c.slice(0, 63).replace(/_+$/g, "") || "BANDIERA";
};

// Il codice non sta nel catalogo: si ricava dal nome leggendo json/Bandiere/Codici-ISO.json.
// Se il nome non è uno Stato (es. una regione) vale il nome in maiuscolo.
const codiceBandiera = (nome) => {
  const paesi = JSON.parse(
    fs.readFileSync(
      path.join(RADICE, "json", "Bandiere", "Codici-ISO.json"),
      "utf8",
    ),
  );
  const k = codiceDaNome(nomeCartella(nome));
  const paese = paesi.find((p) =>
    [p.nome, p.inglese].some((n) => codiceDaNome(nomeCartella(n)) === k),
  );
  return paese?.codice || k;
};
const elencoNazioni = () =>
  JSON.parse(
    fs.readFileSync(
      path.join(RADICE, "json", "Bandiere", "Codici-ISO.json"),
      "utf8",
    ),
  ).map(({ codice, nome }) => ({ codice, nome }));
const senzaCodice = (catalogo) =>
  catalogo.map(({ codice, sigla, ...resto }) => resto);
const bandiereValide = (dati) =>
  dati
    .filter(
      (b) =>
        b &&
        typeof b.nome === "string" &&
        typeof b.file === "string" &&
        RE_FILE_BANDIERA.test(b.file),
    )
    .map((b) => ({ ...b, codice: codiceBandiera(b.nome) }));
const leggiBandierePersonalizzate = () => {
  if (!fs.existsSync(FILE_BANDIERE_PERSONALIZZATE)) return [];
  const dati = JSON.parse(
    fs.readFileSync(FILE_BANDIERE_PERSONALIZZATE, "utf8"),
  );
  if (!Array.isArray(dati))
    throw new Error("Il catalogo delle bandiere personalizzate non è valido.");
  return bandiereValide(dati);
};
const paesePersonalizzato = (codice) =>
  leggiBandierePersonalizzate().find((b) => b.codice === codice);
