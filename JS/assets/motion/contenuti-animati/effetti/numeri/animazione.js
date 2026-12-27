// animazione.js — continua conteggio.js.

window.ContenutiAnimati = window.ContenutiAnimati || {};

((CA) => {
  "use strict";

  // ------------------------------------------------------------
  // animaConteggio — passaggio puramente estetico: fa ripartire da
  // 0 gli span gia' costruiti (e gia' al valore finale) e li fa
  // risalire. Se qualcosa va storto o non viene mai chiamata, gli
  // span restano comunque al valore finale corretto.
  // ------------------------------------------------------------
  const animaConteggio = (voci) => {
    for (let j = 0; j < voci.length; j++) {
      const v = voci[j];
      v.span.textContent = mNumeri.formattaNumero(0, v.decimali, v.minInteri);
      mNumeri.conta(v.span, v.valore, v.decimali, v.minInteri);
    }
  };

  // Conta solo quando la card entra davvero nello schermo
  let osservatoreNumeri = null;
  const vociPerElemento = typeof WeakMap === "function" ? new WeakMap() : null;

  // .misuracolore sono le righe delle card; .anima-numero e' l'aggancio
  // per i numeri fuori da quelle righe. In piu' si animano anche i
  // numeri delle tabelle (celle td: storico mensile, mesi, totali...) e
  // i valori delle schede bici: cosi' "tutti i numeri, da ogni parte"
  // entrano contando. Le intestazioni (th) e le etichette restano ferme.
  // L'anno della bici (.bici-card__spec-value--anno) e la colonna
  // "Anno" della tabella mese per mese (td.td-anno, Statistiche
  // Totali) restano esclusi: sono un anno, non una quantita', e non
  // vanno scritti con il punto delle migliaia (es. 2020, mai 2.020).
  CA.preparaNumeri = (radice) => {
    const selettore =
      ".misuracolore:not([data-costruito])," +
      ".anima-numero:not([data-costruito])," +
      "td:not(.td-anno):not([data-costruito])," +
      ".bici-card__spec-value:not(.bici-card__spec-value--anno):not([data-costruito])";
    const elementi = (radice || document).querySelectorAll(selettore);
    if (!elementi.length) return;

    // Passaggio 1 — SEMPRE, subito: costruisce il markup finale.
    // Da qui in poi la card ha gia' il suo aspetto definitivo,
    // indipendentemente da scroll, IntersectionObserver o
    // preferenze di movimento.
    const daOsservare = [];
    elementi.forEach((el) => {
      // nelle tabelle a colpo d'occhio i numeri restano fermi: si leggono subito
      if (el.closest(".storico-compatta") || el.querySelector(".pct")) return;
      const voci = mNumeri.costruisciNumeri(el);
      if (!voci.length) return;
      if (vociPerElemento) vociPerElemento.set(el, voci);
      daOsservare.push(el);
    });

    // Passaggio 2 — SOLO estetico e SOLO se ammesso: fa risalire i
    // numeri da 0 quando la card entra nello schermo.
    if (mNumeri.motoRidotto || !vociPerElemento || !daOsservare.length) return;

    if (!("IntersectionObserver" in window)) return;

    if (!osservatoreNumeri) {
      osservatoreNumeri = new IntersectionObserver(
        (voci) => {
          voci.forEach((voce) => {
            if (!voce.isIntersecting) return;
            const elencoNumeri = vociPerElemento.get(voce.target);
            if (elencoNumeri) animaConteggio(elencoNumeri);
            osservatoreNumeri.unobserve(voce.target);
          });
        },
        { threshold: 0.25 },
      );
    }

    daOsservare.forEach((el) => {
      osservatoreNumeri.observe(el);
    });
  };
})(window.ContenutiAnimati);
