// selezione.js — continua frecce-tabelle.js.

import { mFrecceTabelle } from "./stato.js";

// porta la riga in vista: prima dentro il riquadro, poi nella pagina
mFrecceTabelle.mostra = (riga) => {
  const t = riga.closest("table");
  const box = mFrecceTabelle.riquadro(t);
  if (box) {
    const [su, giu] = mFrecceTabelle.spazioRiquadro(t, box);
    const r = riga.getBoundingClientRect();
    if (r.top < su) box.scrollTop -= su - r.top;
    else if (r.bottom > giu) box.scrollTop += r.bottom - giu;
  }
  const alto = mFrecceTabelle.sottoBarra() + (box ? 0 : 40);
  const basso = window.innerHeight - mFrecceTabelle.SPAZIO_SOTTO;
  const r = riga.getBoundingClientRect();
  if (r.top < alto) window.scrollBy({ top: r.top - alto, behavior: "instant" });
  else if (r.bottom > basso)
    window.scrollBy({ top: r.bottom - basso, behavior: "instant" });
  if (mFrecceTabelle.cellaScelta)
    mFrecceTabelle.mostraX(mFrecceTabelle.cellaScelta);
};

// la tabella più visibile sullo schermo (null se nessuna è in vista)
const attuale = () => {
  const alto = mFrecceTabelle.sottoBarra();
  let meglio = null;
  let max = 0;
  for (const t of mFrecceTabelle.tabelle()) {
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
mFrecceTabelle.prima = (verso, tabella) => {
  const t = tabella || attuale();
  if (!t) return null;
  const box = mFrecceTabelle.riquadro(t);
  const [su, giu] = box
    ? mFrecceTabelle.spazioRiquadro(t, box)
    : [0, window.innerHeight];
  const alto = Math.max(su, mFrecceTabelle.sottoBarra());
  const basso = Math.min(giu, window.innerHeight - mFrecceTabelle.SPAZIO_SOTTO);
  const inVista = mFrecceTabelle.righe(t).filter((r) => {
    const q = r.getBoundingClientRect();
    return q.top >= alto - 2 && q.bottom <= basso + 2;
  });
  const lista = inVista.length ? inVista : mFrecceTabelle.righe(t);
  return lista[verso > 0 ? 0 : lista.length - 1] || null;
};

// restituisce l'azione che sposta la riga di un passo, oppure null se non si può.
// `tabella` è quella dei pulsanti premuti; senza, vale la tastiera.
mFrecceTabelle.dentro = (verso, tabella) => {
  let meta = null;
  const valida =
    mFrecceTabelle.scelta?.isConnected &&
    mFrecceTabelle.scelta.getClientRects().length &&
    (tabella
      ? mFrecceTabelle.scelta.closest("table") === tabella
      : mFrecceTabelle.sullaPagina(mFrecceTabelle.scelta));
  if (valida) {
    const t = mFrecceTabelle.scelta.closest("table");
    const lista = mFrecceTabelle.righe(t);
    meta = lista[lista.indexOf(mFrecceTabelle.scelta) + verso];
    if (!meta) {
      const altre = mFrecceTabelle.tabelle();
      const vicina = altre[altre.indexOf(t) + verso];
      if (vicina) {
        const l = mFrecceTabelle.righe(vicina);
        meta = l[verso > 0 ? 0 : l.length - 1];
      }
    }
  } else meta = mFrecceTabelle.prima(verso, tabella);
  return meta
    ? () => {
        mFrecceTabelle.evidenzia(meta);
        mFrecceTabelle.mostra(meta);
      }
    : null;
};

// la riga scelta è ancora valida (e, per i pulsanti, è in questa tabella)?
mFrecceTabelle.sceltaValida = (tabella) =>
  mFrecceTabelle.scelta?.isConnected &&
  mFrecceTabelle.scelta.getClientRects().length &&
  (tabella
    ? mFrecceTabelle.scelta.closest("table") === tabella
    : mFrecceTabelle.sullaPagina(mFrecceTabelle.scelta));
