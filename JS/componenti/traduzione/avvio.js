/**
 * Giri in Bici — traduzione automatica IT/EN (stesso sistema del Portfolio)
 * -------------------------------------------------------------------------
 * - Al primo accesso rileva la lingua del dispositivo (navigator.language):
 *   italiano → italiano, qualsiasi altra lingua → inglese.
 * - Se l'utente sceglie una lingua col selettore (in basso a sinistra), la
 *   scelta resta salvata in localStorage su TUTTE le pagine.
 * - Traduce con "Google Website Translator", pilotato in automatico: la sua
 *   interfaccia è nascosta e sostituita dal selettore IT/EN.
 * - Non traduce marchio, contatti, codici e percorsi (vedi config.js).
 *
 * Caricato da componenti/principale.js, quindi presente in ogni pagina.
 *
 *   config.js    costanti e liste
 *   storage.js   preferenza (localStorage)
 *   detect.js    lingua del dispositivo
 *   cookie.js    cookie "googtrans"
 *   language.js  lingua attiva, cambio lingua, API globale
 *   google.js    caricamento del traduttore (solo se non italiano)
 *   switcher.js  selettore IT / EN
 *   protect.js   contenuti da non tradurre
 */
import { CSS_URL } from "./config.js";
import { initLanguage, exposeApi } from "./language.js";
import { buildLanguageSwitcher } from "./switcher.js";
import {
  protectNonTranslatableContent,
  watchDynamicContent,
} from "./protect.js";
import { scheduleGoogleTranslate } from "./google.js";

/* Lingua e cookie subito, prima che lo script di Google venga caricato */
initLanguage();
exposeApi();

const caricaStile = () => {
  if (document.querySelector("link[data-traduzione]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = CSS_URL;
  link.dataset.traduzione = "1";
  document.head.appendChild(link);
};

function init() {
  caricaStile();
  protectNonTranslatableContent();
  buildLanguageSwitcher();
  watchDynamicContent();
  scheduleGoogleTranslate();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
