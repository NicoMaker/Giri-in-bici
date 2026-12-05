// podio.js — continua tappe-piu-lunghe.js.

window.TappePiuLunghe = window.TappePiuLunghe || {};

((T) => {
  "use strict";

  T.creaPodio = (righe, totaleKm) => {
    return righe
      .slice(0, 3)
      .map((r, i) => {
        // Bottone "Vai alla tappa" in fondo alla card, stesso stile
        // (.podio__vai, gia' condiviso via CSS) del "Vai alla stagione"
        // e "Vai al periodo" degli altri due podi. Ha senso solo se la
        // card e' un unico link cliccabile: col gruppo andata/ritorno
        // non c'e' un singolo href a cui puntare, e le due pillole
        // stesse fanno gia' da invito al click.
        const vaiATappa = r.href
          ? '<span class="podio__vai">Vai alla tappa <span class="freccia" aria-hidden="true">→</span></span>'
          : "";
        // Stessa percentuale sul totale mostrata nella riga corrispondente
        // della classifica completa qui sotto (classifica-riga__percentuale),
        // cosi' il podio in cima e la lista restano coerenti a colpo d'occhio.
        const percentualeTotale =
          totaleKm > 0 ? formatNumber((r.distance / totaleKm) * 100) : "0";
        const dentro =
          '<span class="podio__medaglia" aria-hidden="true">' +
          mTappePiuLunghe.MEDAGLIE[i] +
          '</span><span class="podio__mese">' +
          r.nome +
          "</span>" +
          mTappePiuLunghe.creaLinkMultipli(r.linkMultipli) +
          '<span class="podio__km anima-numero">' +
          formatItalianNumber(r.distance) +
          ' km</span><span class="podio__percentuale">' +
          percentualeTotale +
          ' % del totale</span><span class="podio__dettaglio">' +
          r.etichetta +
          "</span>" +
          vaiATappa;
        const attrStagione = r.stagioneClasse
          ? ' data-stagione="' + r.stagioneClasse + '"'
          : "";
        return r.href
          ? '<a class="podio__gradino podio__gradino--' +
              (i + 1) +
              '"' +
              attrStagione +
              ' href="' +
              r.href +
              '" target="_blank" rel="noopener">' +
              dentro +
              "</a>"
          : '<div class="podio__gradino podio__gradino--' +
              (i + 1) +
              '"' +
              attrStagione +
              ">" +
              dentro +
              "</div>";
      })
      .join("");
  };
})(window.TappePiuLunghe);
