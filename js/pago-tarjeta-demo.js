(function () {
  if (window.__tgPagoDespuesPedido) return;
  window.__tgPagoDespuesPedido = true;

  const style = document.createElement("style");
  style.textContent = `
  .tg-pay-demo {
    margin:18px 0;
    padding:20px;
    border-radius:18px;
    background:linear-gradient(145deg,#101a30,#080d18);
    border:1px solid #28436e;
    color:white;
    font-family:Arial,sans-serif;
    box-shadow:0 12px 35px #0008;
  }
  .tg-pay-head{text-align:center;margin-bottom:18px}
  .tg-pay-head h2{margin:0;color:#fff;font-size:22px}
  .tg-pay-head p{font-size:12px;color:#aab8d0}
  .tg-pay-logos{display:flex;gap:10px;margin:15px 0}
  .tg-pay-logos span{
    flex:1;text-align:center;padding:12px;
    background:#192944;border:1px solid #304568;
    border-radius:9px;font-weight:900;font-size:17px
  }
  .tg-pay-demo label{
    display:block;margin:13px 0 6px;
    color:#dce7ff;font-size:13px
  }
  .tg-pay-demo input{
    width:100%;box-sizing:border-box;padding:14px;
    border-radius:10px;border:1px solid #344968;
    background:#080f1e;color:white;font-size:15px;
    outline:none
  }
  .tg-pay-demo input:focus{border-color:#3688ff}
  .tg-pay-row{display:flex;gap:10px}
  .tg-pay-row>div{flex:1;min-width:0}
  .tg-pay-button{
    width:100%;padding:15px;margin-top:17px;
    border:0;border-radius:11px;
    background:linear-gradient(100deg,#087bff,#7042ff);
    color:white;font-size:15px;font-weight:900;
  }
  .tg-pay-reject{background:#343d50}
  .tg-pay-note{
    font-size:11px;line-height:1.5;
    color:#aab8d0;text-align:center;margin-top:14px
  }
  .tg-pay-result{
    display:none;margin-top:14px;padding:14px;
    border-radius:10px;text-align:center;font-weight:bold
  }
  `;

  document.head.appendChild(style);

  function mostrarPago() {
    const form = document.querySelector("#tg-order-form");
    if (!form) return;

    const success = form.querySelector(".tg-order-success");
    if (!success || form.querySelector(".tg-pay-demo")) return;

    const panel = document.createElement("section");
    panel.className = "tg-pay-demo";

    panel.innerHTML = `
      <div class="tg-pay-head">
        <h2>💳 TIEN GAMES PAY</h2>
        <p>Continuá con tu pago de demostración</p>
      </div>

      <div class="tg-pay-logos">
        <span>VISA</span>
        <span>Mastercard</span>
      </div>

      <label>Nombre del titular</label>
      <input id="tg-pay-name" placeholder="CLIENTE DEMO"
        autocomplete="off">

      <label>Número de tarjeta de prueba</label>
      <input id="tg-pay-number" placeholder="4242 4242 4242 4242"
        inputmode="numeric" maxlength="19" autocomplete="off">

      <div class="tg-pay-row">
        <div>
          <label>Vencimiento</label>
          <input id="tg-pay-exp" placeholder="12/30"
            maxlength="5" autocomplete="off">
        </div>
        <div>
          <label>CVV de prueba</label>
          <input id="tg-pay-cvv" placeholder="123"
            inputmode="numeric" maxlength="4" autocomplete="off">
        </div>
      </div>

      <button type="button" class="tg-pay-button" id="tg-pay-ok">
        🔒 SIMULAR PAGO
      </button>

      <button type="button"
        class="tg-pay-button tg-pay-reject" id="tg-pay-no">
        SIMULAR PAGO RECHAZADO
      </button>

      <div class="tg-pay-result" id="tg-pay-result"></div>

      <div class="tg-pay-note">
        ⚠️ MODO DEMOSTRACIÓN.<br>
        Usá exclusivamente datos ficticios de prueba.
        No ingreses tarjetas reales.<br>
        Los datos no se envían ni se guardan.
        No se realiza ningún cobro ni recarga.
      </div>
    `;

    success.insertAdjacentElement("afterend", panel);

    const result = panel.querySelector("#tg-pay-result");

    panel.querySelector("#tg-pay-ok").onclick = function () {
      const name = panel.querySelector("#tg-pay-name").value.trim();
      const number = panel.querySelector("#tg-pay-number").value.replace(/\D/g, "");
      const exp = panel.querySelector("#tg-pay-exp").value.trim();
      const cvv = panel.querySelector("#tg-pay-cvv").value.trim();

      if (!name || number.length !== 16 ||
          !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) ||
          !/^\d{3,4}$/.test(cvv)) {
        result.style.display = "block";
        result.style.background = "#3a2020";
        result.style.color = "#ffaaaa";
        result.textContent = "Completá los campos con datos ficticios de prueba.";
        return;
      }

      result.style.display = "block";
      result.style.background = "#103524";
      result.style.color = "#80ffc0";
      result.textContent = "✓ PAGO DE PRUEBA APROBADO · NO SE REALIZÓ NINGÚN COBRO.";

      panel.querySelectorAll("input").forEach(input => input.value = "");
    };

    panel.querySelector("#tg-pay-no").onclick = function () {
      result.style.display = "block";
      result.style.background = "#3a2020";
      result.style.color = "#ffaaaa";
      result.textContent = "✕ PAGO DE PRUEBA RECHAZADO · SIN COBRO REAL.";
      panel.querySelectorAll("input").forEach(input => input.value = "");
    };
  }

  new MutationObserver(mostrarPago).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  mostrarPago();
})();
