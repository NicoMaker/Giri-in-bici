const gestisci = async (req, res) => {
  if (!richiestaAutorizzata(req)) {
    res.writeHead(403);
    return res.end("Accesso consentito solo da localhost o dalla rete locale.");
  }
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && FILE_STATICI[url.pathname]) {
    const [nome, tipo] = FILE_STATICI[url.pathname];
    const contenuto = ["app.js", "gestione.js", "styles.css"].includes(nome)
      ? risorse.leggiBundle(nome)
      : fs.readFileSync(path.join(WEB, nome));
    res.writeHead(200, {
      "Content-Type": tipo,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    return res.end(contenuto);
  }
  if (req.method === "GET" && url.pathname.startsWith("/img/")) {
    const file = percorsoImmagine(url.pathname);
    if (!file) {
      res.writeHead(404);
      return res.end("Non trovato");
    }
    res.writeHead(200, {
      "Content-Type": TIPI_IMMAGINE[path.extname(file).toLowerCase()],
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    return res.end(fs.readFileSync(file));
  }
  if (req.method === "GET" && url.pathname === "/api/eventi")
    return monitor.iscrivi(req, res);
  if (!url.pathname.startsWith("/api/")) {
    res.writeHead(404);
    return res.end("Non trovato");
  }
  try {
    if (
      req.method === "POST" &&
      api.stato().prova &&
      !["/api/anteprima", "/api/conferma"].includes(url.pathname)
    )
      return inviaJson(res, 409, {
        ok: false,
        errore: "Modalità --prova attiva: disattivala per salvare modifiche.",
      });
    for (const gruppo of GRUPPI_ROTTE_API)
      if (await gruppo(req, res, url)) return;
    return inviaJson(res, 404, { ok: false, errore: "Percorso non trovato." });
  } catch (e) {
    const previsto =
      e instanceof api.ErroreDati ||
      /non esiste|non valido|username|esiste già|sconosciut|titolo|link|avatar|bandiera|cartella|immagine|catalogo|nessuna modifica|nome file|non trov|obbligatorio|inserisci|deve|km negativi|non può|non puoi|mese non|seleziona almeno|non elimino|al massimo|non esistono|usata|usate|stagione non valida|nessuna modifica|colore|stagione/i.test(
        e.message,
      );
    return inviaJson(res, previsto ? 400 : 500, {
      ok: false,
      errore: e.message,
    });
  }
};
const ipv4Locali = () =>
  Object.values(os.networkInterfaces())
    .flat()
    .filter((x) => x && x.family === "IPv4" && !x.internal)
    .map((x) => x.address);

// Come inviaJson, ma restituisce true: serve alle rotte per dire "ho risposto io".
const risposto = (...argomenti) => {
  inviaJson(...argomenti);
  return true;
};
const GRUPPI_ROTTE_API = [
  rotteLettura,
  rotteBandiereEEliminazioni,
  rotteUtentiEColori,
  rotteGiriStagioniECaricamenti,
  rotteBici,
  rotteImmagini,
];
