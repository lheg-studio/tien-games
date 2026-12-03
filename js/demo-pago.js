/* TIEN GAMES · DEMO VISUAL DE PAGO CON TARJETA
   Simulación local: no procesa pagos, no guarda ni envía datos bancarios. */
(() => {
  if (window.__tgDemoPagoLoaded) return;
  window.__tgDemoPagoLoaded = true;
  const style = document.createElement("style");
  style.textContent = ".tg-demo-btn{display:block;width:100%;margin-top:9px;padding:11px;border:1px solid #36cfff88;border-radius:10px;background:linear-gradient(110deg,#142c48,#18204a);color:#eafaff;font-weight:900;cursor:pointer}.tg-pay-overlay{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:16px;background:#02040ddd;backdrop-filter:blur(12px)}.tg-pay-modal{width:min(100%,480px);max-height:92vh;overflow:auto;padding:22px;border:1px solid #2b8cc5;border-radius:22px;background:linear-gradient(145deg,#121b32,#080d1b);box-shadow:0 20px 80px #000b;color:#fff;font-family:system-ui,Arial,sans-serif}.tg-pay-head,.tg-pay-line,.tg-pay-card-foot{display:flex;justify-content:space-between;align-items:center;gap:12px}.tg-pay-head h2{margin:0;font-size:1.25rem}.tg-pay-close{border:0;background:#ffffff16;color:#fff;border-radius:9px;padding:8px 11px}.tg-pay-tag{display:inline-block;margin:12px 0 4px;padding:5px 9px;border-radius:30px;background:#5b3b0c;color:#ffd36b;font-size:.7rem;font-weight:1000;letter-spacing:1px}.tg-pay-card{margin:12px 0 18px;padding:18px;border:1px solid #8edcff66;border-radius:17px;background:linear-gradient(125deg,#143b65,#25215c 60%,#111a35)}.tg-pay-card small{color:#c5eaff}.tg-pay-number{display:block;margin:20px 0 14px;font-size:1.2rem;letter-spacing:2px}.tg-pay-card-foot{font-size:.78rem}.tg-pay-summary{padding:13px;border:1px solid #ffffff1b;border-radius:13px;background:#ffffff08;margin:12px 0}.tg-pay-line{margin:7px 0;color:#c6d5ec;font-size:.92rem}.tg-pay-line strong{text-align:right;color:#fff}.tg-pay-note{font-size:.78rem;line-height:1.5;color:#aabbd4}.tg-pay-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:16px}.tg-pay-actions button,.tg-pay-result button{border:0;border-radius:10px;padding:12px 8px;color:#fff;font-weight:900;cursor:pointer}.tg-pay-ok{background:linear-gradient(110deg,#078b64,#16b981)}.tg-pay-no{background:linear-gradient(110deg,#9c263b,#e34c61)}.tg-pay-result{text-align:center;padding:20px 8px}.tg-pay-result b{display:block;font-size:1.2rem;margin:8px}@media(max-width:380px){.tg-pay-modal{padding:16px}.tg-pay-actions{grid-template-columns:1fr}.tg-pay-number{font-size:1rem}}";
  document.head.appendChild(style);
  const esc = s => String(s || "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function openDemo(pack) {
    const product = (pack.querySelector("span")?.textContent || "Producto digital").trim();
    const price = (pack.querySelector("b")?.textContent || "Consultar").trim();
    const overlay = document.createElement("div");
    overlay.className = "tg-pay-overlay";
    overlay.innerHTML = '<section class="tg-pay-modal" role="dialog" aria-modal="true" aria-label="Demostración de pago"><div class="tg-pay-head"><h2>💳 Pago con tarjeta</h2><button class="tg-pay-close" type="button">✕</button></div><span class="tg-pay-tag">MODO DEMOSTRACIÓN · SIN COBRO</span><div class="tg-pay-card"><div style="display:flex;justify-content:space-between"><b>TIEN GAMES</b><span style="font-size:1.5rem">💳</span></div><small>TARJETA DE PRUEBA</small><strong class="tg-pay-number">••••  ••••  ••••  4242</strong><div class="tg-pay-card-foot"><span>TITULAR<br><b>CLIENTE DEMO</b></span><span>VENCE<br><b>12/30</b></span><span>CVV<br><b>•••</b></span></div></div><div class="tg-pay-summary"><div class="tg-pay-line"><span>Producto</span><strong>'+esc(product)+'</strong></div><div class="tg-pay-line"><span>Importe</span><strong>'+esc(price)+'</strong></div><div class="tg-pay-line"><span>Método</span><strong>Crédito / Débito</strong></div></div><p class="tg-pay-note">Esta pantalla es una prueba visual. Usa únicamente datos ficticios: no escribas datos de tu tarjeta real. No se realiza ningún cobro ni se crea una recarga.</p><div class="tg-pay-actions"><button class="tg-pay-ok" type="button">✓ Simular aprobado</button><button class="tg-pay-no" type="button">✕ Simular rechazado</button></div></section>';
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector(".tg-pay-close").addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
    overlay.querySelector(".tg-pay-ok").addEventListener("click", () => result(true));
    overlay.querySelector(".tg-pay-no").addEventListener("click", () => result(false));
    function result(ok) {
      const modal = overlay.querySelector(".tg-pay-modal");
      modal.innerHTML = '<div class="tg-pay-result"><div style="font-size:3.2rem">'+(ok ? "✅" : "❌")+'</div><b>'+(ok ? "Pago de demostración aprobado" : "Pago de demostración rechazado")+'</b><p style="color:#c5d4e9;line-height:1.6">'+(ok ? "Así se vería la confirmación cuando una pasarela real apruebe el pago." : "Así se vería un rechazo. El cliente podría intentar otro método.")+'</p><span class="tg-pay-tag">SIMULACIÓN · NO ES UN PAGO REAL</span><button class="tg-pay-ok" type="button" style="display:block;width:100%;margin-top:18px">Cerrar demostración</button></div>';
      modal.querySelector("button").addEventListener("click", close);
    }
  }
  function addButtons() {
    document.querySelectorAll(".pack").forEach(pack => {
      if (pack.querySelector(".tg-demo-btn")) return;
      const button = document.createElement("button");
      button.type = "button"; button.className = "tg-demo-btn";
      button.textContent = "💳 Probar pago con tarjeta";
      button.addEventListener("click", () => openDemo(pack));
      pack.appendChild(button);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons);
  else addButtons();
})();
