// Aggiorna testo, cursore e frecce della barra.
import { testo } from "./base.js";
import { testiBarra } from "./testi.js";

const aggiornaBarra = (v, stato) => {
  const { box, grafico } = v;
  const { sx, dx, scorreX, scorreY } = stato;
  v.barra.hidden = !scorreX && !scorreY;
  if (v.barra.hidden) return;
  // con entrambe le direzioni i tasti sono otto: vanno sotto al testo
  v.barra.classList.toggle("sv-barra--doppia", scorreX && scorreY);

  const [titolo, resto] = testiBarra(v, stato);
  testo(v.titolo, titolo);
  testo(v.resto, resto);

  // il cursore mostra quanta parte si vede e dove ci si trova
  const [pos, vede, tutto] = scorreY
    ? [box.scrollTop, box.clientHeight, box.scrollHeight]
    : [box.scrollLeft, box.clientWidth, box.scrollWidth];
  v.cursore.style.left = `${(pos / tutto) * 100}%`;
  v.cursore.style.width = `${(vede / tutto) * 100}%`;

  // si vedono solo le frecce che servono; quelle a fine corsa si spengono
  const fineY = box.scrollHeight - box.clientHeight - box.scrollTop <= 4;
  const { frecce } = v;
  for (const [b, serve, attivo] of [
    [frecce.sinistra, scorreX, sx],
    [frecce.destra, scorreX, dx],
    [frecce.su, scorreY, box.scrollTop > 4],
    [frecce.giu, scorreY, !fineY],
  ]) {
    b.hidden = !serve;
    b.disabled = !attivo;
  }
  const { salti } = v;
  if (salti.cima)
    for (const [b, serve, attivo] of [
      [salti.cima, scorreY, box.scrollTop > 4],
      [salti.fondo, scorreY, !fineY],
      [salti.inizioX, scorreX, sx],
      [salti.fineX, scorreX, dx],
    ]) {
      b.hidden = !serve;
      b.disabled = !attivo;
    }
};

export { aggiornaBarra };
