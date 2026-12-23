// Aggiunge barra, frecce e sfumature a un riquadro.
import { perRighe, viste, crea } from "./base.js";
import { comanda } from "./comandi.js";
import { creaSalti } from "./salti.js";

const installa = (box, grafico, { programma, misura }) => {
  // il grafico ha già il suo contenitore (.gs-corpo); la tabella lo riceve qui
  let area = box.parentElement;
  if (!grafico) {
    area = crea("div", "sv-area");
    box.before(area);
    area.append(box);
  }
  area.classList.add("sv-area");
  const ombra = (lato) => {
    const n = crea("span", `sv-ombra sv-ombra--${lato}`);
    area.append(n);
    return n;
  };
  const barra = crea("div", "sv-barra");
  const centro = crea("div", "sv-centro");
  const titolo = crea("strong", "sv-titolo");
  const resto = crea("span", "sv-resto");
  const binario = crea("span", "sv-binario");
  const cursore = crea("span", "sv-cursore");
  binario.append(cursore);
  centro.append(titolo, resto, binario);
  const passo = (simbolo, nome, x, y) => {
    const b = crea("button", "sv-passo");
    b.type = "button";
    b.textContent = simbolo;
    b.setAttribute("aria-label", nome);
    comanda(b, box, () => [x, y]);
    return b;
  };
  const sinistra = passo("◀", "Mostra i dati a sinistra", -1, 0);
  const su = passo("▲", "Mostra le righe sopra", 0, -1);
  const giu = passo("▼", "Mostra le righe sotto", 0, 1);
  const destra = passo("▶", "Mostra i dati a destra", 1, 0);
  su.innerHTML = perRighe("◀", "▲");
  giu.innerHTML = perRighe("▶", "▼");
  barra.append(sinistra, su, centro, giu, destra);
  if (grafico) {
    // "inizio" e "fine" del grafico passano dalla barra in alto a questa
    const [inizio, fine] = ["Vai all'inizio", "Vai alla fine"].map((nome) =>
      area.parentElement.querySelector(`.gs-freccia[aria-label="${nome}"]`),
    );
    if (inizio && fine) {
      inizio.className = fine.className = "sv-passo";
      barra.prepend(inizio);
      barra.append(fine);
    }
  }
  const salti = grafico ? {} : creaSalti(box, barra);
  if (grafico) area.closest(".grafico-tutti-mesi").append(barra);
  else box.after(barra);

  const v = {
    box,
    area,
    barra,
    titolo,
    resto,
    cursore,
    frecce: { sinistra, su, giu, destra },
    salti,
    ombre: { sx: ombra("sx"), dx: ombra("dx"), giu: ombra("giu") },
    grafico,
  };
  viste.set(box, v);
  box.addEventListener("scroll", programma, { passive: true });
  misura.observe(box);
  misura.observe(area);
  if (box.firstElementChild) misura.observe(box.firstElementChild);
};

export { installa };
