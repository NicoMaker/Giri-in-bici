const eliminaBandiera = async (p) => {
  const usi = usiBandiera(p.codice);
  if (usi)
    return avvisa(
      `${p.nome} è usata in ${usi} ${usi === 1 ? "giro" : "giri"}: toglila prima dai giri, poi potrai eliminarla.`,
      true,
    );
  const ok = await conferma(
    "Eliminare la bandiera?",
    `${p.nome} verrà rimossa dal catalogo e il file Img/Icons/Bandiere/${p.file} cancellato.`,
    "Elimina bandiera",
  );
  if (ok)
    await chiama(
      "/api/gestione/bandiere/elimina",
      { codice: p.codice },
      dopoModifica,
    );
};
const salvaBandiera = async (e) => {
  e.preventDefault();
  const codice = $("#b-codice").value;
  const nome = $("#b-nome").value.trim();
  if (!nome) return avvisa("Scrivi il nome della bandiera.", true);
  if (!codice && !bandieraFile)
    return avvisa("Scegli o trascina prima un'immagine.", true);
  const bottone = $("#b-salva");
  bottone.disabled = true;
  try {
    const url = new URL(
      codice ? "/api/gestione/bandiere/modifica" : "/api/gestione/bandiere",
      window.location.href,
    );
    url.searchParams.set("nome", nome);
    if (codice) url.searchParams.set("codice", codice);
    else if ($("#b-iso").value.trim())
      url.searchParams.set("codiceIso", $("#b-iso").value.trim());
    const risposta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": bandieraFile?.type || "application/octet-stream",
      },
      body: bandieraFile || new Blob([]),
    });
    const esito = await risposta.json().catch(() => ({}));
    if (!risposta.ok || !esito.ok)
      return avvisa(
        esito.errore || "Non è stato possibile salvare la bandiera.",
        true,
      );
    const catalogo = await api("/api/gestione/paesi");
    if (catalogo.ok) paesi = catalogo.paesi;
    window.dispatchEvent(new Event("bandiere:aggiornate"));
    avvisa(esito.messaggio);
    await dopoModifica();
    azzeraBandiera();
  } catch {
    avvisa(
      "Il server non risponde. Controlla che `node scripts/server.js` sia acceso.",
      true,
    );
  } finally {
    bottone.disabled = false;
  }
};
$("#nuova-bandiera").addEventListener("click", () => {
  azzeraBandiera();
  apriDlg("dlg-bandiera", "Nuova bandiera", "t-bandiera");
  $("#b-nome").focus();
});
$("#form-bandiera").addEventListener("submit", salvaBandiera);
$("#b-nome").addEventListener("input", percorsoBandiera);
$("#b-iso").addEventListener("input", percorsoBandiera);
$("#b-filtro").addEventListener("input", disegnaBandiere);
$("#b-file").addEventListener("change", (e) =>
  scegliFileBandiera(e.target.files?.[0]),
);
$("#b-drop").addEventListener("dragover", (e) => {
  e.preventDefault();
  $("#b-drop").classList.add("in-trascinamento");
});
$("#b-drop").addEventListener("dragleave", () =>
  $("#b-drop").classList.remove("in-trascinamento"),
);
$("#b-drop").addEventListener("drop", (e) => {
  e.preventDefault();
  $("#b-drop").classList.remove("in-trascinamento");
  scegliFileBandiera(e.dataTransfer?.files?.[0]);
});
window.addEventListener("bandiere:aggiornate", disegnaBandiere);
