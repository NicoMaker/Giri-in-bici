// gruppi.js — Come il sito è organizzato: gruppi del menu e "famiglie" di pagine.
//
// GRUPPI    le sezioni del menu e della mappa (Principale, Stagioni, ...).
// FAMIGLIE  le pagine che nascono una per anno/periodo (Estate/2022.html, ...).
//           Per ognuna basta creare il file .html nella cartella giusta:
//           il sito la trova da solo (dal JSON dell'elenco + una prova sugli anni nuovi).

export const GRUPPI = [
  { id: "principale", titolo: "Principale", colore: "#14568f" },
  { id: "stagioni", titolo: "Stagioni", colore: "#2e9e5b" },
  { id: "statistiche", titolo: "Statistiche", colore: "#c99a2e" },
  { id: "altro", titolo: "Informazioni e link", colore: "#7b5bd6" },
];

// Colore di una pagina: quello della sua sezione. Le pagine delle stagioni usano il colore
// scelto nel gestionale (--s-<stagione>, impostato da colori-stagioni.js).
const COLORI_STAGIONI = {
  primavera: "#0ca678",
  estate: "#f76707",
  autunno_inverno: "#1971c2",
};
const varStagione = (s) => `var(--s-${s}, ${COLORI_STAGIONI[s]})`;
// Colore in base a cosa fa la pagina (conta la prima regola che corrisponde).
const COLORI_FUNZIONE = [
  [/giri\.html/i, "#1c7ed6"], // home
  [/cercadata/i, "#0c8599"], // ricerca
  [/classifica/i, "#e8890c"], // classifiche
  [/statistiche/i, "#7048e8"], // numeri e grafici
  [/bici/i, "#e03131"], // le bici
  [/about/i, "#d6336c"], // persone e contatti
  [/qr_code/i, "#5c7080"], // condivisione
];
export const colorePagina = (url, gruppo) => {
  const stagione = String(url || "")
    .toLowerCase()
    .match(/(?:^|\/)(primavera|estate|autunno_inverno)(?:\/|\.html)/)?.[1];
  if (stagione) return varStagione(stagione);
  const funzione = COLORI_FUNZIONE.find(([re]) => re.test(String(url || "")));
  if (funzione) return funzione[1];
  return (GRUPPI.find((g) => g.id === gruppo) || GRUPPI.at(-1)).colore;
};
export const LEGENDA_STAGIONI = [
  ["primavera", "Primavera"],
  ["estate", "Estate"],
  ["autunno_inverno", "Autunno - Inverno"],
].map(([id, titolo]) => ({ titolo, colore: varStagione(id) }));

const anno = (k) => parseInt(k, 10);

// categoria: come si chiama il sotto-gruppo in cui stanno le pagine figlie
//            nel menu e nella mappa ("Anni", "Periodi", ...)
// padre: pagina "capofila" · json/chiavi: dove sta l'elenco · cartella: dove stanno i file
// chiave(a): da un anno di partenza alla chiave del periodo · etichetta(k): nome mostrato
export const FAMIGLIE = [
  {
    padre: "/Primavera.html",
    gruppo: "stagioni",
    icona: "primavera",
    categoria: "Anni",
    cartella: "/Primavera/",
    json: "/json/Primavera/generale.json",
    chiavi: "subPeriods",
    chiave: (a) => `${a}`,
    etichetta: (k) => `Primavera ${k}`,
    anno,
  },
  {
    padre: "/Estate.html",
    gruppo: "stagioni",
    icona: "estate",
    categoria: "Anni",
    cartella: "/Estate/",
    json: "/json/Estate/generale.json",
    chiavi: "subPeriods",
    chiave: (a) => `${a}`,
    etichetta: (k) => `Estate ${k}`,
    anno,
  },
  {
    padre: "/Autunno_Inverno.html",
    gruppo: "stagioni",
    icona: "inverno",
    categoria: "Periodi",
    cartella: "/Autunno_Inverno/",
    json: "/json/Autunno_Inverno/generale.json",
    chiavi: "subPeriods",
    chiave: (a) => `${a}-${a + 1}`,
    etichetta: (k) => `Autunno-Inverno ${k}`,
    anno,
  },
  {
    padre: "/Statistiche.html",
    gruppo: "statistiche",
    icona: "calendario",
    categoria: "Anni",
    cartella: "/Statistiche/Anni/",
    json: "/json/Statistiche/History/Storico.json",
    chiavi: "anni",
    chiave: (a) => `${a}`,
    etichetta: (k) => `Statistiche ${k}`,
    anno,
  },
];

// Gruppo di una pagina trovata solo guardando i link (nessuna voce nel menu)
export const gruppoDaPercorso = (percorso) => {
  const p = percorso.toLowerCase();
  if (/^\/(primavera|estate|autunno_inverno)(\/|\.html)/.test(p))
    return "stagioni";
  if (p.startsWith("/statistiche")) return "statistiche";
  return "altro";
};
