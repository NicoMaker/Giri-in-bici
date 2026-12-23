// visore-immagini.js — foto in grande, con le azioni della sua scheda.
// Si scorre solo nella stessa categoria: frecce, tastiera o dito.
(() => {
  const SCHEDA =
    "figure, article, .im-carta, .carta-bandiera, .mini, #im-tutte-lista > div";
  const crea = (tag, classe, testo) => {
    const n = document.createElement(tag);
    n.className = classe;
    if (testo) n.textContent = testo;
    if (tag === "button") n.type = "button";
    return n;
  };
  const d = crea("dialog", "visore");
  const chiudi = crea("button", "visore-chiudi", "✕");
  const conta = crea("span", "visore-conta");
  const prec = crea("button", "visore-freccia visore-prec", "‹");
  const succ = crea("button", "visore-freccia visore-succ", "›");
  const img = crea("img", "visore-img");
  const nome = crea("p", "visore-nome");
  const azioni = crea("div", "visore-azioni");
  chiudi.setAttribute("aria-label", "Chiudi");
  prec.setAttribute("aria-label", "Immagine precedente");
  succ.setAttribute("aria-label", "Immagine successiva");
  d.append(conta, chiudi, prec, img, succ, nome, azioni);
  document.body.append(d);

  let gruppo = [];
  let indice = 0;
  const mostra = (i) => {
    indice = (i + gruppo.length) % gruppo.length;
    const { foto, scheda } = gruppo[indice];
    img.src = foto.currentSrc || foto.src;
    img.alt = foto.alt;
    nome.textContent =
      scheda.querySelector("strong, figcaption, a > span")?.textContent ||
      foto.alt;
    conta.textContent = `${indice + 1} / ${gruppo.length}`;
    prec.hidden = succ.hidden = gruppo.length < 2;
    // gli stessi pulsanti della scheda: chiudo il visore e premo l'originale
    azioni.replaceChildren(
      ...[...scheda.querySelectorAll("button, label.btn")].map((originale) => {
        const b = crea(
          "button",
          originale.classList.contains("danger") ||
            originale.classList.contains("ba-mini-btn--elimina")
            ? "btn danger"
            : "btn",
          originale.textContent.trim() ||
            originale.title ||
            originale.getAttribute("aria-label"),
        );
        b.disabled = originale.disabled;
        b.title = originale.title;
        b.onclick = () => {
          d.close();
          originale.click();
        };
        return b;
      }),
    );
  };

  document.addEventListener("click", (e) => {
    const foto = e.target.closest("img");
    // nelle finestre di scelta il click continua a selezionare
    if (!foto || d.contains(foto) || foto.closest("button, label")) return;
    const scheda = foto.closest(SCHEDA);
    if (!scheda) return;
    e.preventDefault();
    gruppo = [...scheda.parentElement.children]
      .map((s) => ({ scheda: s, foto: s.querySelector("img") }))
      .filter((v) => v.foto && !v.scheda.hidden);
    mostra(gruppo.findIndex((v) => v.scheda === scheda));
    d.showModal();
  });

  chiudi.onclick = () => d.close();
  prec.onclick = () => mostra(indice - 1);
  succ.onclick = () => mostra(indice + 1);
  d.addEventListener("click", (e) => e.target === d && d.close());
  d.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    mostra(indice + (e.key === "ArrowLeft" ? -1 : 1));
  });
  let x = null;
  let y = null;
  d.addEventListener(
    "touchstart",
    (e) => ({ clientX: x, clientY: y } = e.changedTouches[0]),
    { passive: true },
  );
  d.addEventListener(
    "touchend",
    (e) => {
      if (x === null || gruppo.length < 2) return;
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      x = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      mostra(indice + (dx > 0 ? -1 : 1));
    },
    { passive: true },
  );
})();
