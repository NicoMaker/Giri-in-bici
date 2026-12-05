// tavolozza-colori.js — continua controlli-menu.js.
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
