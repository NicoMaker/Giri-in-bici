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
// Colore scritto a mano (#esadecimale, rgb(), hsl(), "255,0,96", nome CSS) -> "#rrggbb"
// oppure "#rrggbbaa" se c'è trasparenza. Se non è un colore valido torna null.
const coloreCompleto = (testo) => {
  let v = String(testo || "")
    .trim()
    .toLowerCase();
  if (!v) return null;
  if (/^[0-9a-f]{3,4}$|^[0-9a-f]{6}$|^[0-9a-f]{8}$/.test(v)) v = `#${v}`;
  if (/^\d+(\.\d+)?\s*,\s*\d+(\.\d+)?\s*,\s*\d+(\.\d+)?$/.test(v))
    v = `rgb(${v})`;
  const hex = v.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    const h =
      hex[1].length <= 4 ? [...hex[1]].map((x) => x + x).join("") : hex[1];
    return `#${h}`;
  }
  if (!CSS.supports("color", v)) return null;
  const ctx = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  const due = (n) => n.toString(16).padStart(2, "0");
  return `#${due(r)}${due(g)}${due(b)}${a < 255 ? due(a) : ""}`;
};

// Affianca al selettore grafico (input type="color") un campo dove SCRIVERE il colore:
// in HEX. I due restano sincronizzati e input.value
// restituisce il colore completo (anche con trasparenza). Torna il contenitore da inserire.
const conTesto = (input) => {
  const nativo = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  );
  const leggiPicker = () => nativo.get.call(input);
  let pieno = null; // colore con trasparenza, che il selettore non può mostrare
  let interno = false; // true mentre sono io a scatenare gli eventi
  const testo = el("input", {
    type: "text",
    class: "colore-testo__campo",
    placeholder: "#ff0060",
    spellcheck: "false",
    autocomplete: "off",
    "aria-label":
      input.getAttribute("aria-label") || "Colore (scrivilo a mano)",
  });
  const applica = (colore) => {
    pieno = colore.length > 7 ? colore : null;
    nativo.set.call(input, colore.slice(0, 7));
  };
  Object.defineProperty(input, "value", {
    configurable: true,
    get: () => pieno || leggiPicker(),
    set: (v) => {
      const c = coloreCompleto(v);
      if (c) applica(c);
      else {
        pieno = null;
        nativo.set.call(input, aHex(v));
      }
      testo.value = c || leggiPicker();
      testo.classList.remove("non-valido");
    },
  });
  const scatena = () => {
    interno = true;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    interno = false;
  };
  // dal selettore grafico -> campo di testo
  input.addEventListener("input", () => {
    if (interno) return;
    pieno = null;
    testo.value = leggiPicker();
    testo.classList.remove("non-valido");
  });
  // dal campo di testo -> selettore (anteprima mentre scrivi)
  testo.addEventListener("input", () => {
    const c = coloreCompleto(testo.value);
    testo.classList.toggle("non-valido", !!testo.value.trim() && !c);
    if (c) applica(c);
  });
  // a fine scrittura: colore valido = lo normalizzo e lo salvo; non valido = torno all'ultimo buono
  testo.addEventListener("change", () => {
    const c = coloreCompleto(testo.value);
    if (!c) {
      testo.value = pieno || leggiPicker();
      testo.classList.remove("non-valido");
      return;
    }
    applica(c);
    testo.value = c;
    testo.classList.remove("non-valido");
    scatena();
  });
  testo.value = leggiPicker();
  const riga = el("span", { class: "colore-testo" });
  if (input.parentNode) input.replaceWith(riga);
  riga.append(input, testo);
  return riga;
};
// Elenco dei colori già scelti, raggruppati: [{ titolo, voci: [{ nome, colore }] }]
const tavolozzaUsati = (gruppi) => {
  const chip = [];
  const nodo = el(
    "div",
    { class: "colori-usati" },
    gruppi
      .filter((g) => g.voci.length)
      .map((g) =>
        el(
          "div",
          { class: "colori-usati__gruppo" },
          el("strong", { text: g.titolo }),
          el(
            "ul",
            {},
            g.voci.map((v) => {
              const li = el(
                "li",
                { title: `${v.nome}: ${v.colore}` },
                el("i", {
                  style: `background:${v.colore}`,
                  "aria-hidden": "true",
                }),
                el("span", { text: v.nome }),
                el("code", { text: v.colore }),
              );
              chip.push([li, coloreCompleto(v.colore)]);
              return li;
            }),
          ),
        ),
      ),
  );
  return {
    nodo,
    // evidenzia chi ha già il colore che stai scrivendo
    evidenzia: (c) =>
      chip.forEach(([li, suo]) =>
        li.classList.toggle("uguale", !!c && suo === c),
      ),
  };
};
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
