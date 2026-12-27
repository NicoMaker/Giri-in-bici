// avvio.js — continua stato.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  CM.avviaVistaPeriodi = async () => {
    const ctx = {};
    mVistaPeriodi.avviaVistaPeriodiParte1(ctx);
    await mVistaPeriodi.avviaVistaPeriodiParte2(ctx);
  };
})(window.ClassificaMesi);
