// finestra.js — continua lightbox-foto.js.

(() => {
  "use strict";

  // abilitaLightbox: passo 1 di 2
  mLightboxFoto.abilitaLightboxParte1 = (ctx) => {
    ctx.overlay = document.createElement("div");
    ctx.overlay.className = "lightbox-overlay";
    ctx.overlay.innerHTML =
      '<button class="lightbox-chiudi" type="button" aria-label="Chiudi foto">&times;</button>' +
      '<span class="lightbox-conta" aria-live="polite"></span>' +
      '<button class="lightbox-freccia lightbox-freccia--prec" type="button" aria-label="Foto precedente">&#10094;</button>' +
      '<img class="lightbox-img" alt="" />' +
      '<button class="lightbox-freccia lightbox-freccia--succ" type="button" aria-label="Foto successiva">&#10095;</button>' +
      '<a class="lightbox-scarica" download rel="noopener">Scarica la foto</a>';
    document.body.appendChild(ctx.overlay);

    const img = ctx.overlay.querySelector(".lightbox-img");
    const scarica = ctx.overlay.querySelector(".lightbox-scarica");
    const conta = ctx.overlay.querySelector(".lightbox-conta");
    ctx.chiudiBtn = ctx.overlay.querySelector(".lightbox-chiudi");
    ctx.precBtn = ctx.overlay.querySelector(".lightbox-freccia--prec");
    ctx.succBtn = ctx.overlay.querySelector(".lightbox-freccia--succ");

    ctx.gruppo = [];
    let indice = 0;
    let ultimoFocus = null;

    // Riporta sempre l'indice dentro l'elenco: -1 diventa l'ultima foto,
    // il numero oltre l'ultima torna alla prima. E' qui che sta il giro.
    const normalizza = (i) => {
      const totale = ctx.gruppo.length;
      return ((i % totale) + totale) % totale;
    };

    const mostra = (i) => {
      indice = normalizza(i);
      const dati = mLightboxFoto.datiFoto(ctx.gruppo[indice]);

      img.src = dati.src;
      img.alt = dati.alt;
      scarica.href = dati.src;
      conta.textContent = indice + 1 + " / " + ctx.gruppo.length;

      // Con una foto sola frecce e contatore non servono
      const unaSola = ctx.gruppo.length < 2;
      ctx.precBtn.hidden = unaSola;
      ctx.succBtn.hidden = unaSola;
      conta.hidden = unaSola;
    };

    ctx.precedente = () => {
      mostra(indice - 1);
    };

    ctx.successiva = () => {
      mostra(indice + 1);
    };

    ctx.apri = (el) => {
      ctx.gruppo = mLightboxFoto.gruppoDi(el);
      ultimoFocus = document.activeElement;
      mostra(ctx.gruppo.indexOf(el));
      ctx.overlay.classList.add("is-aperta");
      document.body.style.overflow = "hidden";
      ctx.chiudiBtn.focus();
    };

    ctx.chiudi = () => {
      ctx.overlay.classList.remove("is-aperta");
      document.body.style.overflow = "";
      img.src = "";
      if (ultimoFocus && typeof ultimoFocus.focus === "function") {
        ultimoFocus.focus();
      }
    };

    ctx.aperta = () => ctx.overlay.classList.contains("is-aperta");
  };
})();
