// Rotte API: utenti, stagioni e colori delle statistiche.
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const rotteUtentiEColori = async (req, res, url) => {
  if (req.method === "GET" && url.pathname === "/api/gestione/utenti")
    return risposto(res, 200, { ok: true, utenti: gestione.elencoUtenti() });
  if (req.method === "POST" && url.pathname === "/api/gestione/utenti/salva")
    return risposto(
      res,
      200,
      gestione.salvaUtente(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (req.method === "POST" && url.pathname === "/api/gestione/utenti/avatar")
    return risposto(
      res,
      201,
      gestione.salvaAvatarUtente(
        url.searchParams.get("username"),
        await leggiCorpo(req, MAX_BANDIERA),
      ),
    );
  if (req.method === "POST" && url.pathname === "/api/gestione/utenti/elimina")
    return risposto(
      res,
      200,
      gestione.eliminaUtente(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (req.method === "GET" && url.pathname === "/api/gestione/stagioni")
    return risposto(res, 200, {
      ok: true,
      stagioni: gestione.listaStagioni(),
    });
  if (
    req.method === "GET" &&
    url.pathname === "/api/gestione/statistiche-colori"
  )
    return risposto(res, 200, statistiche.leggiColoriStatistiche());
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/statistiche/colore-anno"
  )
    return risposto(
      res,
      200,
      statistiche.salvaColoreAnno(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/statistiche/colore-mese"
  )
    return risposto(
      res,
      200,
      statistiche.salvaColoreMese(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  return false;
};
