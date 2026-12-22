// scorrimento-visibile.js — Fa capire che in una tabella o in un grafico ci
// sono altri dati da scorrere:
//   • una barra sotto: "Sei alla riga 10 di 20" (o al mese), quanto manca, a che punto sei e le frecce
//   • una sfumatura sul lato dove i dati continuano
// Le frecce stanno tutte nella barra: sopra i dati non c'è nessun pulsante.
// Compare solo quando c'è davvero qualcosa fuori vista.

import { STILE } from "./stile.js";

const TABELLE = "main .table-wrap, main .storico-tabella-wrapper";
const GRAFICI = "main .grafico-tutti-mesi .gs-vista";
const icona = (tracciato) =>
  `<svg class="sv-icona" viewBox="0 0 16 16" aria-hidden="true"><path d="${tracciato}"/></svg>`;
// barra con due triangoli che la indicano: in alto = inizio, in basso = fine
const ICONE = {
  su: icona("M3 1h10v2H3zM8 3l5 6H3zM8 9l5 6H3z"),
  giu: icona("M3 13h10v2H3zM8 13 3 7h10zM8 7 3 1h10z"),
};
// righe: le stesse icone del grafico; se ci sono anche le colonne, quelle
// verticali, per non avere due coppie di tasti uguali
const perRighe = (comeGrafico, verticale) =>
  `<span class="sv-solo">${comeGrafico}</span><span class="sv-insieme">${verticale}</span>`;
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
  su.innerHTML = perRighe("◀", "▲");
  giu.innerHTML = perRighe("▶", "▼");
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
  // salti a inizio e fine, ai lati delle frecce come nel grafico (solo tabelle)
  const salti = {};
  if (!grafico) {
    const salto = (chiave, simbolo, nome, dest) => {
      const b = crea("button", "sv-passo");
      b.type = "button";
      // per le righe c'è anche l'icona verticale disegnata
      if (ICONE[simbolo])
        b.innerHTML = perRighe(
          simbolo === "su" ? "⏮\uFE0E" : "⏭\uFE0E",
          ICONE[simbolo],
        );
      else b.textContent = `${simbolo}\uFE0E`;
      b.title = nome;
      b.setAttribute("aria-label", nome);
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const [x, y] = dest();
        box.scrollTo({
          left: x ?? box.scrollLeft,
          top: y ?? box.scrollTop,
          behavior: motoRidotto.matches ? "auto" : "smooth",
        });
      });
      salti[chiave] = b;
      return b;
    };
    const cima = salto("cima", "su", "Vai alla prima riga", () => [null, 0]);
    const fondo = salto("fondo", "giu", "Vai all'ultima riga", () => [
      null,
      box.scrollHeight,
    ]);
    const inizioX = salto("inizioX", "⏮", "Vai alla prima colonna", () => [
      0,
      null,
    ]);
    const fineX = salto("fineX", "⏭", "Vai all'ultima colonna", () => [
      box.scrollWidth,
      null,
    ]);
    barra.prepend(cima, inizioX);
    barra.append(fineX, fondo);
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
    salti,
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

// nome di una colonna: testa di gruppo + testa della colonna (es. "2023 › Distanza")
const nomeColonna = (tabella, indice) => {
  const parti = [];
  for (const tr of tabella.tHead?.rows || []) {
    let pos = 0;
    for (const c of tr.cells) {
      if (indice >= pos && indice < pos + c.colSpan) {
        const t = c.textContent.replace(/[◀▲▼▶]/g, "").trim();
        if (t && !parti.includes(t)) parti.push(t);
        break;
      }
      pos += c.colSpan;
    }
  }
  return parti.join(" › ");
};

// quali colonne si vedono (indici nella prima riga di dati, dopo la colonna fissa)
const coloniInVista = (box, tabella) => {
  const riga = [...(tabella?.tBodies || [])]
    .flatMap((c) => [...c.rows])
    .find((r) => r.getClientRects().length);
  if (!riga) return null;
  const b = box.getBoundingClientRect();
  const fissa = getComputedStyle(riga.cells[0]).position === "sticky";
  const da = b.left + (fissa ? riga.cells[0].offsetWidth : 0) - 2;
  const a = b.left + box.clientWidth + 2;
  const idx = [...riga.cells].flatMap((c, i) => {
    const q = c.getBoundingClientRect();
    return q.left >= da - 2 && q.right <= a + 2 ? [i] : [];
  });
  return idx.length
    ? { primo: idx[0], ultimo: idx.at(-1), totale: riga.cells.length }
    : null;
};

const aggiornaBarra = (v, stato) => {
  const { box, grafico } = v;
  const { sx, dx, scorreX, scorreY, tabella, prima, dopo } = stato;
  v.barra.hidden = !scorreX && !scorreY;
  if (v.barra.hidden) return;
  // con entrambe le direzioni i tasti sono otto: vanno sotto al testo
  v.barra.classList.toggle("sv-barra--doppia", scorreX && scorreY);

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
  } else {
    let righe = "";
    if (scorreY) {
      const { a, totale } = righeInVista(box, tabella);
      const sotto = totale - (a || totale);
      const nomeRiga = a
        ? [...tabella.tBodies]
            .flatMap((c) => [...c.rows])
            .filter((r) => r.getClientRects().length)
            [a - 1]?.cells[0]?.textContent.trim()
        : "";
      titolo = a
        ? `Sei alla riga ${a} di ${totale}${nomeRiga ? ` · ${nomeRiga}` : ""}`
        : `${totale} righe`;
      righe = sotto
        ? `${sotto === 1 ? "Manca 1 riga" : `Mancano ${sotto} righe`} ↓`
        : "✓ Sei all'ultima riga";
    }
    let colonne = "";
    const c = scorreX && coloniInVista(box, tabella);
    if (c) {
      const nome = nomeColonna(tabella, c.ultimo);
      const num =
        c.primo === c.ultimo
          ? `colonna ${c.primo + 1}`
          : `colonne ${c.primo + 1}–${c.ultimo + 1}`;
      colonne = `${num[0].toUpperCase() + num.slice(1)} di ${c.totale}${nome ? ` · ${nome}` : ""}`;
      colonne += dx ? " →" : " ✓ ultima";
      if (!scorreY) titolo = `Sei alle ${num} di ${c.totale}`;
    }
    resto = [righe, colonne].filter(Boolean).join("\n");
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
  const { salti } = v;
  if (salti.cima)
    for (const [b, serve, attivo] of [
      [salti.cima, scorreY, box.scrollTop > 4],
      [salti.fondo, scorreY, !fineY],
      [salti.inizioX, scorreX, sx],
      [salti.fineX, scorreX, dx],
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
