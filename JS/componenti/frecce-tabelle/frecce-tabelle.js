// frecce-tabelle.js — Frecce dentro ogni tabella: su/giù e sinistra/destra.
//
//   I pulsanti ◀ ▲ ▼ ▶ nell'intestazione della tabella (e le frecce ← ↑ ↓ →
//   della tastiera) spostano la cella evidenziata: ▲ ▼ cambiano riga, ◀ ▶
//   cambiano colonna. Il riquadro e la pagina la seguono (anche in orizzontale).
//   Finita una tabella con ▲ ▼ si passa a quella dopo (o prima).
//   Un clic su una cella la sceglie, Esc toglie l'evidenziazione.
//   ← → da tastiera agiscono solo quando c'è già una cella scelta in vista,
//   così non tolgono lo scorrimento orizzontale normale della pagina.

const MARGINE = 12;
const motoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const comportamento = () => (motoRidotto.matches ? "auto" : "smooth");

const STILE = `
.frecce-riquadro{max-height:min(70vh,640px);overflow:auto}
.frecce-riquadro thead{position:sticky;top:0;z-index:3}
.frecce-riquadro .frecce-riga-testa>th{position:sticky;top:0;z-index:3}
.frecce-testa{display:flex;flex-wrap:nowrap;justify-content:center;gap:.25rem;margin-top:.35rem}
.frecce-testa button{flex:none;width:28px;height:28px;padding:0;font:700 .75rem/1 sans-serif;color:#0f172a;background:#fff;border:0;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}
.frecce-testa button[data-d=sx]::before{content:"◀"}
.frecce-testa button[data-d=su]::before{content:"▲"}
.frecce-testa button[data-d=giu]::before{content:"▼"}
.frecce-testa button[data-d=dx]::before{content:"▶"}
.frecce-testa button:disabled{opacity:.4;cursor:default}
main tr.riga-scelta>*{box-shadow:inset 0 3px 0 var(--a1,#0d9488),inset 0 -3px 0 var(--a1,#0d9488)}
main .cella-scelta{outline:2px solid var(--a1,#0d9488);outline-offset:-2px;background-image:linear-gradient(rgba(13,148,136,.22),rgba(13,148,136,.22))}
@media print{.frecce-testa{display:none}.frecce-riquadro{max-height:none;overflow:visible}}
`;

const tabelle = () =>
  [...document.querySelectorAll("main table")].filter(
    (t) => !t.closest("dialog") && t.getClientRects().length,
  );

// il riquadro con scorrimento proprio (verticale "y" o orizzontale "x"),
// se la tabella ne ha uno
const riquadro = (t, asse = "y") => {
  const x = asse === "x";
  for (let n = t.parentElement; n && n !== document.body; n = n.parentElement) {
    const stile = getComputedStyle(n);
    if (
      x
        ? n.scrollWidth > n.clientWidth + 4 &&
          /auto|scroll/.test(stile.overflowX)
        : n.scrollHeight > n.clientHeight + 4 &&
          /auto|scroll/.test(stile.overflowY)
    )
      return n;
  }
  return null;
};

// altezza occupata in alto dalla barra fissa
const sottoBarra = () => {
  let n = document.elementFromPoint(window.innerWidth / 2, 1);
  for (; n && n !== document.body; n = n.parentElement) {
    if (/fixed|sticky/.test(getComputedStyle(n).position) && !n.closest("main"))
      return n.getBoundingClientRect().bottom + MARGINE;
  }
  return 72;
};

const SPAZIO_SOTTO = 24; // margine in fondo allo schermo
let scelta = null; // la riga evidenziata
let colonna = 0; // la colonna evidenziata dentro la riga
let cellaScelta = null;

const righe = (t) =>
  [...t.tBodies]
    .flatMap((c) => [...c.rows])
    .filter((r) => r.querySelector("td") && r.getClientRects().length);

const sullaPagina = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > sottoBarra() && r.top < window.innerHeight;
};

// la parte libera del riquadro, tra intestazione e totali fissi
const spazioRiquadro = (t, box) => {
  const r = box.getBoundingClientRect();
  const fisso = (el) =>
    el && /sticky/.test(getComputedStyle(el).position) ? el.offsetHeight : 0;
  const testa =
    t.tHead?.offsetHeight ??
    t.querySelector(".frecce-riga-testa")?.offsetHeight ??
    0;
  return [r.top + testa, r.bottom - fisso(t.tFoot)];
};

