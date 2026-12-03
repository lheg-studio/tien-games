(function () {
  if (window.__tgTarjetaPremium) return;
  window.__tgTarjetaPremium = true;

  const css = document.createElement('style');
  css.textContent = `
  #tg-card-direct{margin-top:18px;color:#fff;font-family:Arial,sans-serif}
  #tg-card-open{width:100%;padding:16px;border:0;border-radius:12px;
    color:white;font-size:16px;font-weight:900;letter-spacing:1px;
    background:linear-gradient(110deg,#075bff,#813cff);
    box-shadow:0 5px 22px #174dff55;cursor:pointer}
  #tg-card-panel{display:none;margin-top:14px;padding:18px;
    background:linear-gradient(145deg,#101522,#080b12);
    border:1px solid #293650;border-radius:18px;
    box-shadow:0 12px 35px #0009;overflow:hidden}
  .tg-card-title{font-size:19px;font-weight:900;margin-bottom:5px}
  .tg-card-sub{font-size:12px;color:#9daac0;margin-bottom:17px}
  .tg-visual-card{height:175px;padding:19px;border-radius:16px;
    background:linear-gradient(125deg,#172d62,#1767c9 55%,#713fe0);
    box-shadow:0 12px 25px #0008;position:relative;
    box-sizing:border-box;overflow:hidden}
  .tg-visual-card:after{content:"";position:absolute;width:190px;height:190px;
    border:1px solid #ffffff25;border-radius:50%;right:-55px;top:55px}
  .tg-chip{width:36px;height:27px;border-radius:6px;
    background:linear-gradient(135deg,#eee,#a8b4c8);margin-top:15px}
  .tg-card-number{font-size:19px;letter-spacing:3px;margin-top:19px;
    font-weight:700}
  .tg-card-brand{position:absolute;right:18px;top:17px;
    font-weight:900;font-style:italic;font-size:18px}
  .tg-card-bottom{display:flex;justify-content:space-between;
    margin-top:10px;font-size:10px;letter-spacing:1px;color:#e4edff}
  .tg-methods{display:flex;gap:9px;margin:15px 0}
  .tg-method{flex:1;padding:12px;text-align:center;border-radius:10px;
    background:#151e2d;border:1px solid #293850;font-weight:900}
  .tg-demo-btn{width:100%;padding:14px;border:0;border-radius:10px;
    background:linear-gradient(100deg,#087bff,#6245ff);
    color:white;font-weight:900;font-size:14px;margin-top:9px;cursor:pointer}
  .tg-reject{background:#273044}
  .tg-disclaimer{font-size:11px;color:#aab5c8;text-align:center;
    line-height:1.5;margin-top:13px}
  .tg-result{display:none;padding:13px;margin-top:12px;border-radius:10px;
    background:#102c22;color:#7dffc0;text-align:center;font-weight:800}
  `;

  document.head.appendChild(css);

  function agregar() {
    const form = document.querySelector('#tg-order-form');
    const submit = document.querySelector('#tg-submit');
    if (!form || !submit || form.querySelector('#tg-card-direct')) return;

    const box = document.createElement('section');
    box.id = 'tg-card-direct';
    box.innerHTML = `
      <button type="button" id="tg-card-open">💳 PAGAR CON TARJETA</button>
      <div id="tg-card-panel">
        <div class="tg-card-title">TIEN GAMES PAY</div>
        <div class="tg-card-sub">Experiencia de pago · Modo demostración</div>
        <div class="tg-visual-card">
          <div class="tg-card-brand">TG PAY</div>
          <div class="tg-chip"></div>
          <div class="tg-card-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; 4242</div>
          <div class="tg-card-bottom">
            <span>TARJETA DE PRUEBA</span><span>DEMO</span>
          </div>
        </div>
        <div class="tg-methods">
          <div class="tg-method">VISA</div>
          <div class="tg-method">Mastercard</div>
        </div>
        <button type="button" class="tg-demo-btn" id="tg-card-approved">
          ✓ SIMULAR PAGO APROBADO
        </button>
        <button type="button" class="tg-demo-btn tg-reject" id="tg-card-rejected">
          ✕ SIMULAR PAGO RECHAZADO
        </button>
        <div class="tg-result" id="tg-card-result"></div>
        <div class="tg-disclaimer">
          DEMOSTRACIÓN VISUAL. No ingreses datos reales.<br>
          No se cobra dinero ni se confirma una recarga.
        </div>
      </div>
    `;

    submit.insertAdjacentElement('afterend', box);

    const panel = box.querySelector('#tg-card-panel');
    box.querySelector('#tg-card-open').onclick = () => {
      panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    };

    box.querySelector('#tg-card-approved').onclick = () => {
      const result = box.querySelector('#tg-card-result');
      result.style.display = 'block';
      result.style.background = '#102c22';
      result.style.color = '#7dffc0';
      result.textContent = '✓ PAGO DE PRUEBA APROBADO · SIN COBRO REAL';
    };

    box.querySelector('#tg-card-rejected').onclick = () => {
      const result = box.querySelector('#tg-card-result');
      result.style.display = 'block';
      result.style.background = '#351719';
      result.style.color = '#ffaaaa';
      result.textContent = '✕ PAGO DE PRUEBA RECHAZADO · SIN COBRO REAL';
    };
  }

  new MutationObserver(agregar).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  agregar();
})();
