// scorrimento-visibile.js — Fa capire che in una tabella o in un grafico ci
// sono altri dati da scorrere:
//   • una barra sotto: "Sei alla riga 10 di 20" (o al mese), quanto manca, a che punto sei e le frecce
//   • una sfumatura sul lato dove i dati continuano
// Le frecce stanno tutte nella barra: sopra i dati non c'è nessun pulsante.
// Compare solo quando c'è davvero qualcosa fuori vista.

import { STILE } from "./stile.js";

const TABELLE = "main .table-wrap, main .storico-tabella-wrapper";
const GRAFICI = "main .grafico-tutti-mesi .gs-vista";
const motoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const viste = new Map(); // riquadro che scorre -> pezzi aggiunti

const crea = (tag, classe) => {
  const n = document.createElement(tag);
  n.className = classe;
  return n;
};
// scrive solo se cambia (altrimenti gli osservatori ripartono all'infinito)
const testo = (n, t) => {
  if (n.textContent !== t) n.textContent = t;
};

const PASSO = 96; // un tocco: circa due righe
const DURATA = 550; // millisecondi di un passo
const VELOCITA = 0.14; // tenendo premuto: pixel al millisecondo

const muovi = (box, x, y) =>
  box.scrollBy({ left: x, top: y, behavior: "instant" });

// Un tocco sulla freccia fa un passo breve e morbido; tenendola premuta si
// continua a scorrere piano, finché non la si lascia.
const comanda = (b, box, direzione) => {
  let giro = 0;
  let attesa = 0;
  let tenuto = false;
  const ferma = () => {
    clearTimeout(attesa);
    cancelAnimationFrame(giro);
  };
  const anima = (spostamento) => {
    let prima = performance.now();
    const avanti = (ora) => {
      const quanto = spostamento(Math.max(0, ora - prima));
      prima = ora;
      if (quanto === null) return;
      const [x, y] = direzione();
      muovi(box, x * quanto, y * quanto);
      giro = requestAnimationFrame(avanti);
    };
    giro = requestAnimationFrame(avanti);
  };
  b.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    ferma();
    tenuto = false;
    attesa = setTimeout(() => {
      tenuto = true;
      anima((dt) => VELOCITA * dt);
    }, 350);
  });
  for (const fine of ["pointerup", "pointerleave", "pointercancel"])
    b.addEventListener(fine, ferma);
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    ferma();
    if (tenuto) return void (tenuto = false);
    if (motoRidotto.matches) {
      const [x, y] = direzione();
      return muovi(box, x * PASSO, y * PASSO);
    }
    let passato = 0;
    let fatto = 0;
    anima((dt) => {
      if (fatto >= PASSO) return null;
      passato += dt;
      const t = Math.min(1, passato / DURATA);
      const meta = PASSO * (t * t * (3 - 2 * t));
      const quanto = meta - fatto;
      fatto = meta;
      return quanto;
    });
  });
};

