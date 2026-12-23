const potenziaSelect = (radice = document) =>
  radice.querySelectorAll("select").forEach(rendiRicercabile);
potenziaSelect();
new MutationObserver((muts) => {
  for (const m of muts)
    for (const n of m.addedNodes)
      if (n.nodeType === 1) {
        if (n.tagName === "SELECT") rendiRicercabile(n);
        else potenziaSelect(n);
      }
}).observe(document.body, { childList: true, subtree: true });

// ---------- componenti condivisi con gestione.js: bandiere e link con titolo ----------
let paesi = [];
// Se il file della bandiera manca, al suo posto compare il codice (es. AT)
const immagineBandiera = (codice, attributi) => {
  const img = el("img", attributi);
  img.addEventListener("error", () =>
    img.replaceWith(
      el("span", {
        class: "bandiera-sigla",
        title: "Immagine della bandiera mancante",
        text: codice,
      }),
    ),
  );
  return img;
};
const luogoNodi = (testo) =>
  String(testo)
    .split(/(\{[A-Z][A-Z0-9_]{1,63}\})/)
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^\{([A-Z][A-Z0-9_]{1,63})\}$/);
      if (!m) return document.createTextNode(p);
      const paese = paesi.find((x) => x.codice === m[1]);
      if (!paese) return document.createTextNode(p);
      return immagineBandiera(paese.codice, {
        class: "bandiera-img",
        src: paese.src,
        alt: paese.nome,
        title: paese.nome,
      });
    });
const senzaBandiere = (t) =>
  String(t)
    .replace(/\s*\{[A-Z][A-Z0-9_]{1,63}\}/g, "")
    .trim();
