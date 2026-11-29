
const elabora = () => {
  timer = null;
  const percorsi = inAttesa;
  inAttesa = new Set();
  const aree = new Set([...percorsi].map(area));
  if (aree.has("bandiere")) {
    try {
      // un'immagine nuova in Img/Icons/Bandiere entra da sola nel catalogo
      if (sincronizza()) aree.add("bandiere");
    } catch (e) {
      console.error(`Catalogo bandiere non sincronizzato: ${e.message}`);
    }
  }
  istantanea = scansiona();
  if (aree.size) annuncia(aree);
};

const segnala = (rel) => {
  if (!rel || temporaneo(rel)) return;
  inAttesa.add(rel.split(path.sep).join("/"));
  if (!timer) timer = setTimeout(elabora, ATTESA_MS);
};

const controllaDifferenze = () => {
  const nuova = scansiona();
  for (const [rel, firma] of nuova)
    if (istantanea.get(rel) !== firma) segnala(rel);
  for (const rel of istantanea.keys()) if (!nuova.has(rel)) segnala(rel);
};

const iscrivi = (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-store, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.write("retry: 2000\n\n");
  invia(res, "pronto", { v: versione, t: Date.now() });
  clienti.add(res);
  const battito = setInterval(() => {
    try {
      res.write(": battito\n\n");
    } catch {
      /* chiusa: la pulizia avviene su "close" */
    }
  }, BATTITO_MS);
  req.on("close", () => {
    clearInterval(battito);
    clienti.delete(res);
  });
};

const avvia = (funzioneSincronizza) => {
  if (typeof funzioneSincronizza === "function")
    sincronizza = funzioneSincronizza;
  istantanea = scansiona();
  for (const nome of CARTELLE) {
    const base = path.join(RADICE, nome);
    if (!fs.existsSync(base)) continue;
    try {
      const guardia = fs.watch(base, { recursive: true }, (_evento, file) =>
        segnala(file ? path.join(nome, String(file)) : nome),
      );
      guardia.on("error", () => {
        /* resta il controllo periodico */
      });
      guardia.unref();
    } catch {
      /* fs.watch ricorsivo non disponibile: basta il controllo periodico */
    }
  }
  setInterval(controllaDifferenze, CONTROLLO_MS).unref();
};

module.exports = { avvia, iscrivi, annuncia };
