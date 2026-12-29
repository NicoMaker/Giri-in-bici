// Rotte API: sezione Immagini (copertine, statistiche, loghi, Madonnina).
// Le immagini arrivano dentro il JSON come base64 ({ nome, base64 }).
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const MAX_IMMAGINI_JSON = 70 * 1024 * 1024;
const rotteImmagini = async (req, res, url) => {
  const p = url.pathname;
  if (
    !p.startsWith("/api/gestione/immagini") &&
    !p.startsWith("/api/gestione/icone-anni")
  )
    return false;
  if (req.method === "GET" && p === "/api/gestione/immagini-tutte")
    return risposto(res, 200, gestione.tutteLeImmagini());
  if (req.method === "GET" && p === "/api/gestione/immagini/cartelle")
    return risposto(res, 200, gestione.elencoCartelle());
  if (req.method === "GET" && p === "/api/gestione/immagini")
    return risposto(res, 200, gestione.elencoImmaginiSito());
  if (req.method === "GET" && p === "/api/gestione/icone-anni")
    return risposto(res, 200, gestione.iconeAnniPresenti());
  if (req.method !== "POST") return false;
  const AZIONI = {
    "/api/gestione/icone-anni/imposta": gestione.impostaIconaAnno,
    "/api/gestione/icone-anni/elimina": gestione.eliminaIconaAnno,
    "/api/gestione/immagini/rinomina": gestione.rinominaImmagine,
    "/api/gestione/immagini/cartella-crea": gestione.creaCartella,
    "/api/gestione/immagini/cartella-rinomina": gestione.rinominaCartella,
    "/api/gestione/immagini/usa": gestione.usaImmaginePresente,
    "/api/gestione/immagini/sostituisci": gestione.sostituisciImmagineSito,
    "/api/gestione/immagini/elimina": gestione.eliminaImmagineSito,
    "/api/gestione/immagini/elimina-ovunque": gestione.eliminaImmagineOvunque,
  };
  const azione = AZIONI[p];
  if (!azione) return false;
  return risposto(
    res,
    200,
    azione(await leggiJsonRichiesta(req, MAX_IMMAGINI_JSON)),
  );
};
