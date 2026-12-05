// estrai.js — Raccoglie i dati che la pagina sta mostrando in questo momento.
//
// Non serve sapere da quale JSON arrivano: si legge ciò che c'è a schermo.
// Funziona quindi su ogni pagina, anche su quelle nuove, senza toccarle:
//   - le tabelle (uscite, mesi, statistiche...)
//   - le classifiche e i podi (liste)
//   - i riquadri con i totali (.colore)
//   - i risultati della ricerca per data / per posto
//   - i grafici Chart.js (etichette e serie)
// Solo ciò che è visibile: una scheda nascosta o una riga filtrata non esce.
//
// I link ai percorsi (Komoot) vengono tenuti a parte, così chi condivide
// decide se includerli (vedi condividi.js).
// (diviso nei file: contenuti.js, pagina.js)

import { mEstrai } from "./stato.js";

mEstrai.pulisci = (t) =>
  String(t == null ? "" : t)
    .replace(/\s+/g, " ")
    .trim();

mEstrai.visibile = (el) =>
  !el.closest("[hidden]") && el.getClientRects().length > 0;

// Testo di un elemento con uno spazio fra un pezzo e l'altro
// ("1" + "Settembre" + "1.070 km" non diventa "1Settembre1.070km")
const testo = (el) => {
  const pezzi = [];
  const camminatore = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (camminatore.nextNode()) pezzi.push(camminatore.currentNode.nodeValue);
  return mEstrai.pulisci(pezzi.join(" "));
};

const linkDi = (el) =>
  [...el.querySelectorAll("a[href]")]
    .map((a) => a.href)
    .filter((h) => /^https?:/i.test(h));

mEstrai.titoloSezione = (el) => {
  const sezione = el.closest("section");
  const titolo = sezione && sezione.querySelector("h2, h3");
  return titolo ? mEstrai.pulisci(titolo.textContent) : "";
};

mEstrai.tabelle = () =>
  [...document.querySelectorAll("main table")]
    .filter(mEstrai.visibile)
    .map((t) => {
      const intestazioni = [...t.querySelectorAll("thead th")].map(testo);
      const righe = [...t.querySelectorAll("tbody tr, tfoot tr")]
        .filter(mEstrai.visibile)
        .map((tr) => {
          const celle = [...tr.children];
          return { celle: celle.map(testo), link: celle.flatMap(linkDi) };
        })
        .filter((r) => r.celle.some(Boolean));
      return { titolo: mEstrai.titoloSezione(t), intestazioni, righe };
    })
    .filter((t) => t.righe.length);

mEstrai.elenchi = () => {
  const trovati = [];
  const aggiungi = (el, voci) => {
    if (!voci.length) return;
    trovati.push({
      titolo: mEstrai.titoloSezione(el),
      voci: voci.map((v) => ({ testo: v.testo, link: v.link })),
    });
  };

  // Classifiche (liste ordinate)
  document.querySelectorAll("main ol.classifica-lista").forEach((ol) => {
    if (!mEstrai.visibile(ol)) return;
    aggiungi(
      ol,
      [...ol.querySelectorAll(":scope > li")]
        .map((li) => ({ testo: testo(li), link: linkDi(li) }))
        .filter((v) => v.testo),
    );
  });

  // Podi
  document.querySelectorAll("main .podio").forEach((podio) => {
    if (!mEstrai.visibile(podio)) return;
    aggiungi(
      podio,
      [...podio.children]
        .map((g) => ({ testo: testo(g), link: linkDi(g) }))
        .filter((v) => v.testo),
    );
  });

  // Risultati di "Cerca per data" e "Cerca per posto"
  document
    .querySelectorAll("#risultatiCercaData, #risultatiCercaPosto")
    .forEach((contenitore) => {
      if (!mEstrai.visibile(contenitore)) return;
      aggiungi(
        contenitore,
        [...contenitore.querySelectorAll(".risultato-riga")]
          .map((r) => {
            // il numero d'ordine lo rimette la numerazione dell'elenco
            const copia = r.cloneNode(true);
            copia
              .querySelectorAll(".risultato-riga__posizione")
              .forEach((n) => n.remove());
            return { testo: testo(copia), link: linkDi(r) };
          })
          .filter((v) => v.testo),
      );
    });

  return trovati;
};

// Riquadri con i totali: "Totale km percorsi 5.432", "Totale corse 56"...
mEstrai.riepilogo = () => {
  const voci = [];
  document.querySelectorAll("main .colore").forEach((riquadro) => {
    if (!mEstrai.visibile(riquadro)) return;
    const righe = [...riquadro.querySelectorAll("p")]
      .map(testo)
      .filter(Boolean);
    const tutte = righe.length ? righe : [testo(riquadro)].filter(Boolean);
    tutte.forEach((r) => voci.push(r));
  });
  return voci;
};
