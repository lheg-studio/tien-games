(async function () {
  "use strict";

  const db = window.tgSupabase;
  if (!db) return;

  const STYLE_ID = "tg-interstitial-style";

  function instalarEstilos() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .tg-ads-wrap {
        max-width:1200px;
        margin:25px auto;
        padding:20px;
        border:1px solid #174b72;
        border-radius:20px;
        background:linear-gradient(145deg,#101c35,#07101f);
      }

      .tg-ads-title {
        color:#35c9ff;
        font-size:21px;
        font-weight:950;
        margin-bottom:16px;
      }

      .tg-ads-grid {
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
        gap:16px;
      }

      .tg-ad-card {
        overflow:hidden;
        border:1px solid #174b72;
        border-radius:17px;
        background:#0b1528;
        box-shadow:0 0 20px #00aaff18;
      }

      .tg-ad-img {
        display:block;
        width:100%;
        max-height:180px;
        object-fit:cover;
      }

      .tg-ad-copy {
        padding:17px;
      }

      .tg-ad-copy h3 {
        color:white;
        margin:9px 0;
      }

      .tg-ad-copy p {
        color:#b8c7dc;
        font-size:14px;
        line-height:1.6;
      }

      .tg-ad-button {
        display:inline-block;
        margin-top:10px;
        padding:11px 17px;
        border-radius:10px;
        background:linear-gradient(90deg,#078bd0,#16c8ed);
        color:white;
        text-decoration:none;
        font-weight:900;
      }

      .tg-interstitial {
        position:fixed;
        inset:0;
        z-index:999999;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:18px;
        background:rgba(2,5,15,.97);
        backdrop-filter:blur(15px);
        animation:tg-ad-fade .3s ease;
      }

      .tg-interstitial-box {
        position:relative;
        width:100%;
        max-width:460px;
        padding:28px 22px;
        text-align:center;
        border:1px solid #19cfff;
        border-radius:23px;
        background:
          radial-gradient(circle at top,#123c65,#0b1428 65%);
        box-shadow:0 0 50px #00aaff35;
        color:white;
        animation:tg-ad-up .4s ease;
      }

      .tg-interstitial-label {
        display:inline-block;
        padding:6px 12px;
        border:1px solid #168cc5;
        border-radius:30px;
        color:#50d8ff;
        font-size:11px;
        font-weight:950;
        letter-spacing:2px;
      }

      .tg-interstitial h2 {
        margin:17px 0 10px;
        color:#45d7ff;
        font-size:27px;
      }

      .tg-interstitial p {
        color:#d0dcec;
        line-height:1.6;
      }

      .tg-interstitial img {
        width:100%;
        max-height:210px;
        object-fit:cover;
        border-radius:14px;
        margin-top:15px;
      }

      .tg-ad-countdown {
        margin:20px auto;
        color:#9eb6d5;
        font-size:13px;
        font-weight:800;
      }

      .tg-ad-skip {
        width:100%;
        padding:14px;
        border:0;
        border-radius:11px;
        background:linear-gradient(90deg,#087fc4,#13c6e9);
        color:white;
        font-size:14px;
        font-weight:950;
        cursor:pointer;
      }

      .tg-ad-skip:disabled {
        opacity:.45;
        cursor:not-allowed;
      }

      .tg-ad-destination {
        display:block;
        margin-top:12px;
        color:#48d5ff;
        font-weight:900;
        text-decoration:none;
      }

      @keyframes tg-ad-fade {
        from {opacity:0}
        to {opacity:1}
      }

      @keyframes tg-ad-up {
        from {opacity:0;transform:translateY(20px) scale(.97)}
        to {opacity:1;transform:translateY(0) scale(1)}
      }

      @media(max-width:500px) {
        .tg-interstitial-box {padding:23px 17px}
        .tg-interstitial h2 {font-size:23px}
      }
    `;
    document.head.appendChild(style);
  }

  function urlSegura(value) {
    try {
      const url = new URL(value || "index.html", location.href);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return "index.html";
      }
      return url.href;
    } catch {
      return "index.html";
    }
  }

  async function tienePrime() {
    try {
      const { data: sessionData } = await db.auth.getSession();
      const user = sessionData?.session?.user;

      if (!user) return false;

      const { data, error } = await db
        .from("prime_suscripciones")
        .select("vence_en")
        .eq("user_id", user.id)
        .eq("estado", "activa");

      if (error) {
        console.warn("No se pudo verificar PRIME:", error);
        return false;
      }

      return (data || []).some(s =>
        !s.vence_en || new Date(s.vence_en).getTime() > Date.now()
      );
    } catch (error) {
      console.warn("Error verificando PRIME:", error);
      return false;
    }
  }

  async function obtenerAnuncios() {
    try {
      const { data, error } = await db
        .from("anuncios_internos")
        .select("titulo,descripcion,imagen_url,boton_texto,boton_url")
        .eq("activo", true)
        .order("orden", { ascending: true })
        .limit(8);

      if (error) {
        console.warn("No se pudieron cargar los anuncios:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.warn(error);
      return [];
    }
  }

  function crearPromociones(anuncios) {
    const main = document.querySelector("main");
    if (!main || document.querySelector(".tg-ads-wrap")) return;

    const section = document.createElement("section");
    section.className = "tg-ads-wrap";

    const heading = document.createElement("div");
    heading.className = "tg-ads-title";
    heading.textContent = "📢 PROMOCIONES TIEN GAMES";

    const grid = document.createElement("div");
    grid.className = "tg-ads-grid";

    const lista = anuncios.length ? anuncios : [
      {
        titulo: "🎮 RECARGÁ TUS JUEGOS",
        descripcion: "Encontrá paquetes y recargas para tus juegos favoritos.",
        boton_texto: "VER JUEGOS",
        boton_url: "index.html#juegos"
      },
      {
        titulo: "💎 DESCUBRÍ TIEN PRIME",
        descripcion: "Conocé las membresías y disfrutá de una experiencia sin anuncios.",
        boton_texto: "CONOCER PRIME",
        boton_url: "prime.html"
      }
    ];

    lista.forEach(ad => {
      const card = document.createElement("article");
      card.className = "tg-ad-card";

      if (ad.imagen_url) {
        const img = document.createElement("img");
        img.className = "tg-ad-img";
        img.src = urlSegura(ad.imagen_url);
        img.alt = ad.titulo || "Promoción TIEN GAMES";
        img.loading = "lazy";
        card.appendChild(img);
      }

      const copy = document.createElement("div");
      copy.className = "tg-ad-copy";

      const title = document.createElement("h3");
      title.textContent = ad.titulo || "Promoción";

      const description = document.createElement("p");
      description.textContent = ad.descripcion || "";

      const link = document.createElement("a");
      link.className = "tg-ad-button";
      link.textContent = ad.boton_texto || "VER MÁS";
      link.href = urlSegura(ad.boton_url);

      copy.append(title, description, link);
      card.appendChild(copy);
      grid.appendChild(card);
    });

    section.append(heading, grid);
    main.prepend(section);
  }

  function mostrarInterstitial(anuncios) {
    if (!anuncios.length) {
      anuncios = [{
        titulo: "💎 CONOCÉ TIEN PRIME",
        descripcion: "Pasate a PRIME y disfrutá de TIEN GAMES sin anuncios.",
        boton_texto: "VER MEMBRESÍAS",
        boton_url: "prime.html"
      }];
    }

    const ad = anuncios[Math.floor(Math.random() * anuncios.length)];

    const overlay = document.createElement("div");
    overlay.className = "tg-interstitial";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Anuncio TIEN GAMES");

    const box = document.createElement("div");
    box.className = "tg-interstitial-box";

    const label = document.createElement("span");
    label.className = "tg-interstitial-label";
    label.textContent = "TIEN GAMES PRESENTA";

    const title = document.createElement("h2");
    title.textContent = ad.titulo || "PROMOCIÓN";

    const description = document.createElement("p");
    description.textContent = ad.descripcion || "";

    box.append(label, title, description);

    if (ad.imagen_url) {
      const img = document.createElement("img");
      img.src = urlSegura(ad.imagen_url);
      img.alt = ad.titulo || "Anuncio";
      box.appendChild(img);
    }

    const countdown = document.createElement("div");
    countdown.className = "tg-ad-countdown";
    countdown.textContent = "Podrás omitir este anuncio en 5 segundos.";

    const skip = document.createElement("button");
    skip.className = "tg-ad-skip";
    skip.type = "button";
    skip.disabled = true;
    skip.textContent = "ESPERÁ 5 SEGUNDOS";

    const destination = document.createElement("a");
    destination.className = "tg-ad-destination";
    destination.href = urlSegura(ad.boton_url);
    destination.textContent = ad.boton_texto || "VER PROMOCIÓN";

    box.append(countdown, skip, destination);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    document.body.style.overflow = "hidden";

    let seconds = 5;

    const timer = setInterval(() => {
      seconds--;

      if (seconds <= 0) {
        clearInterval(timer);
        countdown.textContent = "Ya podés continuar.";
        skip.disabled = false;
        skip.textContent = "⏭ OMITIR ANUNCIO";
      } else {
        countdown.textContent =
          "Podrás omitir este anuncio en " + seconds + " segundos.";
        skip.textContent = "ESPERÁ " + seconds + " SEGUNDOS";
      }
    }, 1000);

    function cerrar() {
      clearInterval(timer);
      overlay.remove();
      document.body.style.overflow = "";
    }

    skip.addEventListener("click", () => {
      if (!skip.disabled) cerrar();
    });

    destination.addEventListener("click", () => {
      sessionStorage.setItem("tg_ad_last", String(Date.now()));
    });
  }

  function prepararNavegacion() {
    document.addEventListener("click", event => {
      const link = event.target.closest("a[href]");
      if (!link) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;

      try {
        const destination = new URL(link.href, location.href);

        if (destination.origin !== location.origin) return;
        if (destination.pathname === location.pathname &&
            destination.hash) return;

        sessionStorage.setItem("tg_ad_navigation", "1");
      } catch {}
    }, true);
  }

  try {
    instalarEstilos();
    prepararNavegacion();

    const prime = await tienePrime();
    if (prime) return;

    const anuncios = await obtenerAnuncios();
    crearPromociones(anuncios);

    const vieneDeNavegacion =
      sessionStorage.getItem("tg_ad_navigation") === "1";

    sessionStorage.removeItem("tg_ad_navigation");

    const ultimaVez = Number(
      sessionStorage.getItem("tg_ad_last") || 0
    );

    const intervalo = 2 * 60 * 1000;
    const puedeMostrar = Date.now() - ultimaVez >= intervalo;

    if (vieneDeNavegacion && puedeMostrar) {
      sessionStorage.setItem("tg_ad_last", String(Date.now()));

      setTimeout(() => {
        mostrarInterstitial(anuncios);
      }, 450);
    }

  } catch (error) {
    console.error("Error en anuncios TIEN GAMES:", error);
  }
})();
