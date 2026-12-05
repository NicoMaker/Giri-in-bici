// tastiera.js — continua frecce-tabelle.js.

import { mFrecceTabelle } from "./stato.js";

// azione che sposta la colonna di un passo (-1 sinistra, +1 destra), o null.
// Senza una cella scelta il primo clic parte dalla prima riga in vista.
const dilato = (verso, tabella) => {
  if (!mFrecceTabelle.sceltaValida(tabella)) {
    const riga = mFrecceTabelle.prima(1, tabella);
    return riga
      ? () => {
          mFrecceTabelle.evidenzia(riga, 0);
          mFrecceTabelle.mostra(riga);
        }
      : null;
  }
  const n = mFrecceTabelle.colonna + verso;
  if (n < 0 || n >= mFrecceTabelle.scelta.cells.length) return null;
  const riga = mFrecceTabelle.scelta;
  return () => {
    mFrecceTabelle.evidenzia(riga, n);
    mFrecceTabelle.mostra(riga);
  };
};

mFrecceTabelle.azioneDi = (d, tabella) =>
  d === "sx"
    ? dilato(-1, tabella)
    : d === "dx"
      ? dilato(1, tabella)
      : mFrecceTabelle.dentro(d === "giu" ? 1 : -1, tabella);

// frecce della tastiera: non toccano campi, menu e finestre aperte
mFrecceTabelle.tastiera = (e) => {
  if (e.key === "Escape") return mFrecceTabelle.evidenzia(null);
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
  if (lati && !mFrecceTabelle.sceltaValida()) return; // senza cella scelta ← → restano alla pagina
  const azione = lati
    ? dilato(e.key === "ArrowRight" ? 1 : -1)
    : mFrecceTabelle.dentro(e.key === "ArrowDown" ? 1 : -1);
  if (!azione) return; // fine delle tabelle: la pagina scorre come sempre
  e.preventDefault();
  azione();
};

// mette le quattro frecce nella prima casella dell'intestazione; la tabella scorre
// nel suo riquadro, così l'intestazione (e le frecce) restano sempre in vista
mFrecceTabelle.installa = (t, programma) => {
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
      mFrecceTabelle.azioneDi(d, t)?.();
      programma();
    });
    gruppo.appendChild(b);
    return b;
  });
  casella.appendChild(gruppo);
  if (!t.tHead) riga.classList.add("frecce-riga-testa");
  return { t, bottoni };
};
