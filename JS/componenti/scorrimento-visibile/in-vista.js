// Quali mesi, righe e colonne si vedono adesso.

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

export { mesiFuori, righeInVista, nomeColonna, coloniInVista };
