// ============================================================
// torna-su.js — Pulsante "torna su"
// Compare dopo 600px di scorrimento e riporta in cima alla pagina.
// Stili corrispondenti: assets/css/componenti/interazioni/torna-su.css
// Nessuna dipendenza.
// ============================================================

(() => {
  "use strict";
  const motoRidotto = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const tornaSu = () => {
    const bottone = document.createElement("button");
    bottone.type = "button";
    bottone.className = "to-top";
    bottone.setAttribute("aria-label", "Torna all'inizio della pagina");
    bottone.innerHTML = '<span aria-hidden="true">&uarr;</span>';
    document.body.appendChild(bottone);

    bottone.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: motoRidotto ? "auto" : "smooth",
      });
    });

    let inCorso = false;

    // Quando il piede pagina entra nello schermo il pulsante si alza
    // sopra di esso, così non copre mai i link (Home ... GitHub).
    // Si misura il <footer> vero: <gib-piede> è "display: contents" e
    // non ha una posizione propria.
    const alzaSopraPiede = () => {
      const piede = document.querySelector("footer.site-foot, footer");
      let alzata = 0;
      if (piede) {
        const sopra = piede.getBoundingClientRect().top;
        if (sopra < window.innerHeight) {
          alzata = Math.max(0, window.innerHeight - sopra);
        }
      }
      bottone.style.setProperty("--to-top-lift", `${alzata}px`);
    };

    const aggiorna = () => {
      bottone.classList.toggle("is-visible", window.scrollY > 600);
      alzaSopraPiede();
      inCorso = false;
    };

    window.addEventListener("resize", aggiorna, { passive: true });
    aggiorna();

    window.addEventListener(
      "scroll",
      () => {
        if (inCorso) return;
        inCorso = true;
        window.requestAnimationFrame(aggiorna);
      },
      { passive: true },
    );
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tornaSu);
  } else {
    tornaSu();
  }
})();
