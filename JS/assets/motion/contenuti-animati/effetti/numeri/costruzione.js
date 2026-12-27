// costruzione.js — continua conteggio.js.

window.ContenutiAnimati = window.ContenutiAnimati || {};

((CA) => {
  "use strict";

  // costruisciNumeri: passo 2 di 2
  mNumeri.costruisciNumeriParte2 = (ctx) => {
    for (let i = 0; i < ctx.nodi.length; i++) {
      const nodo = ctx.nodi[i];
      const testo = nodo.nodeValue;
      ctx.numero.lastIndex = 0;
      if (!ctx.numero.test(testo)) continue;
      ctx.numero.lastIndex = 0;

      const frammento = document.createDocumentFragment();
      let ultimo = 0;
      let m;

      while ((m = ctx.numero.exec(testo)) !== null) {
        const grezzo = m[0];
        const idx = m.index;
        const assoluto = ctx.inizi[i] + idx;
        const valore = parseFloat(grezzo.replace(/\./g, "").replace(",", "."));

        if (idx > ultimo) {
          frammento.appendChild(
            document.createTextNode(testo.slice(ultimo, idx)),
          );
        }

        if (!isFinite(valore) || valore <= 0) {
          frammento.appendChild(document.createTextNode(grezzo));
        } else {
          const decimali = m[2] ? m[2].length - 1 : 0;
          // Cifre intere presenti nella sorgente (senza i punti delle
          // migliaia): cosi' "08" -> 2, per rimettere lo zero iniziale.
          const cifreIntere = m[1].replace(/\./g, "").length;
          const span = document.createElement("span");
          span.className =
            ctx.vuoleValore && assoluto === ctx.posValore ? "num" : "num-anim";
          // Testo FINALE subito: il layout non deve dipendere da
          // se/quando partira' l'animazione.
          span.textContent = mNumeri.formattaNumero(
            valore,
            decimali,
            cifreIntere,
          );
          frammento.appendChild(span);
          ctx.trovati.push({
            span: span,
            valore: valore,
            decimali: decimali,
            minInteri: cifreIntere,
          });
        }

        ultimo = idx + grezzo.length;
      }

      if (ultimo < testo.length) {
        frammento.appendChild(document.createTextNode(testo.slice(ultimo)));
      }

      nodo.parentNode.replaceChild(frammento, nodo);
    }

    return { valore: ctx.trovati };
  };

  // ------------------------------------------------------------
  // costruisciNumeri — SEMPRE sincrono: individua i numeri nel
  // testo dell'elemento e li avvolge in <span>, gia' con il testo
  // finale (formattato, non animato). Questo e' cio' che decide
  // il layout (".num" va a destra via CSS): deve quindi succedere
  // sempre, non solo quando la card e' visibile o quando le
  // animazioni sono attive.
  //
  // Nelle righe .misuracolore / .anima-numero un solo numero va allineato a
  // destra in grassetto (classe .num): quello è il VALORE della riga. Come
  // valore si sceglie l'ultimo numero che sta FUORI dalle parentesi, così
  // "Medie corse per mese (12 mesi) 27,92" mette a destra 27,92 e lascia
  // "(12 mesi)" al suo posto nell'etichetta. Tutti gli altri numeri (dentro
  // le parentesi, nelle tabelle, nelle schede) vanno in .num-anim, neutro:
  // contano senza spostare nulla.
  //
  // Ritorna la lista { span, valore, decimali, minInteri } dei numeri
  // trovati, cosi' animaConteggio puo' farli ripartire da 0 in seguito
  // senza dover rileggere/ricostruire il DOM.
  // ------------------------------------------------------------
  mNumeri.costruisciNumeri = (elemento) => {
    const ctx = {};
    ctx.elemento = elemento;
    const esito1 = mNumeri.costruisciNumeriParte1(ctx);
    if (esito1) return esito1.valore;
    const esito2 = mNumeri.costruisciNumeriParte2(ctx);
    if (esito2) return esito2.valore;
  };
})(window.ContenutiAnimati);
