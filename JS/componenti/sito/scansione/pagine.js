// pagine.js — continua sezioni-e-link.js.

import { chiave, daRadice, stessoSito } from "../percorsi.js";
import { trovaSezioni } from "../slug.js";
import { FAMIGLIE, gruppoDaPercorso } from "../gruppi.js";

import { mScansione } from "./stato.js";

mScansione.scansiona = async (iniziali) => {
  const mappa = new Map(iniziali.map((p) => [chiave(p.url), p]));
  const coda = [...mappa.values()];
  const collegamenti = new Map();
  const grezzi = [];

  const lavora = async (pagina) => {
    const doc = await mScansione.leggiPagina(pagina);
    if (!doc) return;
    const trovate = trovaSezioni(doc);
    pagina.sezioni = trovate.map(({ id, titolo, vista, modo }) => ({
      id,
      titolo,
      vista,
      modo,
    }));
    const h1 = doc.querySelector("h1");
    if (!pagina.titolo)
      pagina.titolo = (h1 ? h1.textContent : doc.title)
        .trim()
        .replace(/\s+/g, " ");
    const da = chiave(pagina.url);

    mScansione.indirizziDa(doc).forEach(({ href, el }) => {
      if (
        !href ||
        href.startsWith("#") ||
        !stessoSito(href, `${location.origin}${pagina.url}`)
      )
        return;
      const percorso = daRadice(href, `${location.origin}${pagina.url}`);
      const a = chiave(percorso);
      if (!mScansione.eUnaPagina(a) || a === da) return;
      if (!mappa.has(a) && mappa.size < mScansione.MAX_PAGINE) {
        const nuova = {
          url: percorso,
          titolo: "",
          gruppo: gruppoDaPercorso(percorso),
          padre: mScansione.padreDi(percorso),
          categoria: mScansione.categoriaDi(percorso),
          sezioni: [],
          scoperta: true,
        };
        mappa.set(a, nuova);
        coda.push(nuova);
      }
      if (mappa.has(a)) {
        collegamenti.set(`${da}>${a}`, { da, a });
        // Dettaglio a livello di sezione, risolto a fine scansione
        grezzi.push({
          da,
          a,
          daSezione: mScansione.sezioneDi(el, trovate),
          href,
          base: pagina.url,
        });
      }
    });
  };

  // Piccola "piscina" di richieste in parallelo: la coda può crescere mentre si lavora
  const operaio = async () => {
    while (coda.length) await lavora(coda.shift());
  };
  await Promise.all(Array.from({ length: mScansione.PARALLELE }, operaio));

  // Ora che tutte le pagine hanno le loro sezioni si sa dove punta ogni link
  const perSezione = new Map();
  grezzi.forEach((g) => {
    const dest = mappa.get(g.a);
    const aSezione = dest
      ? mScansione.sezioneVerso(
          new URL(g.href, `${location.origin}${g.base}`).href,
          dest,
        )
      : "";
    perSezione.set(`${g.da}#${g.daSezione}>${g.a}#${aSezione}`, {
      da: g.da,
      daSezione: g.daSezione,
      a: g.a,
      aSezione,
    });
  });

  return {
    pagine: [...mappa.values()],
    collegamenti: [...collegamenti.values()],
    collegamentiSezioni: [...perSezione.values()],
  };
};
