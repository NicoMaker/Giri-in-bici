// classifica.js — continua vista-mesi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaMesi: passo 1 di 3
  mVistaMesi.avviaVistaMesiParte1 = (ctx) => {
    ctx.CC = window.ClassificaControlli;

    const podioEl = document.getElementById("podio");
    ctx.listaEl = document.getElementById("classifica");
    const heroMesiEl = document.getElementById("classifica-mesi-hero-sub");
    ctx.recordMesiEl = document.getElementById("record-mesi");
    ctx.titoloRecordMesiEl = document.getElementById("record-mesi-titolo");
    ctx.heroRecordEl = document.getElementById("record-mesi-hero-sub");
    ctx.podioRecordMesiEl = document.getElementById("podio-record-mesi");
    ctx.podioAnniEl = document.getElementById("podio-anni");
    ctx.listaAnniEl = document.getElementById("classifica-anni");
    ctx.titoloAnniEl = document.getElementById("classifica-anni-titolo");
    ctx.heroAnniEl = document.getElementById("classifica-anni-hero-sub");
    ctx.contenitoreRecordAnnoEl = document.getElementById("record-filtro-anno");
    // Ora si possono scegliere più anni insieme (prima un <select> con
    // una sola scelta): vedi assets/ui/filtro-multiplo.js.
    ctx.filtroRecordAnno = null;
    // Filtro a scelta multipla anche per i MESI (Gennaio, Febbraio...):
    // nessun mese scelto = tutti i mesi. Vedi assets/ui/filtro-multiplo.js.
    ctx.contenitoreRecordMeseEl = document.getElementById("record-filtro-mese");
    ctx.filtroRecordMese = null;
    ctx.anniScelti = () =>
      ctx.filtroRecordAnno ? ctx.filtroRecordAnno.selezionati() : [];
    ctx.mesiScelti = () =>
      ctx.filtroRecordMese ? ctx.filtroRecordMese.selezionati() : [];

    ctx.righeMesi = [];
    ctx.righeAnniComplete = [];
    ctx.totaleAnniGlobale = 0;
    ctx.mostraRecord = () => {};

    ctx.disegnaMesi = () => {
      const stato = ctx.controlliMesi.stato();
      const cercate = ctx.CC.cerca(ctx.righeMesi, stato.testo, (r) => r.mese);
      // Il filtro per km si applica sempre sui km totali (non sulla media)
      const filtrate = ctx.CC.filtra(cercate, stato, (r) => r.km);
      const totaleFiltrato = filtrate.reduce((tot, r) => tot + r.km, 0);
      filtrate.forEach((r) => {
        r.percentuale = totaleFiltrato > 0 ? (r.km / totaleFiltrato) * 100 : 0;
      });
      // Ordina: per media usiamo il valore kmMedi, per gli altri usiamo km
      const ordinate = ctx.CC.ordina(
        filtrate,
        stato.ordine,
        (r) => {
          // se l'ordine è media-desc o media-asc, usiamo kmMedi
          if (stato.ordine === "media-desc" || stato.ordine === "media-asc") {
            return r.kmMedi;
          }
          return r.km;
        },
        {
          spareggio: (r) => ConfigMesi.ordine[r.mese] || 0,
          nome: (r) => r.mese,
          data: (r) => ConfigMesi.ordine[r.mese] || 0,
        },
      );
      const perPodio = ordinate.slice(0, 3);

      if (podioEl)
        podioEl.innerHTML = CM.creaPodio(perPodio, ctx.totaleAnniGlobale);
      if (ctx.listaEl) {
        ctx.listaEl.innerHTML =
          CM.creaClassifica(ordinate) +
          CM.creaRigaTotale(
            totaleFiltrato,
            `${filtrate.length} ${pluralizza(filtrate.length, "mese", "mesi")}`,
          );
      }
      // Aggiorna il titolo (ora in podio/mesi.js gestisce i nuovi ordini)
      const titoloEl = document.getElementById("classifica-titolo");
      if (titoloEl) {
        titoloEl.innerHTML = CM.creaTitolo(perPodio, stato.ordine);
      }
      if (heroMesiEl) {
        heroMesiEl.textContent = `La classifica intera dei dodici mesi, uno sotto l'altro, ${mVistaMesi.TESTO_ORDINE_MESI[stato.ordine] || mVistaMesi.TESTO_ORDINE_MESI.desc}.`;
      }
    };
  };
})(window.ClassificaMesi);
