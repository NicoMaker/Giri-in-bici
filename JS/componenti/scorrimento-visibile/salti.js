// Pulsanti per andare a inizio e fine (solo tabelle).
import { ICONE, perRighe, motoRidotto, crea } from "./base.js";

const creaSalti = (box, barra) => {
  const salti = {};
  const salto = (chiave, simbolo, nome, dest) => {
    const b = crea("button", "sv-passo");
    b.type = "button";
    // per le righe c'è anche l'icona verticale disegnata
    if (ICONE[simbolo])
      b.innerHTML = perRighe(
        simbolo === "su" ? "⏮\uFE0E" : "⏭\uFE0E",
        ICONE[simbolo],
      );
    else b.textContent = `${simbolo}\uFE0E`;
    b.title = nome;
    b.setAttribute("aria-label", nome);
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const [x, y] = dest();
      box.scrollTo({
        left: x ?? box.scrollLeft,
        top: y ?? box.scrollTop,
        behavior: motoRidotto.matches ? "auto" : "smooth",
      });
    });
    salti[chiave] = b;
    return b;
  };
  const cima = salto("cima", "su", "Vai alla prima riga", () => [null, 0]);
  const fondo = salto("fondo", "giu", "Vai all'ultima riga", () => [
    null,
    box.scrollHeight,
  ]);
  const inizioX = salto("inizioX", "⏮", "Vai alla prima colonna", () => [
    0,
    null,
  ]);
  const fineX = salto("fineX", "⏭", "Vai all'ultima colonna", () => [
    box.scrollWidth,
    null,
  ]);
  barra.prepend(cima, inizioX);
  barra.append(fineX, fondo);
  return salti;
};

export { creaSalti };
