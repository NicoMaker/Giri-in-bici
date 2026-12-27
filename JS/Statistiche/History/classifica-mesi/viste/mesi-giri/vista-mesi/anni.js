// anni.js — continua vista-mesi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaMesi: passo 2 di 3
  mVistaMesi.avviaVistaMesiParte2 = (ctx) => {
    ctx.disegnaAnni = () => {
      const stato = ctx.controlliAnni.stato();
      const cercate = ctx.CC.cerca(
        ctx.righeAnniComplete,
        stato.testo,
        (r) => r.nome,
      );
      const filtrate = ctx.CC.filtra(cercate, stato, (r) => r.km);
      const totaleFiltrato = filtrate.reduce((tot, r) => tot + r.km, 0);
      filtrate.forEach((r) => {
        r.percentuale = totaleFiltrato > 0 ? (r.km / totaleFiltrato) * 100 : 0;
      });
      // Filtro km sempre sui km totali; con "Media più alta/bassa"
      // si ordina invece per media = km / corse (r.kmMedi).
      const perMedia =
        stato.ordine === "media-desc" || stato.ordine === "media-asc";
      const perCorse =
        stato.ordine === "corse-desc" || stato.ordine === "corse-asc";
      const perMesi =
        stato.ordine === "mesi-desc" || stato.ordine === "mesi-asc";
      const perMediaMese =
        stato.ordine === "mediamese-desc" || stato.ordine === "mediamese-asc";
      // Mesi pedalati e media/mese riusano lo stesso ordinamento
      // "per valore" delle corse (più alto→più basso o viceversa).
      const ordineValore =
        perMesi || perMediaMese
          ? stato.ordine.endsWith("-asc")
            ? "corse-asc"
            : "corse-desc"
          : stato.ordine;
      const ordinate = ctx.CC.ordina(
        filtrate,
        ordineValore,
        (r) =>
          perMedia
            ? r.kmMedi
            : perCorse
              ? r.corse
              : perMesi
                ? r.mesiPedalati
                : perMediaMese
                  ? r.kmMediMese
                  : r.km,
        {
          // A parità (es. tanti anni con 12 mesi su 12) vince chi ha più km.
          spareggio: (r) => (perMesi ? -r.km : Number(r.anno) || 0),
          nome: (r) => r.nome,
          data: (r) => Number(r.anno) || 0,
        },
      );
      const perPodio = ordinate.slice(0, 3);

      if (ctx.titoloAnniEl)
        ctx.titoloAnniEl.innerHTML = CM.creaTitoloAnni(perPodio, stato.ordine);
      if (ctx.heroAnniEl) {
        ctx.heroAnniEl.textContent = `Tutti gli anni pedalati finora, uno sotto l'altro, ${mVistaMesi.TESTO_ORDINE_ANNI[stato.ordine] || mVistaMesi.TESTO_ORDINE_ANNI.desc}.`;
      }
      if (ctx.podioAnniEl)
        ctx.podioAnniEl.innerHTML = CM.creaPodioAnni(perPodio);
      if (ctx.listaAnniEl) {
        ctx.listaAnniEl.innerHTML =
          CM.creaClassificaAnni(ordinate) +
          CM.creaRigaTotale(
            totaleFiltrato,
            `${filtrate.length} ${pluralizza(filtrate.length, "anno", "anni")}`,
          );
      }
    };

    ctx.controlliMesi = ctx.CC.crea(document.getElementById("controlli-mesi"), {
      onCambia: () =>
        mVistaMesi.conPosizione(
          document.getElementById("controlli-mesi"),
          ctx.disegnaMesi,
        ),
    });
  };
})(window.ClassificaMesi);
