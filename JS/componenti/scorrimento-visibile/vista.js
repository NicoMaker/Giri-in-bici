// Aggiorna un riquadro: sfumature e barra.
import { mesiFuori } from "./in-vista.js";
import { aggiornaBarra } from "./barra.js";

const aggiornaVista = (v) => {
  const { box, area, grafico } = v;
  const sx = box.scrollLeft > 4;
  const dx = box.scrollWidth - box.clientWidth - box.scrollLeft > 4;
  const giu =
    !grafico && box.scrollHeight - box.clientHeight - box.scrollTop > 4;
  const scorreX = box.scrollWidth - box.clientWidth > 4;
  const scorreY = !grafico && box.scrollHeight - box.clientHeight > 4;

  const tabella = grafico ? null : box.querySelector("table");
  const [prima, dopo] = grafico ? mesiFuori(box) : [0, 0];

  // la prima colonna fissa non va coperta: sfumatura e freccia partono dopo
  const fissa = grafico
    ? box.parentElement.querySelector(".gs-asse")
    : tabella?.querySelector("tbody td:first-child");
  const margine =
    fissa && (grafico || getComputedStyle(fissa).position === "sticky")
      ? fissa.offsetWidth
      : 0;
  area.style.setProperty("--sv-sx", `${margine}px`);
  // posizione del riquadro dentro l'area (che può contenere anche i filtri)
  const sotto = area.offsetHeight - box.offsetTop - box.offsetHeight;
  area.style.setProperty("--sv-su", `${box.offsetTop}px`);
  area.style.setProperty("--sv-sotto", `${sotto}px`);
  area.style.setProperty(
    "--sv-giu",
    `${sotto + (tabella?.tFoot?.offsetHeight || 0)}px`,
  );

  v.ombre.sx.hidden = !sx;
  v.ombre.dx.hidden = !dx;
  v.ombre.giu.hidden = !giu;
  aggiornaBarra(v, { sx, dx, scorreX, scorreY, tabella, prima, dopo });
};

export { aggiornaVista };
