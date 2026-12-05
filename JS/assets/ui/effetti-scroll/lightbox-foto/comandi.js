// comandi.js — continua lightbox-foto.js.

(() => {
  "use strict";

  // abilitaLightbox: passo 2 di 2
  mLightboxFoto.abilitaLightboxParte2 = (ctx) => {
    // Un solo ascoltatore sul documento: funziona anche per le foto
    // che compaiono dopo, come le schede bici caricate dal JSON.
    document.addEventListener("click", (e) => {
      if (ctx.overlay.contains(e.target)) return;
      const el = e.target.closest(mLightboxFoto.SEL_FOTO);
      if (!el || !mLightboxFoto.eApribile(el)) return;
      e.preventDefault();
      ctx.apri(el);
    });

    // Stessa cosa da tastiera, per chi non usa il mouse
    document.addEventListener("keydown", (e) => {
      if (ctx.aperta()) {
        if (e.key === "Escape") ctx.chiudi();
        if (ctx.gruppo.length < 2) return;
        if (e.key === "ArrowLeft") ctx.precedente();
        if (e.key === "ArrowRight") ctx.successiva();
        return;
      }
      if (e.key !== "Enter" && e.key !== " ") return;
      const attivo = document.activeElement;
      if (!attivo || !attivo.closest) return;
      const el = attivo.closest(mLightboxFoto.SEL_FOTO);
      if (!el || !mLightboxFoto.eApribile(el)) return;
      e.preventDefault();
      ctx.apri(el);
    });

    ctx.chiudiBtn.addEventListener("click", ctx.chiudi);
    ctx.precBtn.addEventListener("click", ctx.precedente);
    ctx.succBtn.addEventListener("click", ctx.successiva);

    // Il click sullo sfondo chiude, quello sulle frecce no
    ctx.overlay.addEventListener("click", (e) => {
      if (e.target === ctx.overlay) ctx.chiudi();
    });

    // Scorrimento con il dito su telefono e tablet
    let partenzaX = null;
    ctx.overlay.addEventListener(
      "touchstart",
      (e) => {
        partenzaX = e.changedTouches[0].clientX;
      },
      { passive: true },
    );

    ctx.overlay.addEventListener(
      "touchend",
      (e) => {
        if (partenzaX === null || ctx.gruppo.length < 2) return;
        const spostamento = e.changedTouches[0].clientX - partenzaX;
        partenzaX = null;
        if (Math.abs(spostamento) < 45) return;
        if (spostamento > 0) ctx.precedente();
        else ctx.successiva();
      },
      { passive: true },
    );
  };

  mLightboxFoto.abilitaLightbox = () => {
    const ctx = {};
    mLightboxFoto.abilitaLightboxParte1(ctx);
    mLightboxFoto.abilitaLightboxParte2(ctx);
  };

  // Rende raggiungibili da tastiera le immagini apribili. Le schede
  // arrivano dal JSON dopo il caricamento, quindi restiamo in ascolto
  // delle nuove immagini inserite nella pagina.
  const rendiFotoRaggiungibili = (radice) => {
    const nodi = (radice || document).querySelectorAll(mLightboxFoto.SEL_FOTO);
    Array.prototype.forEach.call(nodi, (el) => {
      if (el.tagName === "A" || el.dataset.apribile) return;
      if (!mLightboxFoto.eApribile(el)) return;
      el.dataset.apribile = "1";
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      if (!el.getAttribute("aria-label")) {
        el.setAttribute("aria-label", "Apri la foto a grandezza piena");
      }
    });
  };

  mLightboxFoto.osservaNuoveFoto = () => {
    rendiFotoRaggiungibili(document);
    if (!("MutationObserver" in window)) return;
    new MutationObserver((modifiche) => {
      modifiche.forEach((m) => {
        Array.prototype.forEach.call(m.addedNodes, (n) => {
          if (n.nodeType === 1) rendiFotoRaggiungibili(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  };
})();
