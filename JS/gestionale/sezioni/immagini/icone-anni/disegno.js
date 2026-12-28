const iaDisegna = () => {
  if (!iaDati) return;
  const box = $("#im-icone-anni");
  if (!box) return;
  box.replaceChildren(
    ...(iaDati.anni.length
      ? iaDati.anni.slice().reverse().map(iaScheda)
      : [el("p", { class: "sotto", text: "Nessun anno nelle statistiche." })]),
  );
};
