// ---------- colori e periodi ----------
let colori = { anni: [], mesi: [] };
const aggiornaPeriodoColore = () => {
  const s = stagioni.filter((x) => x.chiave === $("#col-stagione").value);
  opzioni(
    $("#col-periodo"),
    s.map((x) => [x.periodo, x.periodo]),
  );
  if (s[0]) $("#colore").value = s[0].colore;
};
const cartaColore = (titolo, valore, url, campo) =>
  el(
    "label",
    { class: "colore-stat-card" },
    el("span", { text: titolo }),
    el("input", {
      type: "color",
      value: valore,
      onchange: (e) =>
        chiama(url, { [campo]: titolo, colore: e.target.value }, dopoModifica),
    }),
  );
const COLORI_STAGIONE_PREDEFINITI = {
  Primavera: "#0ca678",
  Estate: "#f76707",
  Autunno_Inverno: "#1971c2",
};
const aHex = (c) => {
  // il selettore colore accetta solo #rrggbb: converto #abc e i nomi CSS (gold, teal…)
  const v = String(c || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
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
const disegnaStagioni = () => {
  const box = $("#stagioni-box");
  if (box.contains(document.activeElement)) return; // non cancello quello che stai scrivendo
  const chiavi = [...new Set(stagioni.map((s) => s.chiave))];
  box.replaceChildren(
    ...chiavi.map((k) => {
      const s = stagioni.find((x) => x.chiave === k);
      const nome = el("input", {
        type: "text",
        value: s.etichetta,
        maxlength: "40",
        "aria-label": `Nome della stagione ${s.nomeOriginale}`,
      });
      const colore = el("input", {
        type: "color",
        value: aHex(
          s.coloreStagione || COLORI_STAGIONE_PREDEFINITI[k] || "#2dd4bf",
        ),
        "aria-label": `Colore della stagione ${s.etichetta}`,
      });
      return el(
        "div",
        { class: "stagione-card", style: `--stagione-colore:${colore.value}` },
        el(
          "div",
          { class: "stagione-card__testa" },
          ico("leaf"),
          el("strong", { text: s.nomeOriginale }),
          el("span", {
            class: "ride-tag",
            text: `${stagioni.filter((x) => x.chiave === k).length} periodi`,
          }),
        ),
        el(
          "label",
          { class: "campo" },
          el("span", { class: "etichetta", text: "Nome mostrato" }),
          nome,
        ),
        el(
          "label",
          { class: "campo" },
          el("span", { class: "etichetta", text: "Colore della stagione" }),
          el(
            "span",
            { class: "riga-colore" },
            colore,
            el("code", { text: colore.value }),
          ),
        ),
        el(
          "button",
          {
            class: "btn primario",
            type: "button",
            onclick: () =>
              chiama(
                "/api/gestione/stagioni/salva",
                { stagione: k, nome: nome.value, colore: colore.value },
                dopoModifica,
              ),
          },
          ...conIcona("save", "Salva stagione"),
        ),
      );
    }),
  );
  box.querySelectorAll('input[type="color"]').forEach((c) =>
    c.addEventListener("input", () => {
      c.closest(".stagione-card").style.setProperty(
        "--stagione-colore",
        c.value,
      );
      c.nextElementSibling.textContent = c.value;
    }),
  );
};
