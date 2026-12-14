(() => {
  const markup = `
    <div class="tg-loader-content">
      <div class="tg-loader-ring" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>
      <div class="tg-loader-brand">TIEN <span>GAMES</span></div>
      <div class="tg-loader-caption">CARGANDO EXPERIENCIA</div>
    </div>
  `;

  let loader = document.getElementById("groupLnSplash");

  if (!loader) {
    loader = document.createElement("div");
    loader.id = "tg-loader";
    loader.setAttribute("role", "status");
    loader.setAttribute("aria-label", "Cargando TIEN GAMES");
    document.body.prepend(loader);
  }

  loader.innerHTML = markup;

  let hidden = false;

  function hideLoader() {
    if (hidden) return;
    hidden = true;
    loader.classList.add("tg-loader-out");
    setTimeout(() => loader.remove(), 600);
  }

  window.addEventListener("load", () => {
    const elapsed = Date.now() - started;
    setTimeout(hideLoader, Math.max(0, 700 - elapsed));
  }, { once: true });

  const started = Date.now();

  // Protección: nunca dejar la pantalla bloqueada.
  setTimeout(hideLoader, 5000);
})();
