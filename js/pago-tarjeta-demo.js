/* TIEN GAMES - demostracion visual de tarjeta dentro de Registrar pedido.
   No solicita datos reales, no procesa pagos ni modifica pedidos. */
(() => {
  if (window.__tgPagoTarjetaDemo) return;
  window.__tgPagoTarjetaDemo = true;

  const css = document.createElement('style');
  css.textContent = `
    .tg-card-demo-trigger{display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:13px;border:1px solid #6578b8;border-radius:10px;background:linear-gradient(110deg,#202b50,#111a32);color:#fff;font:inherit;font-weight:700;cursor:pointer}
    .tg-card-demo-panel{display:none;margin-top:13px;padding:15px;border:1px solid #39476e;border-radius:15px;background:#080d1d;color:#fff}
    .tg-card-demo-panel.is-open{display:block}
    .tg-card-demo-visual{padding:17px;border-radius:14px;background:linear-gradient(135deg,#243b70,#111827 65%,#36415d);box-shadow:0 8px 24px #0007;min-height:115px;box-sizing:border-box}
    .tg-card-demo-brand{display:flex;justify-content:space-between;align-items:center;font-weight:800;letter-spacing:.08em;font-size:12px}
    .tg-card-demo-number{margin:25px 0 14px;font-size:18px;letter-spacing:.13em}
    .tg-card-demo-foot{display:flex;justify-content:space-between;font-size:11px;color:#d7def4;text-transform:uppercase}
    .tg-card-demo-note{font-size:12px!important;color:#ffd98a!important;margin:12px 0!important}
    .tg-card-demo-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .tg-card-demo-actions button{margin:0!important;font-size:13px!important;padding:11px!important}
    .tg-card-demo-actions .tg-card-ok{background:#13794b!important}
    .tg-card-demo-actions .tg-card-no{background:#9d303d!important}
    .tg-card-demo-result{margin:12px 0 0!important;font-weight:700}
  `;
  document.head.appendChild(css);

  function install() {
    const form = document.querySelector('#tg-order-form');
    const submit = form?.querySelector('#tg-submit');
    if (!form || !submit || form.querySelector('.tg-card-demo-trigger') || form.querySelector('#tg-finish')) return;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'tg-card-demo-trigger';
    trigger.textContent = '💳 Pagar con tarjeta (ver demostración)';

    const panel = document.createElement('section');
    panel.className = 'tg-card-demo-panel';
    panel.setAttribute('aria-label', 'Demostración de pago con tarjeta');
    panel.innerHTML = `
      <div class="tg-card-demo-visual">
        <div class="tg-card-demo-brand"><span>TIEN GAMES</span><span>VISA · MASTERCARD</span></div>
        <div class="tg-card-demo-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; 4242</div>
        <div class="tg-card-demo-foot"><span>CLIENTE DE PRUEBA</span><span>MM/AA</span></div>
      </div>
      <p class="tg-card-demo-note">MODO DEMOSTRACIÓN: no ingreses datos reales. No se realiza ningún cobro ni recarga.</p>
      <div class="tg-card-demo-actions">
        <button type="button" class="tg-card-ok">Simular aprobado</button>
        <button type="button" class="tg-card-no">Simular rechazado</button>
      </div>
      <p class="tg-card-demo-result" aria-live="polite"></p>
    `;

    trigger.addEventListener('click', () => {
      panel.classList.toggle('is-open');
      trigger.textContent = panel.classList.contains('is-open') ? '💳 Ocultar demostración' : '💳 Pagar con tarjeta (ver demostración)';
    });
    panel.querySelector('.tg-card-ok').addEventListener('click', () => {
      panel.querySelector('.tg-card-demo-result').textContent = '✓ Pago de prueba aprobado. Esto NO es un pago real y el pedido no fue cobrado.';
      panel.querySelector('.tg-card-demo-result').style.color = '#83e5ae';
    });
    panel.querySelector('.tg-card-no').addEventListener('click', () => {
      panel.querySelector('.tg-card-demo-result').textContent = '✕ Pago de prueba rechazado. No se realizó ningún cobro.';
      panel.querySelector('.tg-card-demo-result').style.color = '#ff9292';
    });

    submit.insertAdjacentElement('afterend', trigger);
    trigger.insertAdjacentElement('afterend', panel);
  }

  install();
  const observer = new MutationObserver(install);
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 15000);
})();
