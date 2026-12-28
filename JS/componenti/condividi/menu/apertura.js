// apertura.js — continua pulsante.js.

import { estraiPagina, haDati, leggiOriginale } from "../estrazione/estrai.js";
import {
  comeTesto,
  comeCsv,
  comeJson,
  nomeFile,
} from "../formati/conversione.js";

import { mCondividi } from "./stato.js";

const azioni = {
  async condividi(conLink) {
    const dati = mCondividi.datiOAvviso();
    if (!dati) return;
    try {
      await navigator.share({
        title: dati.titolo,
        text: comeTesto(dati, conLink),
        url: dati.url,
      });
    } catch (errore) {
      // Chiudere il foglio di condivisione non è un errore
      if (errore && errore.name !== "AbortError") {
        mCondividi.avvisa("Non sono riuscito ad aprire la condivisione");
      }
    }
  },

  async copia(conLink) {
    const dati = mCondividi.datiOAvviso();
    if (!dati) return;
    try {
      await mCondividi.copiaNegliAppunti(comeTesto(dati, conLink));
      mCondividi.avvisa("Dati copiati negli appunti");
    } catch (errore) {
      mCondividi.avvisa("Non sono riuscito a copiare i dati");
    }
  },

  async csv(conLink) {
    const dati = mCondividi.datiOAvviso();
    if (!dati) return;
    mCondividi.scarica(
      comeCsv(dati, conLink),
      nomeFile(dati, "csv"),
      "text/csv;charset=utf-8",
    );
    mCondividi.avvisa("File CSV scaricato");
  },

  async json(conLink) {
    const dati = mCondividi.datiOAvviso();
    if (!dati) return;
    const originale = await leggiOriginale();
    mCondividi.scarica(
      comeJson(dati, originale, conLink),
      nomeFile(dati, "json"),
      "application/json;charset=utf-8",
    );
    mCondividi.avvisa("File JSON scaricato");
  },
};

// ---------- Il blocco nel menu ----------

const pulsante = (azione, icona, etichetta) =>
  `<button type="button" data-azione="${azione}"><span class="ico-tile" data-icona="${icona}"></span><span>${etichetta}</span></button>`;

mCondividi.creaCondividi = () => {
  const blocco = document.createElement("section");
  blocco.className = "menu-condividi";
  blocco.setAttribute("aria-labelledby", "condividiTitolo");
  blocco.innerHTML = `
    <h1 id="condividiTitolo">Condividi i dati</h1>
    <p class="condividi-nota">I dati che stai vedendo in questa pagina.</p>
    <label class="condividi-opzione">
      <input type="checkbox" id="condividiLink" />
      <span>Includi i link ai percorsi</span>
    </label>
    <div class="condividi-azioni">
      ${pulsante("condividi", "condividi", "Condividi")}
      ${pulsante("copia", "copia", "Copia testo")}
      ${pulsante("csv", "scarica", "Scarica CSV")}
      ${pulsante("json", "scarica", "Scarica JSON")}
    </div>`;

  const casella = blocco.querySelector("#condividiLink");
  casella.checked = mCondividi.leggiScelta();
  casella.addEventListener("change", () =>
    mCondividi.salvaScelta(casella.checked),
  );

  // Dove il browser non ha il foglio di condivisione resta "Copia testo"
  if (typeof navigator.share !== "function") {
    blocco.querySelector('[data-azione="condividi"]').hidden = true;
  }

  blocco.addEventListener("click", (ev) => {
    const bottone = ev.target.closest("button[data-azione]");
    if (!bottone) return;
    const azione = azioni[bottone.dataset.azione];
    if (azione) azione(casella.checked);
  });

  if (window.Icone) window.Icone.riempi(blocco);
  return blocco;
};
