// Le frasi scritte nella barra.
import { righeInVista, nomeColonna, coloniInVista } from "./in-vista.js";

const testiBarra = (v, stato) => {
  const { box, grafico } = v;
  const { dx, scorreX, scorreY, tabella, dopo } = stato;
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
  return [titolo, resto];
};

export { testiBarra };