const evidenzia = (riga, col = colonna) => {
  scelta?.classList.remove("riga-scelta");
  cellaScelta?.classList.remove("cella-scelta");
  scelta = riga;
  cellaScelta = null;
  if (riga) {
    colonna = Math.max(0, Math.min(col, riga.cells.length - 1));
    cellaScelta = riga.cells[colonna] || null;
    cellaScelta?.classList.add("cella-scelta");
  }
  riga?.classList.add("riga-scelta");
};

// porta la cella scelta in vista in orizzontale
const mostraX = (cella) => {
  const box = riquadro(cella.closest("table"), "x");
  const r = cella.getBoundingClientRect();
  const [da, a] = box
    ? [box.getBoundingClientRect().left, box.getBoundingClientRect().right]
    : [0, window.innerWidth];
  let d = 0;
  if (r.left < da + MARGINE) d = r.left - (da + MARGINE);
  else if (r.right > a - MARGINE) d = r.right - (a - MARGINE);
  if (!d) return;
  if (box) box.scrollLeft += d;
  else window.scrollBy({ left: d, behavior: "instant" });
};

// porta la riga in vista: prima dentro il riquadro, poi nella pagina
const mostra = (riga) => {
  const t = riga.closest("table");
  const box = riquadro(t);
  if (box) {
    const [su, giu] = spazioRiquadro(t, box);
    const r = riga.getBoundingClientRect();
    if (r.top < su) box.scrollTop -= su - r.top;
    else if (r.bottom > giu) box.scrollTop += r.bottom - giu;
  }
  const alto = sottoBarra() + (box ? 0 : 40);
  const basso = window.innerHeight - SPAZIO_SOTTO;
  const r = riga.getBoundingClientRect();
  if (r.top < alto) window.scrollBy({ top: r.top - alto, behavior: "instant" });
  else if (r.bottom > basso)
    window.scrollBy({ top: r.bottom - basso, behavior: "instant" });
  if (cellaScelta) mostraX(cellaScelta);
};

// la tabella più visibile sullo schermo (null se nessuna è in vista)
const attuale = () => {
  const alto = sottoBarra();
  let meglio = null;
  let max = 0;
  for (const t of tabelle()) {
    const r = t.getBoundingClientRect();
    const visibile =
      Math.min(r.bottom, window.innerHeight) - Math.max(r.top, alto);
    if (visibile > max) {
      max = visibile;
      meglio = t;
    }
  }
  return meglio;
};

// la riga da cui parte il movimento quando non ce n'è ancora una scelta in vista
const prima = (verso, tabella) => {
  const t = tabella || attuale();
  if (!t) return null;
  const box = riquadro(t);
  const [su, giu] = box ? spazioRiquadro(t, box) : [0, window.innerHeight];
  const alto = Math.max(su, sottoBarra());
  const basso = Math.min(giu, window.innerHeight - SPAZIO_SOTTO);
  const inVista = righe(t).filter((r) => {
    const q = r.getBoundingClientRect();
    return q.top >= alto - 2 && q.bottom <= basso + 2;
  });
  const lista = inVista.length ? inVista : righe(t);
  return lista[verso > 0 ? 0 : lista.length - 1] || null;
};

// restituisce l'azione che sposta la riga di un passo, oppure null se non si può.
// `tabella` è quella dei pulsanti premuti; senza, vale la tastiera.
const dentro = (verso, tabella) => {
  let meta = null;
  const valida =
    scelta?.isConnected &&
    scelta.getClientRects().length &&
    (tabella ? scelta.closest("table") === tabella : sullaPagina(scelta));
  if (valida) {
    const t = scelta.closest("table");
    const lista = righe(t);
    meta = lista[lista.indexOf(scelta) + verso];
    if (!meta) {
      const altre = tabelle();
      const vicina = altre[altre.indexOf(t) + verso];
      if (vicina) {
        const l = righe(vicina);
        meta = l[verso > 0 ? 0 : l.length - 1];
      }
    }
  } else meta = prima(verso, tabella);
  return meta
    ? () => {
        evidenzia(meta);
        mostra(meta);
      }
    : null;
};

// la riga scelta è ancora valida (e, per i pulsanti, è in questa tabella)?
const sceltaValida = (tabella) =>
  scelta?.isConnected &&
  scelta.getClientRects().length &&
  (tabella ? scelta.closest("table") === tabella : sullaPagina(scelta));

