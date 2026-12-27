// ============================================================
// stato-url.js — L'indirizzo della pagina Classifica segue da solo
// quello che si vede: nessun "?vista=" scritto a mano.
//
// Ogni volta che si tocca un pulsante o un filtro, l'indirizzo in
// barra si riscrive (senza ricaricare la pagina e senza riempire la
// cronologia). Si può copiare, condividere o riaprire: la pagina
// riparte esattamente da lì.
//
// Cosa finisce nell'indirizzo (solo ciò che è diverso dall'inizio,
// e solo della scheda aperta in quel momento):
//
//   vista     la scheda: mesi | record | anni | stagioni | periodi | tappe
//   modo      solo nei Giri: classifica | anni  ("Giri per anno")
//   stagione  filtro Stagione (Periodi, Giri), più valori con la virgola
//   anno      filtro Anno (Km mensili, Giri), anni o periodi 2020-2021
//   mese      filtro Mese (Km mensili)
//   ordine    ordine scelto (se non è il primo "dal più al meno pedalato")
//   min, max  filtro in km "Da" / "A"
//   q         testo del campo "Cerca"
//
// Esempi:
//   Classifica.html?vista=mesi
//   Classifica.html?vista=record&anno=2023&ordine=asc
//   Classifica.html?vista=tappe&modo=anni&stagione=Estate&min=40&q=lago
//
// Filtri con "tutto selezionato" o "niente selezionato" non si
// scrivono: valgono come nessun filtro. Cambiando scheda l'indirizzo
// perde i filtri della precedente e prende quelli della nuova.
//
// Ogni scheda legge i propri parametri con CM.statoUrl.parametri(
// "<scheda>"): quelli dell'indirizzo valgono solo per la scheda con
// cui si è aperta la pagina, non per le altre (nascoste).
//
// Dopo ogni riscrittura lancia l'evento "classifica:url" sulla window:
// l'icona Classifica della barra lo ascolta (link-classifica.js).
//
// Nessuna dipendenza (usa FiltroMultiplo.istanza se c'è).
// Richiamato da nucleo/controller.js, selettore-vista.js e dalle viste.
// ============================================================
// (diviso nei file: stato-url.js, scrittura.js)

// Spazio condiviso fra le parti di stato-url.js.
const mStatoUrl = {};

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  mStatoUrl.VISTE = ["mesi", "record", "anni", "stagioni", "periodi", "tappe"];

  // Filtri a scelta multipla di ogni scheda: [id del contenitore, parametro].
  const FILTRI = {
    record: [
      ["record-filtro-anno", "anno"],
      ["record-filtro-mese", "mese"],
    ],
    periodi: [["periodi-filtro-stagione", "stagione"]],
    tappe: [
      ["tappe-filtro-stagione", "stagione"],
      ["tappe-filtro-anno", "anno"],
    ],
  };

  mStatoUrl.parametriIniziali = new URLSearchParams(window.location.search);
  const richiesta = mStatoUrl.parametriIniziali.get("vista");
  mStatoUrl.vistaIniziale = mStatoUrl.VISTE.includes(richiesta)
    ? richiesta
    : "mesi";

  mStatoUrl.pronto = false;
  mStatoUrl.timer = null;

  const gruppoDi = (vista) =>
    document.querySelector('[data-vista-gruppo="' + vista + '"]');

  mStatoUrl.controlliDi = (vista) => {
    const gruppo = gruppoDi(vista);
    return gruppo ? gruppo.querySelector(".classifica-controlli") : null;
  };

  mStatoUrl.vistaAttiva = () => {
    const attivo = document.querySelector(
      "#selettore-vista .selettore-metrica__pulsante.attivo",
    );
    const vista = attivo ? attivo.dataset.vista : null;
    return mStatoUrl.VISTE.includes(vista) ? vista : mStatoUrl.vistaIniziale;
  };

  mStatoUrl.numero = (t) => /^\d+(\.\d+)?$/.test(String(t || "").trim());

  // ---------- Lettura: cosa c'è sullo schermo -> coppie nome/valore ----------
  mStatoUrl.leggi = (vista) => {
    const coppie = [["vista", vista]];
    const gruppo = gruppoDi(vista);
    if (!gruppo) return coppie;

    if (vista === "tappe") {
      const modo = gruppo.querySelector("#tappe-vista [data-modo].attivo");
      coppie.push(["modo", modo ? modo.dataset.modo : "classifica"]);
    }

    (FILTRI[vista] || []).forEach(([id, nome]) => {
      const fm = window.FiltroMultiplo;
      const filtro =
        fm && fm.istanza ? fm.istanza(document.getElementById(id)) : null;
      if (!filtro) return;
      const scelti = filtro.selezionati();
      // Tutto o niente = nessun filtro: non si scrive.
      if (scelti.length && scelti.length < filtro.totale()) {
        coppie.push([nome, scelti.join(",")]);
      }
    });

    const controlli = mStatoUrl.controlliDi(vista);
    if (controlli) {
      const ordine = controlli.querySelector("[data-ordine].attivo");
      if (ordine && ordine.dataset.ordine !== "desc") {
        coppie.push(["ordine", ordine.dataset.ordine]);
      }
      ["min", "max"].forEach((nome) => {
        const campo = controlli.querySelector('[data-range="' + nome + '"]');
        if (campo && mStatoUrl.numero(campo.value)) {
          coppie.push([nome, campo.value.trim()]);
        }
      });
      const ricerca = controlli.querySelector("[data-ricerca]");
      if (ricerca && ricerca.value.trim()) {
        coppie.push(["q", ricerca.value.trim()]);
      }
    }
    return coppie;
  };
})(window.ClassificaMesi);
