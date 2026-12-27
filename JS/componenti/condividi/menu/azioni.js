// pulsante.js — Il blocco "Condividi i dati" del menu, presente su ogni pagina.
//
// Quattro modi per portare fuori i dati che la pagina mostra:
//   Condividi    foglio di condivisione del telefono/computer (WhatsApp, mail...)
//   Copia testo  negli appunti, pronto da incollare
//   Scarica CSV  per Excel / Fogli Google
//   Scarica JSON per chi vuole i dati grezzi
//
// L'unica impostazione è "Includi i link ai percorsi": spenta di base, perché
// i link Komoot sono personali. La scelta viene ricordata su questo dispositivo.
//
// Markup e classi: css/assets/componenti/layout/struttura/condividi.css
// (diviso nei file: azioni.js, apertura.js)

import { estraiPagina, haDati, leggiOriginale } from "../estrazione/estrai.js";

import { mCondividi } from "./stato.js";

const CHIAVE = "gib:condividi:link";

mCondividi.leggiScelta = () => {
  try {
    return window.localStorage.getItem(CHIAVE) === "1";
  } catch (e) {
    return false;
  }
};
mCondividi.salvaScelta = (valore) => {
  try {
    window.localStorage.setItem(CHIAVE, valore ? "1" : "0");
  } catch (e) {
    /* modalità privata: la scelta vale solo per questa visita */
  }
};

// ---------- Avviso a comparsa ----------

let timerAvviso = 0;
mCondividi.avvisa = (messaggio) => {
  let el = document.getElementById("condividiAvviso");
  if (!el) {
    el = document.createElement("div");
    el.id = "condividiAvviso";
    el.className = "condividi-avviso";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = messaggio;
  // forza il ricalcolo così la transizione riparte anche a messaggi ravvicinati
  el.classList.remove("visibile");
  void el.offsetWidth;
  el.classList.add("visibile");
  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => el.classList.remove("visibile"), 2800);
};

// ---------- Azioni ----------

mCondividi.copiaNegliAppunti = async (testo) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(testo);
    return;
  }
  // Pagina aperta senza HTTPS: via di riserva
  const campo = document.createElement("textarea");
  campo.value = testo;
  campo.setAttribute("readonly", "");
  campo.style.cssText = "position:fixed;top:-1000px;opacity:0";
  document.body.appendChild(campo);
  campo.select();
  const ok = document.execCommand("copy");
  campo.remove();
  if (!ok) throw new Error("copia non riuscita");
};

mCondividi.scarica = (contenuto, nome, tipo) => {
  const blob = new Blob([contenuto], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

mCondividi.datiOAvviso = () => {
  const dati = estraiPagina();
  if (!haDati(dati)) {
    mCondividi.avvisa("In questa pagina non ci sono dati da condividere");
    return null;
  }
  return dati;
};