// azione che sposta la colonna di un passo (-1 sinistra, +1 destra), o null.
// Senza una cella scelta il primo clic parte dalla prima riga in vista.
const dilato = (verso, tabella) => {
  if (!sceltaValida(tabella)) {
    const riga = prima(1, tabella);
    return riga
      ? () => {
          evidenzia(riga, 0);
          mostra(riga);
        }
      : null;
  }
  const n = colonna + verso;
  if (n < 0 || n >= scelta.cells.length) return null;
  const riga = scelta;
  return () => {
    evidenzia(riga, n);
    mostra(riga);
  };
};

const azioneDi = (d, tabella) =>
  d === "sx"
    ? dilato(-1, tabella)
    : d === "dx"
      ? dilato(1, tabella)
      : dentro(d === "giu" ? 1 : -1, tabella);

// frecce della tastiera: non toccano campi, menu e finestre aperte
const tastiera = (e) => {
  if (e.key === "Escape") return evidenzia(null);
  const lati = e.key === "ArrowLeft" || e.key === "ArrowRight";
  if (!lati && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)
    return;
  if (
    e.target.closest?.(
      "input, select, textarea, [contenteditable], dialog, gib-barra, [role=menu], [role=listbox]",
    ) ||
    document.querySelector("dialog[open], [aria-modal=true]:not([hidden])")
  )
    return;
  if (lati && !sceltaValida()) return; // senza cella scelta ← → restano alla pagina
  const azione = lati
    ? dilato(e.key === "ArrowRight" ? 1 : -1)
    : dentro(e.key === "ArrowDown" ? 1 : -1);
  if (!azione) return; // fine delle tabelle: la pagina scorre come sempre
  e.preventDefault();
  azione();
};

// mette le quattro frecce nella prima casella dell'intestazione; la tabella scorre
// nel suo riquadro, così l'intestazione (e le frecce) restano sempre in vista
const installa = (t, programma) => {
  const riga = t.rows[0]; // l'intestazione, con o senza <thead>
  const casella = riga && !riga.querySelector("td") ? riga.cells[0] : null;
  if (!casella || casella.querySelector(".frecce-testa")) return null;
  t.closest(".table-wrap, .storico-tabella-wrapper")?.classList.add(
    "frecce-riquadro",
  );
  const gruppo = document.createElement("div");
  gruppo.className = "frecce-testa";
  const titoli = {
    sx: "Colonna a sinistra",
    su: "Riga sopra",
    giu: "Riga sotto",
    dx: "Colonna a destra",
  };
  const bottoni = ["sx", "su", "giu", "dx"].map((d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.d = d;
    b.title = titoli[d];
    b.setAttribute("aria-label", b.title);
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      azioneDi(d, t)?.();
      programma();
    });
    gruppo.appendChild(b);
    return b;
  });
  casella.appendChild(gruppo);
  if (!t.tHead) riga.classList.add("frecce-riga-testa");
  return { t, bottoni };
};

const crea = () => {
  const stile = document.createElement("style");
  stile.textContent = STILE;
  document.head.appendChild(stile);

  let installate = [];
  let atteso = false;
  const aggiorna = () => {
    atteso = false;
    for (const t of tabelle()) {
      if (!righe(t).length) continue; // ancora vuota
      const nuova = installa(t, programma);
      if (nuova) installate.push(nuova);
    }
    installate = installate.filter(({ bottoni }) => bottoni[0].isConnected);
    for (const { t, bottoni } of installate)
      bottoni.forEach((b) => (b.disabled = !azioneDi(b.dataset.d, t)));
  };
  const programma = () => {
    if (atteso) return;
    atteso = true;
    requestAnimationFrame(aggiorna);
  };

  document.addEventListener("keydown", (e) => {
    tastiera(e);
    programma();
  });
  document.addEventListener("click", (e) => {
    const riga = e.target.closest?.("main tbody tr");
    if (riga && !e.target.closest("a, button, input")) {
      evidenzia(riga, e.target.closest("td, th")?.cellIndex ?? colonna);
      programma();
    }
  });
  // le tabelle si riempiono dopo il caricamento dei JSON
  new MutationObserver(programma).observe(document.body, {
    childList: true,
    subtree: true,
  });
  programma();
};

if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", crea);
else crea();
