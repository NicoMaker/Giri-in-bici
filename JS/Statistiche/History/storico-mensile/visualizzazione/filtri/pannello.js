// ============================================================
// pannello.js — Filtri della pagina Storico mensile
// Anni e mesi si scelgono a piacere (anche più di uno), più un intervallo di km
// per mese. Ogni cambio ricalcola tabella, totali, percentuali e grafici.
// Dipendenze: comune/config-mesi.js, utils (formatNumber)
// ============================================================
// (diviso nei file: pannello.js, chip.js, applicazione.js)

// Spazio condiviso fra le parti di pannello.js.
const mFiltri = {};

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  const STILE = `
.storico-filtri{display:grid;gap:.9rem;margin:0 0 1.2rem;padding:1rem 1.1rem;border:1px solid var(--line,#d8dde6);border-radius:var(--r-lg,16px);background:var(--surface-2,var(--surface,#f6f8fb))}
.storico-filtri__gruppo{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .5rem}
.storico-filtri__titolo{flex:0 0 100%;margin:0;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2,inherit);opacity:.8}
.storico-chip{padding:.38rem .85rem;font:inherit;font-size:.88rem;font-weight:600;color:var(--ink,inherit);background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);border-radius:999px;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.storico-chip:hover{border-color:var(--a1,#0d9488)}
.storico-chip[aria-pressed="true"]{color:#fff;background:var(--a1,#0d9488);border-color:var(--a1,#0d9488)}
.storico-chip--azione{background:transparent;border-style:dashed;font-weight:500}
.storico-filtri label{display:inline-flex;align-items:center;gap:.45rem;font-size:.9rem;font-weight:600}
.storico-filtri input[type=number]{width:7rem;height:40px;padding:0 .8rem;font:inherit;color:var(--ink,inherit);background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);border-radius:999px}
.storico-filtri input[type=number]:focus-visible,.storico-chip:focus-visible{outline:0;border-color:var(--a1,#0d9488);box-shadow:0 0 0 3px var(--a-soft,rgba(13,148,136,.18))}
.storico-sintesi{margin:0;padding:.65rem .9rem;border-radius:12px;background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);font-size:.92rem}
.storico-sintesi strong{font-variant-numeric:tabular-nums}
@media (max-width:560px){.storico-filtri{padding:.8rem}.storico-filtri input[type=number]{width:100%}.storico-filtri label{flex:1 1 100%}}
`;

  const iniettaStile = () => {
    if (document.getElementById("storico-filtri-stile")) return;
    const s = document.createElement("style");
    s.id = "storico-filtri-stile";
    s.textContent = STILE;
    document.head.appendChild(s);
  };

  mFiltri.chip = (testo, premuto, onClick, extra = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `storico-chip ${extra}`.trim();
    b.textContent = testo;
    if (premuto !== null) b.setAttribute("aria-pressed", String(premuto));
    b.addEventListener("click", onClick);
    return b;
  };

  // creaFiltri: passo 1 di 2
  mFiltri.creaFiltriParte1 = (ctx) => {
    iniettaStile();
    ctx.nMesi = ConfigMesi.elenco.length;
    ctx.stato = {
      anni: new Set(ctx.yearLabels),
      mesi: new Set(ConfigMesi.elenco.map((_, i) => i)),
      min: NaN,
      max: NaN,
    };
    ctx.box = document.createElement("section");
    ctx.box.className = "storico-filtri";
    ctx.box.setAttribute("aria-label", "Filtri dello storico");

    const gruppo = (titolo) => {
      const g = document.createElement("div");
      g.className = "storico-filtri__gruppo";
      const h = document.createElement("p");
      h.className = "storico-filtri__titolo";
      h.textContent = titolo;
      g.appendChild(h);
      ctx.box.appendChild(g);
      return g;
    };

    ctx.gAnni = gruppo("Anni");
    ctx.gMesi = gruppo("Mesi");
    ctx.gKm = gruppo("Distanza per mese");
    ctx.sintesi = document.createElement("p");
    ctx.sintesi.className = "storico-sintesi";
    ctx.sintesi.setAttribute("aria-live", "polite");
    ctx.box.appendChild(ctx.sintesi);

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
        ctx.stato[chiave] = Number.isFinite(v) ? v : NaN;
        ctx.onChange();
      });
      l.appendChild(i);
      ctx.gKm.appendChild(l);
      return i;
    };
    ctx.inMin = campoKm("Da", "min");
    ctx.inMax = campoKm("A", "max");
  };
})(window.StoricoMensile);
