// ============================================================
// schede.js — HTML delle bici e delle intestazioni illustrate
//
// Costruisce il markup e basta: non tocca la pagina e non decide
// cosa mostrare. Legge i dati da Bici.dati, riempito da ScriptBici.js.
// ============================================================

window.Bici = window.Bici || {};

((B) => {
  "use strict";

  // Categorie di default: servono solo se bici.json non ha ancora "categorie"
  // (le categorie si creano, rinominano ed eliminano dal gestionale).
  const CATEGORIE_DEFAULT = [
    { id: "mtb", etichetta: "Mountain bike", icona: "montagna" },
    { id: "corsa", etichetta: "Bici da corsa", icona: "velocita" },
  ];
  const FRASE_HOME =
    "La Madonnina in Bici ci ricorda perché pedaliamo: benessere, salute e libertà a ogni giro di pedale.";

  // Testo preso dal JSON -> testo sicuro dentro l'HTML.
  B.esc = (valore) =>
    String(valore ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  // Completa i dati letti da bici.json: categorie, etichette, intro.
  B.preparaDati = (data) => {
    data.intestazioni = data.intestazioni || {};
    data.bici = Array.isArray(data.bici) ? data.bici : [];
    const categorie =
      Array.isArray(data.categorie) && data.categorie.length
        ? data.categorie.slice()
        : CATEGORIE_DEFAULT.slice();
    // una bici con una categoria non elencata non sparisce: la categoria compare da sola
    data.bici.forEach((b) => {
      if (b.tipo && !categorie.some((c) => c.id === b.tipo))
        categorie.push({ id: b.tipo, etichetta: b.tipo, icona: "bici" });
    });
    data.categorie = categorie;
    B.ETICHETTE_TIPO = {};
    categorie.forEach((c) => {
      B.ETICHETTE_TIPO[c.id] = c.etichetta || c.id;
    });
    data.intro = (data.intro || "").trim() || FRASE_HOME;
    return data;
  };

  B.ETICHETTE_TIPO = {};

  // Riga di intestazioni AI per la categoria selezionata (3 per riga).
  // Con "tutte" uniamo le gallerie di tutte le categorie cosi' si vedono
  // tutte le immagini celebrative, non solo quelle di una categoria.
  B.renderIntestazioni = (tipo) => {
    const data = B.dati;
    const immagini =
      tipo === "tutte"
        ? data.categorie.flatMap((c) => data.intestazioni[c.id] || [])
        : data.intestazioni[tipo];
    if (!immagini || !immagini.length) return "";
    return `
          <div class="bici-hero-row">
            ${immagini.map((img) => `<img src="${B.esc(img)}" alt="" loading="lazy" />`).join("")}
          </div>`;
  };

  // Una singola card scheda tecnica
  B.renderCard = (bici) => {
    const rapportoTotale = bici.avanti * bici.dietro;
    return `
          <article class="bici-card">
            <div class="bici-card__media">
              <img src="${B.esc(bici.immagine)}" alt="${B.esc(bici.nome)}" loading="lazy" />
              <span class="bici-card__anno">${bici.anno}</span>
            </div>
            <div class="bici-card__body">
              <h3 class="bici-card__nome">${B.esc(bici.nome)}</h3>
              <span class="bici-card__tipo">${B.esc(B.ETICHETTE_TIPO[bici.tipo] || bici.tipo)}</span>
              <ul class="bici-card__specs">
                <li class="bici-card__spec">
                  <span class="material-icons">adjust</span>
                  <span class="bici-card__spec-text">
                    <span class="bici-card__spec-label">Freni</span>
                    <span class="bici-card__spec-value">${B.esc(bici.tipo_freni)}</span>
                  </span>
                </li>
                <li class="bici-card__spec">
                  <span class="material-icons">construction</span>
                  <span class="bici-card__spec-text">
                    <span class="bici-card__spec-label">Materiale</span>
                    <span class="bici-card__spec-value">${B.esc(bici.materiale)}</span>
                  </span>
                </li>
                <li class="bici-card__spec">
                  <span class="material-icons">circle</span>
                  <span class="bici-card__spec-text">
                    <span class="bici-card__spec-label">Ruote</span>
                    <span class="bici-card__spec-value">${bici.misura_ruote}"</span>
                  </span>
                </li>
                <li class="bici-card__spec">
                  <span class="material-icons">event</span>
                  <span class="bici-card__spec-text">
                    <span class="bici-card__spec-label">Anno</span>
                    <span class="bici-card__spec-value bici-card__spec-value--anno">${bici.anno}</span>
                  </span>
                </li>
                <li class="bici-card__spec bici-card__spec--wide">
                  <span class="material-icons">settings</span>
                  <span class="bici-card__spec-text">
                    <span class="bici-card__spec-label">Cambio</span>
                    <span class="bici-card__spec-value">${bici.avanti} avanti &times; ${bici.dietro} dietro &mdash; ${rapportoTotale} ${pluralizza(rapportoTotale, "rapporto totale", "rapporti totali")}</span>
                  </span>
                </li>
              </ul>
            </div>
          </article>`;
  };
})(window.Bici);
