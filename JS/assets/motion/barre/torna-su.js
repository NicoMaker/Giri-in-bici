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

    // Il pulsante sta fisso in basso a destra. Si alza SOLO se, in quel
    // punto, si sovrapporrebbe a un link del piede pagina (es. GitHub),
    // e solo quanto basta per stare sopra quel link. Se i link sono
    // altrove (es. a sinistra su telefono) resta dov'è e non copre
    // nient'altro.
    const DISTANZA_BORDO = 16; // 1rem, come nel CSS
    const SPAZIO_DAL_LINK = 8;
    const alzaSopraPiede = () => {
      const lato = bottone.offsetWidth || 46;
      const altezza = bottone.offsetHeight || 46;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      // Posizione del pulsante senza alcun sollevamento.
      const sx = vw - DISTANZA_BORDO - lato;
      const dx = vw - DISTANZA_BORDO;
      const alto = vh - DISTANZA_BORDO - altezza;
      const basso = vh - DISTANZA_BORDO;
      let alzata = 0;
      document.querySelectorAll("footer a").forEach((a) => {
        const r = a.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dentroOrizz = r.right > sx - SPAZIO_DAL_LINK && r.left < dx;
        const dentroVert = r.bottom > alto - SPAZIO_DAL_LINK && r.top < basso;
        if (dentroOrizz && dentroVert) {
          alzata = Math.max(alzata, basso - r.top + SPAZIO_DAL_LINK);
        }
      });
      bottone.style.setProperty("--to-top-lift", `${alzata}px`);
    };

    // sopra una tabella o un grafico che scorre si nasconde: non copre i dati
    const nascondiSuiDati = () => {
      const b = bottone.getBoundingClientRect();
      const copre = [...document.querySelectorAll(".sv-area")].some((area) => {
        const r = area.getBoundingClientRect();
        return (
          r.width &&
          r.right > b.left &&
          r.left < b.right &&
          r.bottom > b.top &&
          r.top < b.bottom
        );
      });
      bottone.style.visibility = copre ? "hidden" : "";
    };

    const aggiorna = () => {
      bottone.classList.toggle("is-visible", window.scrollY > 600);
      alzaSopraPiede();
      nascondiSuiDati();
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
