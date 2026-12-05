// risultati.js — continua dati-condivisi.js.

window.DatiGiri = window.DatiGiri || {};

((D) => {
  "use strict";

  // Elenco dei risultati in stile "classifica" (lo stesso linguaggio
  // visivo di Statistiche > Storico > Classifica dei mesi): riga
  // cliccabile con un segno "↗" quando il posto ha un link al
  // percorso. Riusa TappePiuLunghe.analizzaLuogo/creaLinkMultipli,
  // le stesse funzioni gia' usate in tutto il resto del sito per
  // riconoscere il link dentro "place" (compreso il caso andata/
  // ritorno con due link separati) — se quello script non e' in
  // pagina, il posto resta comunque leggibile ma non cliccabile.
  D.elencoRisultati = (uscite) => {
    const T = window.TappePiuLunghe;
    const totaleKm = uscite.reduce((somma, u) => somma + u.distanza, 0);

    const righe = uscite
      .map((u, indice) => {
        const info = T
          ? T.analizzaLuogo(u.postoHtml)
          : {
              nome: u.postoHtml,
              nomeTesto: u.postoTesto,
              href: null,
              linkMultipli: null,
            };
        const linkMultipli =
          T && info.linkMultipli ? T.creaLinkMultipli(info.linkMultipli) : "";

        // Sotto il nome del posto: data + anno, poi la stagione
        // completa dell'anno giusto ("Primavera 2025",
        // "Autunno-Inverno 2024-2025").
        const stagioneMostrata = u.stagioneCompleta || u.stagione;

        const dentro =
          '<span class="risultato-riga__posizione">' +
          (indice + 1) +
          "</span>" +
          '<span class="risultato-riga__posto">' +
          info.nome +
          '<small class="risultato-riga__sotto">' +
          u.etichetta +
          " · " +
          stagioneMostrata +
          "</small>" +
          linkMultipli +
          "</span>" +
          '<span class="risultato-riga__km">' +
          window.formatNumber(u.distanza) +
          " km</span>";

        const classi =
          "risultato-riga" + (info.href ? " risultato-riga--cliccabile" : "");
        // Tipo di stagione per colorare la riga (verde/arancione/blu).
        const tipo =
          u.stagione === "Primavera"
            ? "primavera"
            : u.stagione === "Estate"
              ? "estate"
              : "autunno-inverno";
        const attrTipo = ' data-stagione="' + tipo + '"';

        return info.href
          ? '<li class="' +
              classi +
              '"' +
              attrTipo +
              '><a class="risultato-riga__link" href="' +
              info.href +
              '" target="_blank" rel="noopener" aria-label="Apri il percorso di ' +
              info.nomeTesto +
              ", " +
              u.etichetta +
              '">' +
              dentro +
              "</a></li>"
          : '<li class="' + classi + '"' + attrTipo + ">" + dentro + "</li>";
      })
      .join("");

    const riepilogo =
      uscite.length > 1
        ? '<p class="hero-sub">' +
          uscite.length +
          " giri trovati, per un totale di " +
          window.formatNumber(totaleKm) +
          " km.</p>"
        : "";

    return riepilogo + '<ul class="elenco-risultati">' + righe + "</ul>";
  };
})(window.DatiGiri);
