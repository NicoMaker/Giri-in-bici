// caricamento.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaGiriAvvio: passo 1 di 4
  mVistaGiri.avviaVistaGiriAvvioParte1 = async (ctx, dati) => {
    const configStagioni = [
      "json/Estate/generale.json",
      "json/Primavera/generale.json",
      "json/Autunno_Inverno/generale.json",
    ];
    const configuazioni = await Promise.all(
      configStagioni.map((url) => fetchJSON(url)),
    );

    function annoReale(etichettaPeriodo, meseNum) {
      const intervallo = etichettaPeriodo.match(/^(\d{4})-(\d{4})$/);
      if (!intervallo) return parseInt(etichettaPeriodo, 10);
      return meseNum >= 10
        ? parseInt(intervallo[1], 10)
        : parseInt(intervallo[2], 10);
    }

    dati.tutteLeTappe = [];
    for (const config of configuazioni) {
      const periodi = Object.entries(config.subPeriods || {});
      const datiPeriodi = await Promise.all(
        periodi.map(([, file]) => fetchJSON(file)),
      );
      periodi.forEach(([etichettaPeriodo], indice) => {
        const uscite = datiPeriodi[indice] || [];
        uscite.forEach((r) => {
          const info = TappePiuLunghe.analizzaLuogo(r.place);
          const [giornoTesto, meseTesto] = (r.date || "").split(" ");
          const giorno = parseInt(giornoTesto, 10) || 0;
          const meseNum = ConfigMesi.ordine[meseTesto] || 0;
          const anno = annoReale(etichettaPeriodo, meseNum) || 0;
          const dataCompleta = `${String(giorno).padStart(2, "0")} ${meseTesto} ${anno}`;
          // Periodo scritto come nei file e nelle pagine del sito:
          // "2026" (Primavera/Estate) oppure "2025-2026" (Autunno ·
          // Inverno, a cavallo di due anni).
          const periodoLeggibile = String(etichettaPeriodo);
          dati.tutteLeTappe.push({
            nome: info.nome,
            nomeTesto: info.nomeTesto,
            href: info.href,
            linkMultipli: info.linkMultipli,
            stagione: config.season,
            stagioneClasse: mVistaGiri.classeStagione(config.season),
            anno,
            periodo: etichettaPeriodo,
            // Elenco completo (classifica): data, stagione e periodo di
            // OGNI stagione, scritto per esteso: "Primavera 2026",
            // "Autunno - Inverno 2025-2026".
            etichetta: `${dataCompleta} · ${config.season} ${periodoLeggibile}`,
            // Solo la data (usata come testo breve).
            dataTesto: dataCompleta,
            distance: r.distance,
            dataOrdine: anno * 10000 + meseNum * 100 + giorno,
          });
        });
      });
    }

    dati.contenitoreStagioneEl = document.getElementById(
      "tappe-filtro-stagione",
    );
    dati.contenitoreAnnoEl = document.getElementById("tappe-filtro-anno");

    // Ora ognuno dei due filtri può avere più scelte insieme (prima
    // due <select> con una sola scelta a testa): vedi
    // assets/ui/filtro-multiplo.js. Si può restringere a una sola
    // coppia precisa (solo Primavera 2021), cambiare idea e
    // restringerla a un'altra (solo Estate 2025), oppure lasciarne
    // scelte diverse insieme.
    dati.filtroStagione = null;
    dati.filtroAnno = null;

    dati.stagioniUniche = [
      ...new Set(dati.tutteLeTappe.map((t) => t.stagione)),
    ];
  };
})(window.ClassificaMesi);
