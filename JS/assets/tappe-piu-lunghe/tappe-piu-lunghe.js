// ============================================================
// tappe-piu-lunghe.js — Podio e classifica delle uscite più lunghe
//
// Logica condivisa fra due contesti:
//   - pagina di un singolo periodo (es. Estate/2025.html): le uscite
//     di quell'anno soltanto, etichettate solo con la data;
//   - pagina generale di una stagione (es. Estate.html): le uscite
//     di TUTTI gli anni di quella stagione messe insieme, etichettate
//     con data e anno (altrimenti "29 Giugno" da solo sarebbe
//     ambiguo fra un anno e l'altro).
//
// Chi chiama questo file prepara le righe già uniformi:
//   { nome, href (o null), etichetta, distance, dataOrdine }
// "href" viene letto da "place" (testo semplice o link al percorso)
// con analizzaLuogo(): se manca, la riga resta non cliccabile.
// "dataOrdine" è opzionale (numero tipo aaaammgg, es. 20240316): a
// parità di distance decide la parità nello stesso verso della
// classifica — dal più al meno pedalato vince la data più vecchia,
// dal meno al più pedalato vince (cioè conta come "più corta") la
// data più recente. Se manca, le righe pari restano nell'ordine in
// cui sono arrivate, come sempre.
//
// Dipendenze: js/utils.js (formatItalianNumber, formatNumber)
// ============================================================
// (diviso nei file: tappe-piu-lunghe.js, podio.js, lista.js, ordine.js)

// Spazio condiviso fra le parti di tappe-piu-lunghe.js.
const mTappePiuLunghe = {};

window.TappePiuLunghe = window.TappePiuLunghe || {};

((T) => {
  "use strict";

  mTappePiuLunghe.MEDAGLIE = ["🥇", "🥈", "🥉"];

  // "place" nel JSON è già HTML, in quattro forme possibili:
  //   1. solo testo                       "Cisterna"
  //   2. testo + bandierina               "Dobrovo <img .../Slovenia.png>"
  //      (le uscite che sconfinano in Slovenia o Austria)
  //   3. un link al percorso              "<a href=...>Nome</a>"
  //   4. un nome + PIÙ link separati      "Udine <br><a>andata</a><br><a>ritorno</a>"
  //      (andata e ritorno tracciate come due percorsi diversi)
  //
  // Il caso 4 è quello delicato: senza distinguerlo, si prende il
  // primo link e si scambia la sua etichetta ("andata") per il nome
  // del posto, perdendo sia il nome vero ("Udine") sia il secondo
  // link ("ritorno"). Qui si contano i link: se sono 2 o più, il nome
  // è il testo che resta togliendo i link (e gli eventuali <br> usati
  // solo per andare a capo), e i link diventano un piccolo gruppo a
  // parte da mostrare insieme nella stessa riga/scheda.
  //
  // Si usa innerHTML (non textContent) per il nome apposta: textContent
  // butterebbe via anche le bandierine insieme al resto dell'HTML. Il
  // <div> di appoggio non viene mai inserito nella pagina, serve solo
  // a farsi leggere il contenuto dal browser senza un'espressione
  // regolare.
  T.analizzaLuogo = (luogoHtml) => {
    const appoggio = document.createElement("div");
    appoggio.innerHTML = luogoHtml;
    const link = appoggio.querySelectorAll("a[href]");

    if (link.length >= 2) {
      const senzaLink = appoggio.cloneNode(true);
      Array.prototype.forEach.call(senzaLink.querySelectorAll("a"), (a) => {
        a.remove();
      });
      Array.prototype.forEach.call(senzaLink.querySelectorAll("br"), (br) => {
        br.remove();
      });
      const nomePostoTesto = (senzaLink.textContent || "").trim();
      return {
        nome: senzaLink.innerHTML.trim() || nomePostoTesto,
        nomeTesto: nomePostoTesto,
        href: null,
        linkMultipli: Array.prototype.map.call(link, (a) => ({
          testo: (a.textContent || "").trim(),
          href: a.getAttribute("href"),
        })),
      };
    }

    const contenitoreNome = link[0] || appoggio;
    return {
      nome: contenitoreNome.innerHTML,
      nomeTesto: (contenitoreNome.textContent || "").trim(),
      href: link[0] ? link[0].getAttribute("href") : null,
      linkMultipli: null,
    };
  };

  // Il gruppo di link "andata / ritorno" (o simili), sempre nella
  // stessa riga/scheda del nome del posto, mai come righe separate.
  mTappePiuLunghe.creaLinkMultipli = (linkMultipli) => {
    if (!linkMultipli || !linkMultipli.length) return "";
    return (
      '<span class="tappa-link-multipli">' +
      linkMultipli
        .map(
          (l) =>
            '<a href="' +
            l.href +
            '" target="_blank" rel="noopener">' +
            l.testo +
            "</a>",
        )
        .join("") +
      "</span>"
    );
  };

  // Esposta pubblicamente: la riusa anche calcolo_km_media_periodi.js
  // per dare la stessa veste a pillola ai link "andata/ritorno" nella
  // tabella cronologica di ogni periodo (prima erano due <a> di testo
  // semplice, uno sotto l'altro, senza stile).
  T.creaLinkMultipli = mTappePiuLunghe.creaLinkMultipli;
})(window.TappePiuLunghe);
