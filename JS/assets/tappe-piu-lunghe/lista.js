// lista.js — continua tappe-piu-lunghe.js.

window.TappePiuLunghe = window.TappePiuLunghe || {};

((T) => {
  "use strict";

  // "opzioni" (facoltativo) serve alla scheda Giri della pagina
  // Classifica per far capire a colpo d'occhio quali sono i primi 3:
  //   segnaPodio:   i primi 3 hanno il contorno oro/argento/bronzo (numero semplice);
  //   perPosizione: "primi 3" = le prime tre righe nell'ordine mostrato
  //                 (come il podio sopra la lista). Senza, vale solo
  //                 chi ha "posPodio" (0, 1, 2) già scritto nella riga:
  //                 es. i tre giri più lunghi di un anno, ovunque
  //                 stiano nell'elenco;
  //   medaglie:     i primi 3 mostrano 🥇🥈🥉 al posto del numero;
  //   separatore:   dopo la terza riga, una riga di separazione
  //                 "primi 3 / dal 4º in poi" (solo se ce ne sono altre).
  // Senza "opzioni" la lista è identica a prima (pagine di stagione e
  // di periodo comprese).
  T.creaLista = (righe, totaleKm, limite, opzioni) => {
    opzioni = opzioni || {};
    // "massimo" scala la barra di ogni riga: va preso col vero valore
    // più alto (Math.max), non il primo elemento. Con il pulsante
    // "Ordine" la lista può arrivare qui ordinata dal più corto al
    // più lungo, dove il primo elemento è il più BASSO.
    const massimo = righe.reduce(
      (m, r) => (r.distance > m ? r.distance : m),
      0,
    );
    const righeMostrate = limite ? righe.slice(0, limite) : righe;
    return righeMostrate
      .map((r, i) => {
        const quota = massimo > 0 ? (r.distance / massimo) * 100 : 0;
        const percentualeTotale =
          totaleKm > 0 ? formatNumber((r.distance / totaleKm) * 100) : "0";
        // Posto sul podio (0, 1, 2) o null: decide medaglia e stile.
        let posPodio = null;
        if (opzioni.segnaPodio) {
          if (r.posPodio != null) posPodio = r.posPodio;
          else if (opzioni.perPosizione && i < 3) posPodio = i;
        }
        // Nell'elenco il numero resta semplice (niente medaglia): i primi 3
        // si riconoscono dal contorno oro/argento/bronzo della riga. Le
        // medaglie restano solo nel podio sopra l'elenco.
        // Con "medaglie" (vista "Giri per anno") i primi 3 mostrano
        // anche la medaglia, come nel podio sopra la tabella.
        const posizioneHtml =
          posPodio != null && opzioni.medaglie
            ? '<span class="classifica-riga__posizione classifica-riga__posizione--medaglia" aria-label="' +
              (posPodio + 1) +
              'º posto">' +
              mTappePiuLunghe.MEDAGLIE[posPodio] +
              "</span>"
            : '<span class="classifica-riga__posizione">' +
              (posPodio != null ? posPodio + 1 : i + 1) +
              "&ordm;</span>";
        const dentro =
          posizioneHtml +
          '<span class="classifica-riga__mese">' +
          r.nome +
          '<small class="classifica-riga__sotto">' +
          r.etichetta +
          "</small>" +
          mTappePiuLunghe.creaLinkMultipli(r.linkMultipli) +
          '</span><span class="classifica-riga__barra"><span style="--percentuale:' +
          quota +
          '%"></span></span><span class="classifica-riga__km anima-numero">' +
          formatItalianNumber(r.distance) +
          ' km</span><span class="classifica-riga__percentuale">' +
          percentualeTotale +
          " %</span>";
        // Con "segnaPodio" il bordo/riquadro da podio spetta solo a chi
        // è davvero sul podio; altrimenti vale come sempre per le
        // prime tre righe.
        const sulPodio = opzioni.segnaPodio ? posPodio != null : i < 3;
        const classi =
          "classifica-riga" +
          (sulPodio ? " classifica-riga--podio" : "") +
          (opzioni.segnaPodio && posPodio != null
            ? " classifica-riga--podio-" + (posPodio + 1)
            : "") +
          (r.href ? " classifica-riga--cliccabile" : "");
        const attrRiga = r.stagioneClasse
          ? ' data-stagione="' + r.stagioneClasse + '"'
          : "";
        const riga = r.href
          ? '<li class="' +
            classi +
            '"' +
            attrRiga +
            '><a class="classifica-riga__link" href="' +
            r.href +
            '" target="_blank" rel="noopener" aria-label="Vedi il percorso di ' +
            r.nomeTesto +
            ", " +
            r.etichetta +
            '">' +
            dentro +
            "</a></li>"
          : '<li class="' + classi + '"' + attrRiga + ">" + dentro + "</li>";
        return riga;
      })
      .join("");
  };
})(window.TappePiuLunghe);
