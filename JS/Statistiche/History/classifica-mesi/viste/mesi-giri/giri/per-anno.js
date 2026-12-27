// per-anno.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // Un blocco per ogni anno solare, con tutti i giri di quell'anno.
  // L'anno più recente per primo, tranne con "Meno recente" (data-vecchio).
  // Ogni giro tiene il colore e l'etichetta della sua stagione, come
  // nella Classifica, ma i giri NON sono raggruppati per stagione.
  mVistaGiri.creaGiriPerAnno = (righe, ordine) => {
    if (!righe.length) {
      return '<p class="errore-grafico">Nessun giro corrisponde ai filtri scelti.</p>';
    }
    // I blocchi sono sempre gli anni solari (2026, 2025 ...): i periodi
    // di Autunno · Inverno (2025/2026) esistono solo nella Classifica.
    const perAnno = new Map();
    righe.forEach((r) => {
      const k = String(r.anno);
      if (!perAnno.has(k)) perAnno.set(k, []);
      perAnno.get(k).push({ ...r });
    });
    const anni = [...perAnno.keys()].sort((a, b) => a.localeCompare(b));
    if (ordine !== "data-vecchio") anni.reverse();

    const blocchi = anni.map((chiave) => {
      const giri = perAnno.get(chiave);
      const anno = chiave;
      const km = giri.reduce((t, r) => t + r.distance, 0);
      const media = giri.length ? km / giri.length : 0;
      const lungo = mVistaGiri.piuLungo(giri);
      const nGiri = `${giri.length} ${pluralizza(giri.length, "giro", "giri")}`;
      // I tre giri più lunghi dell'anno (gli stessi del podio sopra):
      // ogni riga che ne fa parte porta la sua medaglia, ovunque si
      // trovi nell'elenco. Solo quando l'elenco è "dal più lungo" e non
      // diviso per stagione i tre stanno davvero in cima: lì si traccia
      // anche la riga di separazione dal 4º in poi.
      TappePiuLunghe.ordina(giri, ordine)
        .slice(0, 3)
        .forEach((r, i) => {
          r.posPodio = i;
        });
      const separaPodio = ordine === "desc";
      const corpo = `<ol class="classifica-lista giri-anno__lista">${TappePiuLunghe.creaLista(TappePiuLunghe.ordina(giri, ordine), km, undefined, { segnaPodio: true, separatore: separaPodio })}</ol>`;
      const piede = `<ol class="classifica-lista giri-anno__lista giri-anno__lista--totale">${CM.creaRigaTotale(
        km,
        `${anno} · ${nGiri} · media ${mVistaGiri.num(media)} km a giro`,
      )}</ol>`;
      return `
        <section class="giri-anno" id="giri-anno-${chiave}">
          <header class="giri-anno__testa">
            <h3 class="giri-anno__titolo">${anno}</h3>
            <dl class="giri-anno__dati">
              <div><dt>Giri fatti</dt><dd>${giri.length}</dd></div>
              <div><dt>Km totali</dt><dd>${formatItalianNumber(km)} km</dd></div>
              <div><dt>Media a giro</dt><dd>${mVistaGiri.num(media)} km</dd></div>
              <div><dt>Più lungo</dt><dd>${formatItalianNumber(lungo.distance)} km</dd></div>
            </dl>
          </header>
          <div class="giri-anno__podio">
            <div class="podio">${TappePiuLunghe.creaPodio(TappePiuLunghe.ordina(giri, ordine), km)}</div>
          </div>
          ${corpo}
          ${piede}
        </section>`;
    });

    const totaleKm = righe.reduce((t, r) => t + r.distance, 0);
    const mediaGiro = righe.length ? totaleKm / righe.length : 0;
    const mediaAnno = anni.length ? totaleKm / anni.length : 0;
    const totale = `<ol class="classifica-lista giri-anno__lista giri-anno__lista--totale giri-anno__lista--finale">${CM.creaRigaTotale(
      totaleKm,
      `${righe.length} ${pluralizza(righe.length, "giro", "giri")} in ${anni.length} ${pluralizza(anni.length, "anno", "anni")} · media ${mVistaGiri.num(mediaGiro)} km a giro, ${mVistaGiri.num(mediaAnno)} km all'anno`,
    )}</ol>`;
    return blocchi.join("") + totale;
  };
})(window.ClassificaMesi);
