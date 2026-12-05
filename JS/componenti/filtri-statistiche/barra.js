// barra.js — continua filtri-statistiche.js.

// crea: passo 3 di 3
mFiltriStatistiche.creaParte3 = (ctx, dati) => {
  dati.gKm.appendChild(
    ctx.chip(
      "Reimposta filtri",
      null,
      () => {
        (dati.anni || []).forEach((a) => dati.stato.anni.add(a));
        (dati.stagioni || []).forEach((a) => dati.stato.stagioni.add(a));
        dati.mesi.forEach((_, i) => dati.stato.mesi.add(i));
        dati.stato.min = dati.stato.max = NaN;
        dati.inMin.value = dati.inMax.value = "";
        dati.cambia();
      },
      "fs-chip--azione",
    ),
  );
  dati.disegna();

  return {
    valore: {
      elemento: dati.box,
      stato: dati.stato,
      sintesi: (html) => (dati.riga.innerHTML = html),
      passa: (km) =>
        km >= (Number.isFinite(dati.stato.min) ? dati.stato.min : -Infinity) &&
        km <= (Number.isFinite(dati.stato.max) ? dati.stato.max : Infinity),
      filtrato: () =>
        dati.stato.mesi.size < dati.mesi.length ||
        (dati.anni ? dati.stato.anni.size < dati.anni.length : false) ||
        (dati.stagioni
          ? dati.stato.stagioni.size < dati.stagioni.length
          : false) ||
        Number.isFinite(dati.stato.min) ||
        Number.isFinite(dati.stato.max),
    },
  };
};

// filtriStatistiche: passo 1 di 1
mFiltriStatistiche.filtriStatisticheParte1 = (ctx) => {
  "use strict";

  ctx.STILE = `
.fs-filtri{display:grid;gap:.9rem;margin:0 0 1.2rem;padding:1rem 1.1rem;border:1px solid var(--line,#d8dde6);border-radius:var(--r-lg,16px);background:var(--surface-2,var(--surface,#f6f8fb))}
.fs-gruppo{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .5rem}
.fs-titolo{flex:0 0 100%;margin:0;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.8}
.fs-chip{padding:.38rem .85rem;font:inherit;font-size:.88rem;font-weight:600;color:var(--ink,inherit);background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);border-radius:999px;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.fs-chip:hover{border-color:var(--a1,#0d9488)}
.fs-chip[aria-pressed="true"]{color:#fff;background:var(--a1,#0d9488);border-color:var(--a1,#0d9488)}
.fs-chip--azione{background:transparent;border-style:dashed;font-weight:500}
.fs-filtri label{display:inline-flex;align-items:center;gap:.45rem;font-size:.9rem;font-weight:600}
.fs-filtri input[type=number]{width:7rem;height:40px;padding:0 .8rem;font:inherit;color:var(--ink,inherit);background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);border-radius:999px}
.fs-filtri input[type=number]:focus-visible,.fs-chip:focus-visible{outline:0;border-color:var(--a1,#0d9488);box-shadow:0 0 0 3px var(--a-soft,rgba(13,148,136,.18))}
.fs-sintesi{margin:0;padding:.65rem .9rem;border-radius:12px;background:var(--surface,#fff);border:1px solid var(--line,#d8dde6);font-size:.92rem}
.fs-sintesi strong{font-variant-numeric:tabular-nums}
@media (max-width:560px){.fs-filtri{padding:.8rem}.fs-filtri input[type=number]{width:100%}.fs-filtri label{flex:1 1 100%}}
`;

  ctx.chip = (testo, premuto, onClick, extra = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `fs-chip ${extra}`.trim();
    b.textContent = testo;
    if (premuto !== null) b.setAttribute("aria-pressed", String(premuto));
    b.addEventListener("click", onClick);
    return b;
  };

  const crea = ({
    anni = null,
    titoloAnni = "Anni",
    stagioni = null,
    mesi,
    titoloKm = "Distanza per mese",
    onChange,
  }) => {
    const dati = {};
    dati.anni = anni;
    dati.titoloAnni = titoloAnni;
    dati.stagioni = stagioni;
    dati.mesi = mesi;
    dati.titoloKm = titoloKm;
    dati.onChange = onChange;
    mFiltriStatistiche.creaParte1(ctx, dati);
    mFiltriStatistiche.creaParte2(ctx, dati);
    const esito3 = mFiltriStatistiche.creaParte3(ctx, dati);
    if (esito3) return esito3.valore;
  };

  return { valore: { crea } };
};
