// Rotte API: salvataggio giri e stagioni, caricamento foto, anteprima e conferma.
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const rotteGiriStagioniECaricamenti = async (req, res, url) => {
  if (req.method === "POST" && url.pathname === "/api/gestione/giri/salva")
    return risposto(
      res,
      200,
      gestione.salvaGiro(await leggiJsonRichiesta(req)),
    );
  if (req.method === "POST" && url.pathname === "/api/gestione/giri/elimina")
    return risposto(
      res,
      200,
      gestione.eliminaGiro(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/stagioni/colore"
  )
    return risposto(
      res,
      200,
      gestione.salvaColore(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/stagioni/salva"
  )
    return risposto(
      res,
      200,
      gestione.salvaStagione(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/stagioni/elimina-periodi"
  )
    return risposto(
      res,
      200,
      gestione.eliminaPeriodi(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (
    req.method === "POST" &&
    url.pathname === "/api/gestione/stagioni/elimina-periodo"
  )
    return risposto(
      res,
      200,
      gestione.eliminaPeriodo(await leggiJsonRichiesta(req, 64 * 1024)),
    );
  if (req.method === "POST" && url.pathname === "/api/upload") {
    const corpo = await leggiCorpo(req, api.MAX_FOTO);
    api.salvaCaricamento(
      url.searchParams.get("sid"),
      url.searchParams.get("cartella"),
      url.searchParams.get("nome"),
      corpo,
    );
    return risposto(res, 200, { ok: true });
  }
  if (
    req.method === "POST" &&
    ["/api/anteprima", "/api/conferma"].includes(url.pathname)
  ) {
    const richiesta = await leggiJsonRichiesta(req, 1024 * 1024);
    const risposta =
      url.pathname === "/api/anteprima"
        ? await api.anteprima(richiesta.azione, richiesta.dati)
        : await api.conferma(richiesta.azione, richiesta.dati);
    return risposto(res, 200, risposta);
  }
  return false;
};
