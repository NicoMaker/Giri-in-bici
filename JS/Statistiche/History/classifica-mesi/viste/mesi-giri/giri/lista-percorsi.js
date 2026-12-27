// ============================================================
// lista-percorsi.js — Scheda "Giri" (i percorsi più lunghi) della
// pagina Classifica dei mesi.
//
// Due modi di vedere gli stessi giri (pulsanti "Classifica" / "Giri per
// anno" sopra i filtri, oppure ?modo=anni nell'indirizzo):
//   - Classifica: podio + elenco unico, come sempre;
//   - Giri per anno: un blocco per ogni anno solare con TUTTI i dati
//     (data, posto, link al percorso, stagione e periodo, km, quota
//     sul totale dell'anno) e un riepilogo (giri, km, media, giro più
//     lungo, km per stagione). Lo stesso anno solare di "Corse per anno".
// Nella vista "Giri per anno" (che ha sostituito la vecchia pagina
// "Corse per anno") ci sono anche:
//   - la scelta di uno o più anni solari (pulsanti; ?anni=2023,2024
//     oppure ?anni=tutti nell'indirizzo);
//   - la ricerca avanzata: più posti, più intervalli di date, più
//     intervalli di km ("o questo o quello" dentro un gruppo, i gruppi
//     fra loro si sommano);
//   - il podio dei tre giri più lunghi di ogni anno.
// In "Giri per anno" restano i colori delle stagioni (riga e podio),
// la legenda, il filtro Stagione e la stagione scritta sotto ogni giro
// ("19 Settembre · Estate 2026"); NON c'è invece nessun ordinamento o
// raggruppamento per stagione: dentro ogni anno i giri seguono solo
// l'ordine scelto (km, nome o data).
// I primi 3 hanno il contorno oro/argento/bronzo, sia nel podio sia
// nella tabella sotto.
// Nella Classifica restano i colori e il filtro delle stagioni.
// Ricerca, ordine, km e Anno valgono per entrambi i modi.
//
// Dati letti direttamente da json/Estate/generale.json,
// json/Primavera/generale.json e
// json/Autunno_Inverno/generale.json (e dai rispettivi
// sottoperiodi), indipendenti dal resto della pagina.
//
// Dipendenze: js/json.js, js/utils.js, History/comune/config-mesi.js,
//             assets/tappe-piu-lunghe.js, assets/classifica-controlli.js
// Richiamato da Statistiche/History/classifica-mesi.js
// ============================================================
// (diviso nei file: lista-percorsi.js, per-anno.js, filtraggio.js, disegno.js, caricamento.js, filtro-anno.js, parametri-url.js, avvio.js)

// Spazio condiviso fra le parti di lista-percorsi.js.
const mVistaGiri = {};

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // Il titolo della sezione "Classifica completa" descrive la direzione
  // dell'ordinamento scelto: non può restare fisso su "dal più lungo al
  // più corto" quando l'utente sceglie un altro ordine (es. "Dal meno al
  // più lungo"), altrimenti il testo mentirebbe rispetto a quello che si
  // vede davvero in lista.
  mVistaGiri.TITOLI_ORDINE_GIRI = {
    desc: "Tutti i giri, dal più lungo al più corto",
    asc: "Tutti i giri, dal più corto al più lungo",
    alfabetico: "Tutti i giri, in ordine alfabetico (A-Z)",
    "alfabetico-desc": "Tutti i giri, in ordine alfabetico (Z-A)",
    "data-recente": "Tutti i giri, dal più recente al meno recente",
    "data-vecchio": "Tutti i giri, dal meno recente al più recente",
  };

  // Titolo del podio: dice davvero chi c'è sul podio nell'ordine scelto.
  mVistaGiri.TITOLI_PODIO_GIRI = {
    desc: "I tre giri più lunghi di sempre",
    asc: "I tre giri più corti di sempre",
    alfabetico: "I primi tre giri in ordine alfabetico",
    "alfabetico-desc": "I primi tre giri in ordine alfabetico inverso",
    "data-recente": "I tre giri più recenti",
    "data-vecchio": "I tre giri meno recenti",
  };

  // ---------- Vista "Giri per anno" ----------
  // Anni, ricerca, ordine e km usano gli stessi filtri della Classifica.

  // Nome della stagione (come in generale.json) -> chiave dei colori.
  mVistaGiri.classeStagione = (nome) => {
    const n = String(nome || "").toLowerCase();
    if (n.includes("primavera")) return "primavera";
    if (n.includes("estate")) return "estate";
    return "autunno-inverno";
  };

  mVistaGiri.piuLungo = (righe) =>
    righe.reduce((m, r) => (!m || r.distance > m.distance ? r : m), null);

  mVistaGiri.num = (n) => formatItalianNumber(n); // 2 decimali, mai ",00"
})(window.ClassificaMesi);
