(function () {
  if (window.__tgTarjetaDirecta) return;
  window.__tgTarjetaDirecta = true;

  function agregarBoton() {
    const form = document.querySelector('#tg-order-form');
    const submit = document.querySelector('#tg-submit');

    if (!form || !submit || document.querySelector('#tg-card-direct')) return;

    const box = document.createElement('div');
    box.id = 'tg-card-direct';
    box.style.cssText = 'margin-top:14px;padding:15px;border:1px solid #555;border-radius:12px;background:#151515;color:white;text-align:center';

    box.innerHTML = `
      <button type="button" id="tg-card-btn"
        style="width:100%;padding:14px;background:#1769ff;color:white;border:0;border-radius:9px;font-weight:bold;font-size:16px">
        💳 PAGAR CON TARJETA
      </button>
      <p id="tg-card-msg" style="font-size:13px;margin-top:12px">
        DEMOSTRACIÓN · No se realizará ningún cobro.
      </p>
    `;

    submit.insertAdjacentElement('afterend', box);

    document.querySelector('#tg-card-btn').onclick = function () {
      document.querySelector('#tg-card-msg').textContent =
        '✅ PAGO DE PRUEBA APROBADO · No se cobró dinero ni se realizó ninguna recarga.';
    };
  }

  new MutationObserver(agregarBoton).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  agregarBoton();
})();
