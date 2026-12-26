"use strict";

// Impostazioni: opzioni di avvio del server, cartella del progetto, stagioni, mesi e colori CSS.

const path = require("path");

const argomenti = process.argv.slice(2);

const PROVA = argomenti.includes("--prova");

const argRadice = argomenti.find((a) => a.startsWith("--radice="));

const RADICE = path.resolve(
  argRadice
    ? argRadice.split("=")[1]
    : path.join(__dirname, "..", "..", "..", ".."),
);

// --nome=valore  ->  "valore" (oppure undefined se non c'è)
const opzione = (nome) => {
  const a = argomenti.find((x) => x.startsWith(`--${nome}=`));
  return a === undefined ? undefined : a.slice(nome.length + 3);
};

const STAGIONI = {
  Primavera: {
    etichetta: "Primavera 🌸",
    testo: "Primavera",
    cartella: "Primavera",
    formato: "anno",
    meseIniziale: "Marzo",
  },
  Estate: {
    etichetta: "Estate 🌞",
    testo: "Estate",
    cartella: "Estate",
    formato: "anno",
    meseIniziale: "Giugno",
  },
  Autunno_Inverno: {
    etichetta: "Autunno Inverno 🍁❄️",
    testo: "Autunno - Inverno",
    cartella: "Autunno_Inverno",
    formato: "biennio",
    meseIniziale: "Ottobre",
  },
};

const MESI = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];
