// ---------- ricerca rapida: disegno a gruppi, come il menu laterale ----------
const paletteAperte = new Set();
const paletteChiusi = new Set();
// apre o chiude una sezione o un gruppo, restando sulla riga scelta
const alternaPalette = (insieme, k, forza) => {
  const apri = forza ?? !insieme.has(k);
  apri ? insieme.add(k) : insieme.delete(k);
  disegnaPalette();
  $("#palette-q").focus();
};
const segnaAttiva = (n) => {
  attiva = n;
  document.querySelectorAll("#palette-lista [data-n]").forEach((r) => {
    r.classList.toggle("attiva", Number(r.dataset.n) === n);
  });
};
// riga selezionabile: entra in vociPalette nell'ordine in cui si vede
const rigaPalette = (v, classe, ...dentro) => {
  const n = vociPalette.push(v) - 1;
  return el(
    "li",
    {
      class: `${classe}${n === attiva ? " attiva" : ""}`,
      style: tinta(v.z),
      "data-n": String(n),
      onmousemove: () => n !== attiva && segnaAttiva(n),
      onclick: () => eseguiPalette(n),
    },
    ...dentro,
  );
};
const rigaVoce = (v, conFreccia) => {
  const sezione = v.s === "Sezione";
  const qui = sezione && v.z === sezioneAttuale;
  return rigaPalette(
    v,
    `palette-voce${qui ? " qui" : ""}`,
    el("span", { class: "palette-icona" }, ico(v.i)),
    el("span", { class: "palette-titolo", text: v.t }),
    qui ? el("span", { class: "palette-qui", text: "Sei qui" }) : el("span"),
    conFreccia
      ? el(
          "button",
          {
            type: "button",
            class: "palette-apri",
            tabindex: "-1",
            "aria-expanded": String(paletteAperte.has(v.z)),
            "aria-label": `Apri o chiudi ${v.t}`,
            onclick: (e) => {
              e.stopPropagation();
              alternaPalette(paletteAperte, v.z);
            },
          },
          el("span", { class: "palette-freccia", "aria-hidden": "true" }),
        )
      : el("span", { class: "palette-tipo", text: v.s }),
  );
};
const figliPalette = (z) => {
  const figli = componentiSezione(z, SELETTORE_FIGLI);
  if (!figli.length) return [];
  return [
    el("li", {
      class: "palette-sotto",
      style: tinta(z),
      text: "In questa sezione",
    }),
    ...figli.map((c) =>
      rigaPalette({ ...c, z }, "palette-figlio", el("span", { text: c.t })),
    ),
  ];
};
const testaGruppo = (g, chiudibile) => {
  const chiuso = chiudibile && paletteChiusi.has(g.nome);
  return el(
    "li",
    { class: "palette-gruppo", style: `--tinta: ${g.colore}` },
    el(
      "button",
      {
        type: "button",
        tabindex: "-1",
        disabled: !chiudibile,
        "aria-expanded": chiudibile ? String(!chiuso) : false,
        onclick: () => alternaPalette(paletteChiusi, g.nome),
      },
      el("i", { "aria-hidden": "true" }),
      el("span", { text: g.nome }),
      chiudibile
        ? el("span", { class: "palette-freccia", "aria-hidden": "true" })
        : null,
    ),
  );
};
// senza testo: l'albero delle sezioni, poi le azioni rapide
const alberoPalette = () => [
  ...GRUPPI_MENU.flatMap((g) => [
    testaGruppo(g, true),
    ...(paletteChiusi.has(g.nome) ? [] : g.sezioni).flatMap((z) => [
      rigaVoce(voceSezione(z), true),
      ...(paletteAperte.has(z) ? figliPalette(z) : []),
    ]),
  ]),
  el("li", { class: "palette-gruppo palette-azioni", text: "Azioni rapide" }),
  ...azioniPalette().map((a) => rigaVoce(a)),
];
// cercando: i risultati raccolti sotto il gruppo della loro sezione
const elencoPalette = (q) => {
  const trovati = risultatiPalette(q);
  return GRUPPI_MENU.flatMap((g) => {
    const del = trovati.filter((v) => gruppoDi(v.z) === g);
    return del.length ? [testaGruppo(g), ...del.map((v) => rigaVoce(v))] : [];
  });
};
const disegnaPalette = () => {
  const q = norm($("#palette-q").value.trim());
  vociPalette = [];
  const righe = q ? elencoPalette(q) : alberoPalette();
  if (attiva >= vociPalette.length)
    segnaAttiva(Math.max(0, vociPalette.length - 1));
  $("#palette-lista").replaceChildren(
    ...(righe.length
      ? righe
      : [el("li", { class: "palette-vuoto", text: "Nessun risultato." })]),
  );
  segnaAttiva(Math.min(attiva, Math.max(0, vociPalette.length - 1)));
  // sulla prima voce si torna in cima, così si vede anche il titolo del gruppo
  if (attiva === 0) $("#palette-lista").scrollTop = 0;
  else
    $("#palette-lista")
      .querySelector(".attiva")
      ?.scrollIntoView({ block: "nearest" });
};
const eseguiPalette = (n) => {
  const voce = vociPalette[n];
  if (!voce) return;
  palette.close();
  voce.f();
};
