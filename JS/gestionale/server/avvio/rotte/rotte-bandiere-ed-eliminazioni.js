// Rotte API: bandiere personalizzate ed eliminazioni multiple.
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const rotteBandiereEEliminazioni = async (req, res, url) => {
  if (req.method === "POST" && url.pathname === "/api/gestione/bandiere") {
    const immagine = await leggiCorpo(req, MAX_BANDIERA);
    return risposto(
      res,
      201,
      gestione.salvaBandieraPersonalizzata(
        url.searchParams.get("nome"),
        immagine,
      ),
    );
  }
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/bandiere/modifica"
  ) {
    const immagine = await leggiCorpo(req, MAX_BANDIERA);
    return risposto(
      res,
      200,
      gestione.modificaBandieraPersonalizzata(
        url.searchParams.get("codice"),
        url.searchParams.get("nome"),
        immagine,
      ),
    );
  }
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/bandiere/scambia"
  )
    return risposto(
      res,
      200,
      gestione.scambiaImmaginiBandiere(
        await leggiJsonRichiesta(req, 64 * 1024),
      ),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/bandiere/elimina"
  )
    return risposto(
      res,
      200,
      gestione.eliminaBandieraPersonalizzata(
        (await leggiJsonRichiesta(req, 64 * 1024)).codice,
      ),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/giri/elimina-multiplo"
  )
    return risposto(
      res,
      200,
      gestione.eliminaGiri(await leggiJsonRichiesta(req, 256 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/bandiere/elimina-multiplo"
  )
    return risposto(
      res,
      200,
      gestione.eliminaBandiere(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/utenti/elimina-multiplo"
  )
    return risposto(
      res,
      200,
      gestione.eliminaUtenti(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  return false;
};
