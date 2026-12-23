// Il movimento delle frecce: tocco e pressione.
import { motoRidotto } from "./base.js";

const PASSO = 96; // un tocco: circa due righe
const DURATA = 550; // millisecondi di un passo
const VELOCITA = 0.14; // tenendo premuto: pixel al millisecondo

const muovi = (box, x, y) =>
  box.scrollBy({ left: x, top: y, behavior: "instant" });

// Un tocco sulla freccia fa un passo breve e morbido; tenendola premuta si
// continua a scorrere piano, finché non la si lascia.
const comanda = (b, box, direzione) => {
  let giro = 0;
  let attesa = 0;
  let tenuto = false;
  const ferma = () => {
    clearTimeout(attesa);
    cancelAnimationFrame(giro);
  };
  const anima = (spostamento) => {
    let prima = performance.now();
    const avanti = (ora) => {
      const quanto = spostamento(Math.max(0, ora - prima));
      prima = ora;
      if (quanto === null) return;
      const [x, y] = direzione();
      muovi(box, x * quanto, y * quanto);
      giro = requestAnimationFrame(avanti);
    };
    giro = requestAnimationFrame(avanti);
  };
  b.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    ferma();
    tenuto = false;
    attesa = setTimeout(() => {
      tenuto = true;
      anima((dt) => VELOCITA * dt);
    }, 350);
  });
  for (const fine of ["pointerup", "pointerleave", "pointercancel"])
    b.addEventListener(fine, ferma);
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    ferma();
    if (tenuto) return void (tenuto = false);
    if (motoRidotto.matches) {
      const [x, y] = direzione();
      return muovi(box, x * PASSO, y * PASSO);
    }
    let passato = 0;
    let fatto = 0;
    anima((dt) => {
      if (fatto >= PASSO) return null;
      passato += dt;
      const t = Math.min(1, passato / DURATA);
      const meta = PASSO * (t * t * (3 - 2 * t));
      const quanto = meta - fatto;
      fatto = meta;
      return quanto;
    });
  });
};

export { comanda };
