"use strict";
const $ = (selettore) => document.querySelector(selettore);
const el = (tag, props = {}, ...figli) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k === "value") n.value = v;
    else if (k === "checked") n.checked = true;
    else n.setAttribute(k, v === true ? "" : v);
  }
  const appendi = (figlio) => {
    if (figlio === null || figlio === undefined || figlio === false) return;
    if (Array.isArray(figlio)) return figlio.forEach(appendi);
    n.append(
      figlio.nodeType ? figlio : document.createTextNode(String(figlio)),
    );
  };
  figli.forEach(appendi);
  return n;
};

const api = async (url, corpo) => {
  try {
    const r = await fetch(
      url,
      corpo === undefined
        ? {}
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(corpo),
          },
    );
    const dati = await r.json().catch(() => ({
      ok: false,
      errore: `Richiesta non riuscita (${r.status}).`,
    }));
    if (!r.ok || !dati.ok)
      return {
        ok: false,
        errore: dati.errore || `Richiesta non riuscita (${r.status}).`,
      };
    return dati;
  } catch {
    return {
      ok: false,
      errore: "Il server deve essere avviato.",
    };
  }
};

const occupato = (testo) => {
  $("#occupato-testo").textContent = testo || "Un attimo…";
  $("#occupato").hidden = !testo;
};

const ordineNaturale = (a, b) =>
  a.name.localeCompare(b.name, "it", {
    numeric: true,
    sensitivity: "base",
  });

const campo = (etichetta, controllo, aiuto) =>
  el(
    "label",
    { class: "campo" },
    el("span", { class: "etichetta", text: etichetta }),
    controllo,
    aiuto ? el("small", { class: "aiuto", text: aiuto }) : null,
  );
const casella = (tipo, valore = "", extra = {}) =>
  el("input", {
    type: tipo,
    value: valore,
    autocomplete: "off",
    lang: tipo === "date" ? "it" : undefined,
    ...extra,
  });
