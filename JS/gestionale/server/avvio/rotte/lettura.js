// Rotte API di sola lettura (stato, elenco, giri, paesi).
// Ogni funzione restituisce true se ha risposto alla richiesta, false se la rotta non è sua.
const rotteLettura = async (req, res, url) => {
  if (req.method === "GET" && url.pathname === "/api/stato")
    return risposto(res, 200, { ok: true, ...api.stato() });
  if (req.method === "GET" && url.pathname === "/api/elenco")
    return risposto(res, 200, { ok: true, ...api.elenco() });
  if (req.method === "GET" && url.pathname === "/api/gestione/giri")
    return risposto(res, 200, { ok: true, giri: gestione.elencoGiri() });
  if (req.method === "GET" && url.pathname === "/api/gestione/paesi")
    return risposto(res, 200, { ok: true, paesi: gestione.elencoPaesi() });
  if (req.method === "GET" && url.pathname === "/api/gestione/bandiere/file")
    return risposto(res, 200, { ok: true, file: gestione.fileBandiere() });
  if (req.method === "GET" && url.pathname === "/api/gestione/nazioni")
    return risposto(res, 200, { ok: true, nazioni: gestione.elencoNazioni() });
  if (req.method === "GET" && url.pathname === "/api/gestione/bandiere/codice")
    return risposto(res, 200, {
      ok: true,
      codice: gestione.codiceBandiera(url.searchParams.get("nome")),
    });
  return false;
};
