const menuATendina = (opzioni, valore) => {
  const select = el(
    "select",
    {},
    opzioni.map((o) => el("option", { value: o.valore, text: o.testo })),
  );
  if (valore !== undefined) select.value = valore;
  return select;
};
const segmentato = (opzioni, valore, onCambio) => {
  let corrente = valore;
  const box = el("div", { class: "segmenti", role: "radiogroup" });
  const disegna = () =>
    box.replaceChildren(
      ...opzioni.map((o) =>
        el("button", {
          type: "button",
          role: "radio",
          "aria-checked": String(o.valore === corrente),
          class: `segmento${o.valore === corrente ? " attivo" : ""}`,
          text: o.testo,
          onclick: () => {
            corrente = o.valore;
            disegna();
            if (onCambio) onCambio(corrente);
          },
        }),
      ),
    );
  disegna();
  return { el: box, get: () => corrente };
};
const aHex = (c) => {
  // il selettore colore accetta solo #rrggbb: converto #abc e i nomi CSS (gold, teal…)
  const v = String(c || "").trim();
  // con la trasparenza (#rrggbbaa) il selettore mostra la tinta piena
  if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v))
    return v.slice(0, 7).toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v))
    return `#${[...v.slice(1)].map((x) => x + x).join("")}`.toLowerCase();
  const prova = document.createElement("canvas").getContext?.("2d");
  if (prova) {
    prova.fillStyle = "#000";
    prova.fillStyle = v;
    if (/^#[0-9a-f]{6}$/i.test(prova.fillStyle)) return prova.fillStyle;
  }
  return "#2dd4bf";
};
const campoColore = (etichetta, usati) => {
  const testo = casella("text", "", {
    placeholder: "es. #ff0060",
  });
  const scelta = casella("color", "#2dd4bf");
  const campione = el("span", { class: "campione" }, el("i"));
  const nota = el("small", { class: "aiuto" });
  const aggiorna = () => {
    const v = testo.value.trim();
    campione.firstChild.style.background =
      v && CSS.supports("color", v) ? v : "transparent";
    const doppio = v && usati.some((u) => u.toLowerCase() === v.toLowerCase());
    nota.className = doppio ? "aiuto avv" : "aiuto";
    nota.textContent = doppio
      ? "Questo colore è già usato da un altro periodo."
      : "";
  };
  testo.addEventListener("input", aggiorna);
  // uscendo dal campo, un nome (gold) diventa il suo esadecimale
  testo.addEventListener("change", () => {
    const v = testo.value.trim();
    if (v && CSS.supports("color", v)) testo.value = aHex(v);
    aggiorna();
  });
  scelta.addEventListener("input", () => {
    testo.value = scelta.value;
    aggiorna();
  });
  const chips = usati.length
    ? el(
        "div",
        { class: "usati" },
        el("span", { class: "aiuto", text: "Già usati:" }),
        usati.map((u) =>
          el(
            "span",
            { class: "chip", title: u },
            el("i", { style: `background:${u}` }),
          ),
        ),
      )
    : null;
  return {
    el: el(
      "div",
      { class: "campo" },
      el("span", { class: "etichetta", text: etichetta }),
      el("div", { class: "riga-colore" }, campione, testo, scelta),
      nota,
      chips,
    ),
    get: () => testo.value.trim(),
  };
};
