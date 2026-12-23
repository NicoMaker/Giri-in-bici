"use strict";

// Aggiornamenti in tempo reale: controlla le cartelle img e json e avvisa le pagine aperte
// (Server-Sent Events su /api/eventi) appena qualcosa cambia, senza ricaricare la pagina.
// Funziona anche quando un'immagine o un JSON viene creato a mano o da codice, fuori dal gestionale.

const fs = require("fs");
const path = require("path");
const {
  RADICE,
} = require("../../../../JS/gestionale/logica/base/impostazioni");

const CARTELLE = ["Img", "json"];
const ATTESA_MS = 250; // raggruppa più modifiche ravvicinate in un solo avviso
const CONTROLLO_MS = 3000; // rete di sicurezza se fs.watch non vede una modifica
const BATTITO_MS = 20000; // tiene viva la connessione

const clienti = new Set();
let versione = 0;
let istantanea = new Map();
let inAttesa = new Set();
let timer = null;
let sincronizza = () => false;

const temporaneo = (nome) =>
  /\.tmp-\d+$|~$|\.swp$|\.crdownload$|\.part$/i.test(nome);

const scansiona = (cartella = RADICE, trovati = new Map()) => {
  for (const nome of CARTELLE) {
    const base = path.join(cartella, nome);
    if (fs.existsSync(base)) visita(base, trovati);
  }
  return trovati;
};
const visita = (cartella, trovati) => {
  let voci;
  try {
    voci = fs.readdirSync(cartella, { withFileTypes: true });
  } catch {
    return;
  }
  for (const voce of voci) {
    const completo = path.join(cartella, voce.name);
    if (voce.isDirectory()) visita(completo, trovati);
    else if (voce.isFile() && !temporaneo(voce.name)) {
      try {
        const st = fs.statSync(completo);
        trovati.set(
          path.relative(RADICE, completo).split(path.sep).join("/"),
          `${st.size}:${Math.round(st.mtimeMs)}`,
        );
      } catch {
        /* file sparito nel frattempo */
      }
    }
  }
};

const area = (rel) => {
  if (/^Img\/Icons\/Bandiere\//i.test(rel) || /^json\/Bandiere\//i.test(rel))
    return "bandiere";
  if (/^(img|json)\/About_US\//i.test(rel)) return "utenti";
  if (/^(img|json)\/Bici\//i.test(rel)) return "bici";
  if (/^json\/Statistiche\//i.test(rel)) return "statistiche";
  if (/^json\//i.test(rel)) return "giri";
  return "immagini";
};

const invia = (cliente, evento, dati) =>
  cliente.write(`event: ${evento}\ndata: ${JSON.stringify(dati)}\n\n`);

const annuncia = (aree) => {
  versione += 1;
  const dati = { v: versione, aree: [...aree], t: Date.now() };
  for (const c of clienti) {
    try {
      invia(c, "cambiato", dati);
    } catch {
      clienti.delete(c);
    }
  }
};
