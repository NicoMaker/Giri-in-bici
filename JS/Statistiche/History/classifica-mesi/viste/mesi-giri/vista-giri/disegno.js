// disegno.js — continua vista-giri.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // vistaGiri: passo 2 di 2
  mVistaGiri.vistaGiriParte2 = (ctx, dati, locale) => {
    // Nella vista per anno l'intestazione "Classifica completa" non
    // serve (i filtri sono già sopra): si nasconde.
    [
      "classifica-tappe-eyebrow",
      "classifica-tappe-titolo-sezione",
      "classifica-tappe-sub",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = locale.inAnni ? "none" : "";
    });

    if (locale.inAnni) {
      if (locale.annoEl)
        locale.annoEl.innerHTML = mVistaGiri.creaGiriPerAnno(
          locale.filtrate,
          locale.stato.ordine,
        );
      return { valore: undefined };
    }

    // I primi tre dell'elenco, NELL'ORDINE SCELTO e dopo i filtri
    // (stagioni, anni, ricerca, km), hanno il contorno oro/argento/
    // bronzo e sono gli stessi del podio qui sopra: "dal più lungo" i
    // tre più lunghi, "dal meno al più lungo" i tre più corti, e così
    // per alfabetico e data.
    TappePiuLunghe.mostra(
      "podio-tappe",
      "classifica-tappe",
      locale.filtrate,
      undefined,
      locale.stato.ordine,
      { segnaPodio: true, perPosizione: true },
    );

    if (locale.listaEl) {
      const totaleKmGiri = locale.filtrate.reduce(
        (tot, t) => tot + t.distance,
        0,
      );
      const nGiri = locale.filtrate.length;
      const nAnni = new Set(locale.filtrate.map((t) => String(t.anno))).size;
      const mediaGiro = nGiri ? totaleKmGiri / nGiri : 0;
      locale.listaEl.insertAdjacentHTML(
        "beforeend",
        CM.creaRigaTotale(
          totaleKmGiri,
          `${nGiri} ${pluralizza(nGiri, "giro", "giri")} in ${nAnni} ${pluralizza(nAnni, "anno", "anni")} · media ${mVistaGiri.num(mediaGiro)} km a giro`,
        ),
      );
    }
  };
})(window.ClassificaMesi);