const installa = (box, grafico) => {
  // il grafico ha già il suo contenitore (.gs-corpo); la tabella lo riceve qui
  let area = box.parentElement;
  if (!grafico) {
    area = crea("div", "sv-area");
    box.before(area);
    area.append(box);
  }
  area.classList.add("sv-area");
  const ombra = (lato) => {
    const n = crea("span", `sv-ombra sv-ombra--${lato}`);
    area.append(n);
    return n;
  };
  const barra = crea("div", "sv-barra");
  const centro = crea("div", "sv-centro");
  const titolo = crea("strong", "sv-titolo");
  const resto = crea("span", "sv-resto");
  const binario = crea("span", "sv-binario");
  const cursore = crea("span", "sv-cursore");
  binario.append(cursore);
  centro.append(titolo, resto, binario);
  const passo = (simbolo, nome, x, y) => {
    const b = crea("button", "sv-passo");
    b.type = "button";
    b.textContent = simbolo;
    b.setAttribute("aria-label", nome);
    comanda(b, box, () => [x, y]);
    return b;
  };
  const sinistra = passo("◀", "Mostra i dati a sinistra", -1, 0);
  const su = passo("▲", "Mostra le righe sopra", 0, -1);
  const giu = passo("▼", "Mostra le righe sotto", 0, 1);
  const destra = passo("▶", "Mostra i dati a destra", 1, 0);
  barra.append(sinistra, su, centro, giu, destra);
  if (grafico) {
    // "inizio" e "fine" del grafico passano dalla barra in alto a questa
    const [inizio, fine] = ["Vai all'inizio", "Vai alla fine"].map((nome) =>
      area.parentElement.querySelector(`.gs-freccia[aria-label="${nome}"]`),
    );
    if (inizio && fine) {
      inizio.className = fine.className = "sv-passo";
      barra.prepend(inizio);
      barra.append(fine);
    }
  }
  if (grafico) area.closest(".grafico-tutti-mesi").append(barra);
  else box.after(barra);

  const v = {
    box,
    area,
    barra,
    titolo,
    resto,
    cursore,
    frecce: { sinistra, su, giu, destra },
    ombre: { sx: ombra("sx"), dx: ombra("dx"), giu: ombra("giu") },
    grafico,
  };
  viste.set(box, v);
  box.addEventListener("scroll", programma, { passive: true });
  misura.observe(box);
  misura.observe(area);
  if (box.firstElementChild) misura.observe(box.firstElementChild);
};

// quanti mesi del grafico restano fuori a destra e a sinistra
const mesiFuori = (box) => {
  const tela = box.querySelector("canvas");
  const chart = tela && window.Chart?.getChart(tela);
  const x = chart?.scales.x;
  if (!x) return [0, 0];
  const punti = (chart.data.labels || []).map((_, i) => x.getPixelForValue(i));
  const da = box.scrollLeft + chart.chartArea.left - 2;
  const a = box.scrollLeft + box.clientWidth + 2;
  return [
    punti.filter((p) => p < da).length,
    punti.filter((p) => p > a).length,
  ];
};

const aggiornaVista = (v) => {
  const { box, area, grafico } = v;
  const sx = box.scrollLeft > 4;
  const dx = box.scrollWidth - box.clientWidth - box.scrollLeft > 4;
  const giu =
    !grafico && box.scrollHeight - box.clientHeight - box.scrollTop > 4;
  const scorreX = box.scrollWidth - box.clientWidth > 4;
  const scorreY = !grafico && box.scrollHeight - box.clientHeight > 4;

  const tabella = grafico ? null : box.querySelector("table");
  const [prima, dopo] = grafico ? mesiFuori(box) : [0, 0];

  // la prima colonna fissa non va coperta: sfumatura e freccia partono dopo
  const fissa = grafico
    ? box.parentElement.querySelector(".gs-asse")
    : tabella?.querySelector("tbody td:first-child");
  const margine =
    fissa && (grafico || getComputedStyle(fissa).position === "sticky")
      ? fissa.offsetWidth
      : 0;
  area.style.setProperty("--sv-sx", `${margine}px`);
  // posizione del riquadro dentro l'area (che può contenere anche i filtri)
  const sotto = area.offsetHeight - box.offsetTop - box.offsetHeight;
  area.style.setProperty("--sv-su", `${box.offsetTop}px`);
  area.style.setProperty("--sv-sotto", `${sotto}px`);
  area.style.setProperty(
    "--sv-giu",
    `${sotto + (tabella?.tFoot?.offsetHeight || 0)}px`,
  );

  v.ombre.sx.hidden = !sx;
  v.ombre.dx.hidden = !dx;
  v.ombre.giu.hidden = !giu;
  aggiornaBarra(v, { sx, dx, scorreX, scorreY, tabella, prima, dopo });
};

