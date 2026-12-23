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
