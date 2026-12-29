// Rotte API: sezione Bici (bici, immagine e frase iniziale, categorie, immagini d'intestazione).
// Le immagini arrivano dentro il JSON come base64 ({ nome, base64 }): così JSON e file si salvano insieme.
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const MAX_BICI_JSON = 70 * 1024 * 1024;
const rotteBici = async (req, res, url) => {
  const p = url.pathname;
  if (!p.startsWith("/api/gestione/bici")) return false;
  if (req.method === "GET" && p === "/api/gestione/bici")
    return risposto(res, 200, gestione.elencoBici());
  if (req.method !== "POST") return false;
  const AZIONI = {
    "/api/gestione/bici/salva": gestione.salvaBici,
    "/api/gestione/bici/elimina": gestione.eliminaBici,
    "/api/gestione/bici/intro": gestione.impostaIntroBici,
    "/api/gestione/bici/madonnina/elimina": gestione.eliminaMadonninaBici,
    "/api/gestione/bici/galleria/aggiungi": gestione.aggiungiIntestazioniBici,
    "/api/gestione/bici/galleria/rimuovi": gestione.rimuoviIntestazioneBici,
    "/api/gestione/bici/galleria/sposta": gestione.spostaIntestazioneBici,
    "/api/gestione/bici/galleria/cambia": gestione.cambiaIntestazioneBici,
    "/api/gestione/bici/cartelle": gestione.cartellaIntestazioneBici,
    "/api/gestione/bici/categorie/salva": gestione.salvaCategoriaBici,
    "/api/gestione/bici/categorie/elimina": gestione.eliminaCategoriaBici,
  };
  const azione = AZIONI[p];
  if (!azione) return false;
  return risposto(
    res,
    200,
    azione(await leggiJsonRichiesta(req, MAX_BICI_JSON)),
  );
};