// quali righe si vedono tra l'intestazione e i totali
const righeInVista = (box, tabella) => {
  const righe = [...(tabella?.tBodies || [])]
    .flatMap((c) => [...c.rows])
    .filter((r) => r.getClientRects().length);
  const r = box.getBoundingClientRect();
  const su = r.top + (tabella?.tHead?.offsetHeight || 0);
  const giu = r.top + box.clientHeight - (tabella?.tFoot?.offsetHeight || 0);
  const viste = righe.flatMap((riga, i) => {
    const q = riga.getBoundingClientRect();
    const meta = (q.top + q.bottom) / 2;
    return meta > su && meta < giu ? [i + 1] : [];
  });
  return { a: viste.at(-1), totale: righe.length };
};

const aggiornaBarra = (v, stato) => {
  const { box, grafico } = v;
  const { sx, dx, scorreX, scorreY, tabella, prima, dopo } = stato;
  v.barra.hidden = !scorreX && !scorreY;
  if (v.barra.hidden) return;

  const lato = dx ? "Altri dati a destra →" : "Altri dati a sinistra ←";
  let titolo = scorreX ? "Scorri di lato" : "";
  let resto = scorreX ? lato : "";
  if (grafico) {
    const tela = box.querySelector("canvas");
    const n = window.Chart?.getChart(tela)?.data.labels?.length || 0;
    const quale = n - dopo;
    titolo = `Sei al mese ${quale} di ${n}`;
    const periodo = v.area
      .closest(".grafico-tutti-mesi")
      .querySelector(".gs-intervallo")?.textContent;
    const manca = dopo
      ? `${dopo === 1 ? "Manca 1 mese" : `Mancano ${dopo} mesi`} →`
      : "✓ Sei alla fine";
    resto = periodo ? `${periodo}\n${manca}` : manca;
  } else if (scorreY) {
    const { a, totale } = righeInVista(box, tabella);
    const sotto = totale - (a || totale);
    titolo = a ? `Sei alla riga ${a} di ${totale}` : `${totale} righe`;
    resto = sotto
      ? `${sotto === 1 ? "Manca 1 riga" : `Mancano ${sotto} righe`} ↓`
      : "✓ Sei alla fine";
    if (dx || sx) resto += `\n${dx ? "Altre colonne →" : "← Altre colonne"}`;
  }
  testo(v.titolo, titolo);
  testo(v.resto, resto);

  // il cursore mostra quanta parte si vede e dove ci si trova
  const [pos, vede, tutto] = scorreY
    ? [box.scrollTop, box.clientHeight, box.scrollHeight]
    : [box.scrollLeft, box.clientWidth, box.scrollWidth];
  v.cursore.style.left = `${(pos / tutto) * 100}%`;
  v.cursore.style.width = `${(vede / tutto) * 100}%`;

  // si vedono solo le frecce che servono; quelle a fine corsa si spengono
  const fineY = box.scrollHeight - box.clientHeight - box.scrollTop <= 4;
  const { frecce } = v;
  for (const [b, serve, attivo] of [
    [frecce.sinistra, scorreX, sx],
    [frecce.destra, scorreX, dx],
    [frecce.su, scorreY, box.scrollTop > 4],
    [frecce.giu, scorreY, !fineY],
  ]) {
    b.hidden = !serve;
    b.disabled = !attivo;
  }
};

let atteso = false;
const programma = () => {
  if (atteso) return;
  atteso = true;
  requestAnimationFrame(() => {
    atteso = false;
    for (const [box, v] of viste) {
      if (!box.isConnected) viste.delete(box);
      else aggiornaVista(v);
    }
  });
};
const misura = new ResizeObserver(programma);

const cerca = () => {
  for (const [selettore, grafico] of [
    [TABELLE, false],
    [GRAFICI, true],
  ])
    for (const box of document.querySelectorAll(selettore))
      if (!viste.has(box) && box.firstElementChild) installa(box, grafico);
  programma();
};

const avvia = () => {
  const stile = document.createElement("style");
  stile.textContent = STILE;
  document.head.appendChild(stile);
  // tabelle e grafici arrivano dopo il caricamento dei JSON
  new MutationObserver(cerca).observe(document.body, {
    childList: true,
    subtree: true,
  });
  cerca();
};

if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", avvia);
else avvia();
