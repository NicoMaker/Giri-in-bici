// campo-colore.js — continua controlli-menu.js.
const campoColore = (etichetta, usati, gruppi = []) => {
  const tavolozza = tavolozzaUsati(gruppi);
  const testo = casella("text", "", {
    placeholder: "#ff0060",
    class: "colore-testo__campo",
    spellcheck: "false",
    autocomplete: "off",
    "aria-label": `${etichetta}: codice HEX`,
  });
  const scelta = casella("color", "#2dd4bf", {
    "aria-label": `${etichetta}: selettore`,
  });
  const nota = el("small", { class: "aiuto" });
  const aggiorna = () => {
    const c = coloreCompleto(testo.value);
    testo.classList.toggle("non-valido", !!testo.value.trim() && !c);
    if (c) scelta.value = c.slice(0, 7);
    tavolozza.evidenzia(c);
    const doppio = c && usati.some((u) => coloreCompleto(u) === c);
    nota.className = doppio ? "aiuto avv" : "aiuto";
    nota.textContent = doppio
      ? "Questo colore è già usato da un altro periodo."
      : "";
  };
  testo.addEventListener("input", aggiorna);
  // uscendo dal campo il colore diventa un HEX pulito (ff0060 -> #ff0060)
  testo.addEventListener("change", () => {
    const c = coloreCompleto(testo.value);
    if (c) testo.value = c;
    aggiorna();
  });
  scelta.addEventListener("input", () => {
    testo.value = scelta.value;
    aggiorna();
  });
  return {
    el: el(
      "div",
      { class: "campo" },
      el("span", { class: "etichetta", text: etichetta }),
      el("div", { class: "riga-colore colore-testo" }, scelta, testo),
      nota,
      tavolozza.nodo,
    ),
    get: () => coloreCompleto(testo.value) || testo.value.trim(),
  };
};
