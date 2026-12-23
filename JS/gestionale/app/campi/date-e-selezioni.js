// Data ISO (aaaa-mm-gg) -> "10 Aprile 2025". Se non e' una data valida restituisce il testo com'e'.
const MESI_PER_ESTESO = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];
const dataEstesa = (valore) => {
  const iso = String(valore || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!iso) return String(valore || "");
  return `${iso[3]} ${MESI_PER_ESTESO[parseInt(iso[2], 10) - 1]} ${iso[1]}`;
};
// Scritta sotto un campo data che mostra sempre il nome del mese (es. "10 Aprile 2025").
const etichettaDataEstesa = (input) => {
  const nota = el("small", { class: "aiuto" });
  const aggiorna = () => {
    nota.textContent = input.value ? dataEstesa(input.value) : "";
  };
  input.addEventListener("input", aggiorna);
  input.addEventListener("change", aggiorna);
  aggiorna();
  nota.aggiorna = aggiorna;
  return nota;
};

const stagioneDaMese = (iso) => {
  const m = parseInt(iso.slice(5, 7), 10);
  return m >= 3 && m <= 5
    ? "Primavera"
    : m >= 6 && m <= 8
      ? "Estate"
      : "Autunno_Inverno";
};

// ---------- select ricercabili: ogni <select> della pagina ha la ricerca interna ----------
const normRic = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const chiudiPannelli = () =>
  document.querySelectorAll(".rs-panel,.ms-panel").forEach((p) => {
    p.hidden = true;
  });
document.addEventListener("click", chiudiPannelli);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") chiudiPannelli();
});
