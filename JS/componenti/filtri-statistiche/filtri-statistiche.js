// ============================================================
// filtri-statistiche.js — Barra di filtri condivisa dalle pagine delle statistiche
// (Anni, Statistiche totali, Statistiche mensili).
//
// Si scelgono uno o più anni, uno o più mesi e un intervallo di km; ogni cambio chiama
// onChange(stato) e la pagina ricalcola tabella, totali, percentuali e grafici
// solo su ciò che si vede.
//
//   const f = FiltriStatistiche.crea({ anni: ["2024","2025"] | null, mesi: ["Gennaio", ...], onChange });
//   host.before(f.elemento);
//   f.stato      → { anni:Set, mesi:Set (indici), min, max }
//   f.sintesi(html)   scrive la riga riassuntiva sotto i filtri
//   f.passa(km)       true se km sta nell'intervallo scelto
// ============================================================
// (diviso nei file: filtri-statistiche.js, chip.js, barra.js, api.js)

// Spazio condiviso fra le parti di filtri-statistiche.js.
const mFiltriStatistiche = {};

// crea: passo 1 di 3
mFiltriStatistiche.creaParte1 = (ctx, dati) => {
  if (!document.getElementById("fs-stile")) {
    const s = document.createElement("style");
    s.id = "fs-stile";
    s.textContent = ctx.STILE;
    document.head.appendChild(s);
  }
  dati.stato = {
    anni: new Set(dati.anni || []),
    stagioni: new Set(dati.stagioni || []),
    mesi: new Set(dati.mesi.map((_, i) => i)),
    min: NaN,
    max: NaN,
  };
  dati.box = document.createElement("section");
  dati.box.className = "fs-filtri";
  dati.box.setAttribute("aria-label", "Filtri delle statistiche");

  const gruppo = (titolo) => {
    const g = document.createElement("div");
    g.className = "fs-gruppo";
    const h = document.createElement("p");
    h.className = "fs-titolo";
    h.textContent = titolo;
    g.appendChild(h);
    dati.box.appendChild(g);
    return g;
  };
  dati.gStagioni =
    dati.stagioni && dati.stagioni.length > 1 ? gruppo("Stagioni") : null;
  dati.gAnni =
    dati.anni && dati.anni.length > 1 ? gruppo(dati.titoloAnni) : null;
  dati.gMesi = dati.mesi.length > 1 ? gruppo("Mesi") : null;
  dati.gKm = gruppo(dati.titoloKm);
  dati.riga = document.createElement("p");
  dati.riga.className = "fs-sintesi";
  dati.riga.setAttribute("aria-live", "polite");
  dati.box.appendChild(dati.riga);

  const campoKm = (etichetta, chiave) => {
    const l = document.createElement("label");
    l.append(etichetta + " ");
    const i = document.createElement("input");
    i.type = "number";
    i.min = "0";
    i.step = "any";
    i.inputMode = "decimal";
    i.placeholder = "km";
    i.setAttribute("aria-label", `${etichetta} km`);
    i.addEventListener("input", () => {
      const v = parseFloat(String(i.value).replace(",", "."));
      dati.stato[chiave] = Number.isFinite(v) ? v : NaN;
      dati.onChange(dati.stato);
    });
    l.appendChild(i);
    dati.gKm.appendChild(l);
    return i;
  };
  dati.inMin = campoKm("Da", "min");
  dati.inMax = campoKm("A", "max");
};
