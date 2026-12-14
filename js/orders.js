(() => {
  const db = window.tgSupabase;
  const game = document.body.dataset.game;
  const whatsapp = "595986113175";

  const games = {
    "free-fire": "FREE FIRE",
    "blood-strike": "BLOOD STRIKE",
    "pubg-mobile": "PUBG MOBILE",
    "roblox": "ROBLOX"
  };

  if (!db || !games[game]) return;

  const STORAGE = "tg_cart_v2";
  const money = n => "Gs. " + Number(n || 0).toLocaleString("es-PY");
  const escapeHTML = s => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  let cart = [];
  let primeDiscount = {plan:"",percent:0};

  async function cargarDescuentoPrime(){
    try{
      const {data:{user}} = await db.auth.getUser();
      if(!user)return;

      const {data,error} = await db.from("prime_suscripciones")
        .select("plan,estado,vence_en,created_at")
        .eq("user_id",user.id)
        .eq("estado","activa")
        .order("created_at",{ascending:false})
        .limit(10);

      if(error)throw error;

      const sub=(data||[]).find(x=>
        !x.vence_en || new Date(x.vence_en)>new Date()
      );

      const porcentajes={
        PRIME:3,
        PRIME_PLUS:5,
        PRIME_ELITE:7
      };

      if(sub && porcentajes[sub.plan]){
        primeDiscount={
          plan:sub.plan,
          percent:porcentajes[sub.plan]
        };
      }
    }catch(e){
      console.warn("No se pudo verificar PRIME:",e);
    }
  }
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE) || "[]");
  } catch {
    cart = [];
  }

  if (!Array.isArray(cart)) cart = [];

  const units = () => cart.reduce((s, x) => s + x.qty, 0);
  const total = () => cart.reduce((s, x) => s + x.price * x.qty, 0);

  function save() {
    localStorage.setItem(STORAGE, JSON.stringify(cart));
    render();
  }

  const style = document.createElement("style");
  style.textContent = `
    #tg-cart-fab {
      position:fixed;right:16px;bottom:18px;z-index:9998;
      border:0;border-radius:40px;padding:14px 18px;
      background:linear-gradient(120deg,#1769ff,#7b3cff);
      color:white;font-weight:900;box-shadow:0 8px 30px #0008;
      cursor:pointer
    }
    #tg-cart-fab b {
      background:white;color:#14234a;border-radius:20px;
      padding:2px 7px
    }
    #tg-cart-ui {
      position:fixed;inset:0;z-index:100000;display:none;
      align-items:center;justify-content:center;padding:14px;
      background:#030614ed;backdrop-filter:blur(8px);
      color:white;font-family:system-ui
    }
    #tg-cart-ui.on {display:flex}
    #tg-cart-box {
      width:100%;max-width:560px;max-height:92vh;overflow:auto;
      box-sizing:border-box;background:#0d1430;
      border:1px solid #334575;border-radius:22px;padding:18px
    }
    #tg-cart-box h2 {margin:0 0 8px}
    #tg-cart-box input {
      box-sizing:border-box;width:100%;padding:12px;
      background:#080d20;border:1px solid #35446d;
      border-radius:10px;color:white;margin:5px 0 10px
    }
    #tg-cart-box button {
      border:0;border-radius:10px;padding:10px 14px;
      background:#236dff;color:white;font-weight:800;cursor:pointer
    }
    #tg-cart-box button:disabled {opacity:.5}
    #tg-cart-box .muted {color:#aab8d8}
    .tg-cart-row {
      border:1px solid #29395f;background:#111b3b;
      border-radius:13px;padding:12px;margin:9px 0
    }
    .tg-cart-row small {display:block;color:#aab8d8}
    .tg-cart-total {
      display:flex;justify-content:space-between;
      font-size:19px;font-weight:900;padding:12px 0;
      border-top:1px solid #34436d
    }
    .tg-cart-player {border-top:1px solid #34436d;padding-top:8px;margin-top:8px}
    #tg-cart-msg {color:#8ee6b1;min-height:20px}
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.id = "tg-cart-fab";
  fab.innerHTML = "🛒 Mi carrito <b>0</b>";
  document.body.appendChild(fab);

  const ui = document.createElement("div");
  ui.id = "tg-cart-ui";
  ui.innerHTML = `
    <section id="tg-cart-box">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <div>
          <h2>Tu carrito</h2>
          <span class="muted">Todos tus juegos en un solo pedido</span>
        </div>
        <button id="tg-close">✕</button>
      </div>

      <div id="tg-cart-items"></div>
      <div id="tg-cart-total"></div>

      <div id="tg-checkout" hidden>
        <h3>Datos del pedido</h3>
        <label>Nombre
          <input id="tg-name" maxlength="100" placeholder="Tu nombre">
        </label>
        <label>WhatsApp / contacto
          <input id="tg-contact" maxlength="40" placeholder="Tu número">
        </label>
        <div id="tg-player-fields"></div>
        <p class="muted">
          Cada unidad suma 1 crédito de ruleta y el carrito agrega
          1 extra. Se acreditan al entregar el pedido y solo a
          cuentas registradas.
        </p>
      </div>

      <p id="tg-cart-msg"></p>

      <button id="tg-next">Continuar</button>
      <button id="tg-send" hidden>Confirmar pedido</button>
      <button id="tg-back" hidden style="background:#293653">Volver</button>
    </section>
  `;
  document.body.appendChild(ui);

  const items = ui.querySelector("#tg-cart-items");
  const totalBox = ui.querySelector("#tg-cart-total");
  const checkout = ui.querySelector("#tg-checkout");
  const players = ui.querySelector("#tg-player-fields");
  const msg = ui.querySelector("#tg-cart-msg");

  function render() {
    fab.querySelector("b").textContent = units();

    items.innerHTML = cart.length
      ? cart.map((x, i) => `
        <div class="tg-cart-row">
          <b>${escapeHTML(x.name)}</b>
          <small>${escapeHTML(x.game)} · ${money(x.price)} c/u</small>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
            <b>${money(x.price * x.qty)}</b>
            <span>
              <button data-dec="${i}">−</button>
              ${x.qty}
              <button data-inc="${i}">+</button>
              <button data-del="${i}" style="background:#8d2946">×</button>
            </span>
          </div>
        </div>
      `).join("")
      : '<p class="muted">Tu carrito está vacío.</p>';

    const subtotal=total();
    const ahorro=Math.round(subtotal*primeDiscount.percent/100);
    const final=subtotal-ahorro;

    totalBox.innerHTML = cart.length
      ? `
        <div style="padding:8px 0;color:#aab8d8">
          Subtotal: ${money(subtotal)}
        </div>
        ${primeDiscount.percent ? `
          <div style="padding:8px 0;color:#66e6a7;font-weight:800">
            💎 ${primeDiscount.plan} (${primeDiscount.percent}%):
            -${money(ahorro)}
          </div>` : ""}
        <div class="tg-cart-total">
          <span>Total</span><span>${money(final)}</span>
        </div>
        <span class="muted">
          Unidades: ${units()} · Créditos al entregar: ${units() + 1}
        </span>
      `
      : "";

    ui.querySelector("#tg-next").disabled = !cart.length;
  }

  function openCart() {
    ui.classList.add("on");
    checkout.hidden = true;
    ui.querySelector("#tg-next").hidden = false;
    ui.querySelector("#tg-send").hidden = true;
    ui.querySelector("#tg-back").hidden = true;
    msg.textContent = "";
    render();
  }

  fab.onclick = openCart;
  ui.querySelector("#tg-close").onclick = () => ui.classList.remove("on");

  ui.addEventListener("click", e => {
    if (e.target === ui) ui.classList.remove("on");
  });

  items.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;

    const i = Number(b.dataset.inc ?? b.dataset.dec ?? b.dataset.del);
    if (!cart[i]) return;

    if (b.dataset.inc !== undefined && cart[i].qty < 500) {
      cart[i].qty++;
    } else if (b.dataset.dec !== undefined) {
      cart[i].qty = Math.max(1, cart[i].qty - 1);
    } else {
      cart.splice(i, 1);
    }

    save();
  });

  ui.querySelector("#tg-next").onclick = () => {
    checkout.hidden = false;
    ui.querySelector("#tg-next").hidden = true;
    ui.querySelector("#tg-send").hidden = false;
    ui.querySelector("#tg-back").hidden = false;

    players.innerHTML = cart.map((x, i) =>
      x.game === "ROBLOX" ? "" : `
        <div class="tg-cart-player">
          <label>${escapeHTML(x.game)} · ${escapeHTML(x.name)}
            <input data-player="${i}" maxlength="60"
              placeholder="ID de jugador" required>
          </label>
        </div>
      `
    ).join("");
  };

  ui.querySelector("#tg-back").onclick = () => {
    checkout.hidden = true;
    ui.querySelector("#tg-next").hidden = false;
    ui.querySelector("#tg-send").hidden = true;
    ui.querySelector("#tg-back").hidden = true;
  };

  ui.querySelector("#tg-send").onclick = async () => {
    const button = ui.querySelector("#tg-send");
    const name = ui.querySelector("#tg-name").value.trim();
    const contact = ui.querySelector("#tg-contact").value.trim();

    if (!name || !contact) {
      msg.textContent = "Completá nombre y contacto.";
      return;
    }

    const payload = cart.map((x, i) => ({
      juego: Object.keys(games).find(k => games[k] === x.game),
      paquete: x.name,
      cantidad: x.qty,
      jugador_id: x.game === "ROBLOX"
        ? ""
        : (players.querySelector(`[data-player="${i}"]`)?.value.trim() || "")
    }));

    if (payload.some(x => x.juego !== "roblox" && !x.jugador_id)) {
      msg.textContent = "Completá el ID de cada juego.";
      return;
    }

    button.disabled = true;
    button.textContent = "Registrando...";
    msg.textContent = "Verificando productos y precios...";

    try {
      const {data, error} = await db.functions.invoke("registrar-carrito", {
        body: {
          cliente_nombre: name,
          cliente_contacto: contact,
          items: payload
        }
      });

      if (error || !data?.ok || !data?.pedido?.id) {
        throw new Error(data?.error || "No se pudo registrar el pedido.");
      }

      const message =
        "Hola TIEN GAMES, registré un pedido:\n" +
        cart.map(x => `• ${x.game} — ${x.name} × ${x.qty}`).join("\n") +
        "\nSubtotal: " + money(data.subtotal) +"\nDescuento PRIME: " + money(data.descuento_monto) +"\nTotal final: " + money(data.total) +
        "\nReferencia: " + data.pedido.id;

      cart = [];
      save();

      msg.textContent = "¡Pedido registrado! Ref. " +
        data.pedido.id.slice(0, 8).toUpperCase();

      button.hidden = true;
      ui.querySelector("#tg-next").hidden = true;
      ui.querySelector("#tg-back").hidden = true;

      const a = document.createElement("a");
      a.href = "https://wa.me/" + whatsapp +
        "?text=" + encodeURIComponent(message);
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Enviar pedido por WhatsApp";
      a.style.cssText =
        "display:block;background:#168b54;color:white;padding:12px;" +
        "border-radius:10px;text-align:center;text-decoration:none;" +
        "font-weight:800";
      ui.querySelector("#tg-cart-box").appendChild(a);

    } catch (error) {
      msg.textContent = error.message || "Error al registrar.";
      button.disabled = false;
      button.textContent = "Confirmar pedido";
    }
  };

  async function loadCatalog() {
    const first = document.querySelector(".pack");
    if (!first) return;

    const parent = first.parentElement;

    const {data, error} = await db
      .from("productos")
      .select("paquete,precio")
      .eq("juego", game)
      .eq("activo", true)
      .order("precio");

    if (error || !Array.isArray(data)) {
      console.error("Error cargando catálogo:", error);
      return;
    }

    document.querySelectorAll(".pack").forEach(x => x.remove());

    const note = [...parent.querySelectorAll(":scope > p")]
      .find(x => x.textContent.includes("Los pedidos se confirman"));

    data.forEach(product => {
      const price = Number(product.precio);
      if (!product.paquete || !Number.isSafeInteger(price) || price <= 0) return;

      const card = document.createElement("div");
      card.className = "pack";

      const title = document.createElement("span");
      title.textContent = product.paquete;

      const value = document.createElement("b");
      value.textContent = money(price);

      const add = document.createElement("a");
      add.href = "#";
      add.textContent = "Agregar al carrito";

      add.onclick = e => {
        e.preventDefault();

        const old = cart.find(x =>
          x.game === games[game] && x.name === product.paquete
        );

        if (old) {
          if (old.qty < 500) old.qty++;
        } else {
          cart.push({
            game: games[game],
            name: product.paquete,
            price,
            qty: 1
          });
        }

        save();
        fab.animate(
          [{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],
          {duration:220}
        );
      };

      card.append(title, value, add);
      parent.insertBefore(card, note || null);
    });
  }

  render();
  cargarDescuentoPrime().then(render);
  loadCatalog();
})();

/* TIEN GAMES: separar carrito del botón de WhatsApp */
(() => {
  const style = document.createElement("style");
  style.textContent = `
    #tg-cart-fab {
      bottom: 82px !important;
      right: 15px !important;
      z-index: 30 !important;
    }
    .float-wa {
      bottom: 15px !important;
      right: 15px !important;
      z-index: 20 !important;
    }
  `;
  document.head.appendChild(style);
})();

/* TIEN GAMES - Efecto de luz para todos los paquetes */
(() => {
  if (document.getElementById("tg-package-glow")) return;

  const style = document.createElement("style");
  style.id = "tg-package-glow";
  style.textContent = `
    @keyframes tgPackageGlow {
      0%, 100% {
        box-shadow:
          0 0 5px rgba(145,70,255,.30),
          0 0 12px rgba(145,70,255,.16),
          inset 0 0 5px rgba(145,70,255,.08);
      }
      50% {
        box-shadow:
          0 0 10px rgba(145,70,255,.65),
          0 0 23px rgba(0,210,255,.35),
          inset 0 0 10px rgba(145,70,255,.15);
      }
    }

    .pack {
      animation: tgPackageGlow 2.8s ease-in-out infinite !important;
      border: 1px solid rgba(160,100,255,.75) !important;
      transition: transform .25s ease, box-shadow .25s ease !important;
    }

    .pack:hover,
    .pack:active {
      transform: translateY(-3px) scale(1.015);
      box-shadow:
        0 0 14px rgba(160,80,255,.85),
        0 0 28px rgba(0,210,255,.55) !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .pack { animation: none !important; }
    }
  `;
  document.head.appendChild(style);
})();
