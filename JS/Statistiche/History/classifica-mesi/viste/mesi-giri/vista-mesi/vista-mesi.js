// ============================================================
// vista-mesi.js — Schede "Mesi", "Record" e "Anni"
// ============================================================
// (diviso nei file: vista-mesi.js, record.js, filtro-anni.js, classifica.js, anni.js, controlli.js)

// Spazio condiviso fra le parti di vista-mesi.js.
const mVistaMesi = {};

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // Stesso principio già usato per i Giri: il testo sotto al titolo di
  // ogni "Classifica completa" descrive la direzione dell'ordinamento
  // scelto in quel momento, non un ordine fisso deciso una volta per
  // tutte nell'HTML.
  mVistaMesi.TESTO_ORDINE_MESI = {
    desc: "dal più al meno pedalato",
    asc: "dal meno al più pedalato",
    alfabetico: "in ordine alfabetico (A-Z)",
    "alfabetico-desc": "in ordine alfabetico (Z-A)",
    "data-recente": "dal più recente al meno recente",
    "data-vecchio": "dal meno recente al più recente",
    "media-desc": "per media più alta",
    "media-asc": "per media più bassa",
  };
  mVistaMesi.TESTO_ORDINE_RECORD = mVistaMesi.TESTO_ORDINE_MESI;
  mVistaMesi.TESTO_ORDINE_ANNI = {
    desc: "dal totale più alto al più basso",
    asc: "dal totale più basso al più alto",
    alfabetico: "in ordine alfabetico (A-Z)",
    "alfabetico-desc": "in ordine alfabetico (Z-A)",
    "data-recente": "dal più recente al meno recente",
    "data-vecchio": "dal meno recente al più recente",
    "media-desc": "per media km/corsa più alta",
    "media-asc": "per media km/corsa più bassa",
    "corse-desc": "dall'anno con più corse a quello con meno",
    "corse-asc": "dall'anno con meno corse a quello con più",
    "mesi-desc": "dall'anno con più mesi pedalati a quello con meno",
    "mesi-asc": "dall'anno con meno mesi pedalati a quello con più",
    "mediamese-desc": "per media km/mese più alta",
    "mediamese-asc": "per media km/mese più bassa",
  };

  // Mantiene ferma la pagina dove si trova l'utente: quando i filtri
  // ridisegnano podio e classifica (cambiando l'altezza del contenuto)
  // il punto che si sta guardando resta nella stessa posizione sullo
  // schermo, senza salti verso l'alto o verso il basso.
  mVistaMesi.conPosizione = (ancora, ridisegna) => {
    const el = ancora || document.body;
    const prima = el.getBoundingClientRect().top;
    ridisegna();
    const differenza = el.getBoundingClientRect().top - prima;
    if (differenza) window.scrollBy(0, differenza);
  };

  // avviaVistaMesiAvvio: passo 1 di 3
  mVistaMesi.avviaVistaMesiAvvioParte1 = async (ctx, dati) => {
    await ConfigMesi.carica();

    const storico = await fetchJSON("json/Statistiche/History/Storico.json");
    if (!storico || !storico.anni) {
      console.error("Struttura anni mancante");
      return { valore: undefined };
    }

    const percorsi = Object.values(storico.anni);
    ctx.totaleAnniGlobale = percorsi.length;
    dati.allData = await Json.leggiTutti(percorsi);

    const { righe } = CM.calcolaClassifica(dati.allData, ConfigMesi.elenco);
    ctx.righeMesi = righe;
    ({ righe: dati.righeRecordTutti } = CM.calcolaRecordMesi(
      dati.allData,
      ConfigMesi.elenco,
    ));

    // Parametri dell'indirizzo validi solo se la pagina si è aperta
    // proprio su questa scheda (vedi nucleo/stato-url.js).
    dati.parametriRecord = CM.statoUrl.parametri("record");
    dati.annoFiltro = dati.parametriRecord.get("anno");

    ctx.controlliMesi.aggiornaLimiti(ctx.righeMesi.map((r) => r.km));
    ctx.disegnaMesi();
  };
})(window.ClassificaMesi);
