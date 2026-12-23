// avvisi-a-tempo.js — i messaggi "Fatto" ed "Errore" spariscono da soli.
(() => {
  const SECONDI = 10; // cambia qui la durata
  document.querySelectorAll(".msg-box, .err-dlg").forEach((box) => {
    let timer;
    new MutationObserver(() => {
      clearTimeout(timer); // un messaggio nuovo fa ripartire il tempo
      if (box.textContent.trim())
        timer = setTimeout(() => box.replaceChildren(), SECONDI * 1000);
    }).observe(box, { childList: true, characterData: true, subtree: true });
  });
})();
