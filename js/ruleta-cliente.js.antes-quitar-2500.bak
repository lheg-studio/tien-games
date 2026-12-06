(() => {
  const db = window.tgSupabase;
  const host = document.querySelector("#me");
  if (!db || !host || document.querySelector("#tg-roulette")) return;

  const labels = [
    "SIN PREMIO",
    "SIN PREMIO",
    "10 ROBUX",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "100 DIAM.",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "310 DIAM.",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "10 ROBUX",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "5% DESC.",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "SIN PREMIO",
    "PREMIO ESPECIAL",
    "SIN PREMIO",
    "SIN PREMIO"
  ];

  const panel = document.createElement("section");
  panel.id = "tg-roulette";
  panel.innerHTML = `
    <style>
      #tg-roulette{margin:18px 0;padding:18px 12px;border-radius:20px;background:radial-gradient(circle at 50% 0%,#24205a,#090e25 68%);border:1px solid #7258dc;box-shadow:0 0 25px #4c36a633;color:#fff;text-align:center;overflow:hidden}
      #tg-roulette h2{font-size:1.35rem;color:#bba8ff;margin:0 0 5px}
      #tg-roulette .sub{color:#b8c3e5;font-size:.85rem;margin:0 0 12px}
      #tg-roulette .wheel-wrap{width:min(88vw,340px);aspect-ratio:1;margin:10px auto 16px;position:relative}
      #tg-roulette svg{width:100%;height:100%;filter:drop-shadow(0 0 15px #8b5cf6aa);transition:transform 5.8s cubic-bezier(.12,.72,.08,1)}
      #tg-roulette .pointer{position:absolute;z-index:2;top:-7px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:28px solid #fff;filter:drop-shadow(0 2px 5px #000)}
      #tg-roulette .hub{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:linear-gradient(140deg,#fff,#9b8cff);border:5px solid #19133e;box-shadow:0 0 15px #a78bfa;pointer-events:none}
      #tg-roulette .credit{font-weight:900;color:#fff;font-size:1.05rem;margin:8px}
      #tg-roulette .spin{max-width:260px;background:linear-gradient(100deg,#9b5cff,#315cff);box-shadow:0 5px 20px #6844ff66;font-size:1.05rem;letter-spacing:.08em}
      #tg-roulette .spin:disabled{opacity:.45}
      #tg-roulette .result{min-height:42px;margin:12px auto 0;padding:10px;border-radius:12px;background:#ffffff0b;color:#e8e4ff;font-weight:800}
      #tg-roulette .buy-box{margin:18px 2px 2px;padding:16px 12px;border-radius:16px;background:linear-gradient(145deg,#102b42,#11152f);border:1px solid #19d9ff55}
      #tg-roulette .buy-title{font-weight:900;color:#19d9ff;font-size:1.05rem}
      #tg-roulette .buy-box p{margin:8px 0;color:#fff}
      #tg-roulette .buy-box p b{color:#57e6a5}
      #tg-roulette .buy-btn{width:100%;max-width:280px;margin:8px auto;background:linear-gradient(100deg,#08a879,#0878d1);box-shadow:0 5px 18px #08a87944;font-weight:900}
      #tg-roulette .buy-box small{display:block;color:#aab5d1;font-size:.75rem;margin-top:5px}
      #tg-roulette details{text-align:left;margin-top:12px;color:#c8d1ec;font-size:.82rem}
      #tg-roulette summary{cursor:pointer;color:#bba8ff;font-weight:800}
      #tg-roulette .note{line-height:1.55}
    </style>
    <h2>🎡 RULETA TIEN GAMES</h2>
    <div class="wheel-wrap">
      <div class="pointer"></div>
      <svg id="tg-wheel" viewBox="0 0 320 320" role="img" aria-label="Ruleta de 30 casillas"></svg>
      <div class="hub"></div>
    </div>
    <div class="credit" id="tg-credit">Cargando créditos…</div>
    <button class="spin" id="tg-spin" type="button">🎰 GIRAR</button>
    <div class="result" id="tg-result" aria-live="polite">¡Mucha suerte!</div>
    <div class="buy-box">
      <div class="buy-title">💎 ¿TE FALTAN CRÉDITOS?</div>
      <p>Conseguí 5 créditos por <b>G. 2.500</b></p>
      <button class="buy-btn" id="tg-buy" type="button">💳 COMPRAR 5 CRÉDITOS</button>
      <small>Los créditos se acreditan después de confirmar el pago.</small>
    </div>
  `;

  host.insertBefore(panel, host.querySelector("h2") || host.firstChild);

  const svg = panel.querySelector("#tg-wheel");
  const NS = "http://www.w3.org/2000/svg";
  const cx = 160, cy = 160, radius = 151;

  labels.forEach((label, i) => {
    const a0 = (-90 + i * 12) * Math.PI / 180;
    const a1 = (-90 + (i + 1) * 12) * Math.PI / 180;
    const x0 = cx + radius * Math.cos(a0);
    const y0 = cy + radius * Math.sin(a0);
    const x1 = cx + radius * Math.cos(a1);
    const y1 = cy + radius * Math.sin(a1);

    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", `M ${cx} ${cy} L ${x0} ${y0} A ${radius} ${radius} 0 0 1 ${x1} ${y1} Z`);
    const prizeColors = {
      "10 ROBUX": "#167a55",
      "100 DIAM.": "#126b9b",
      "310 DIAM.": "#126b9b",
      "5% DESC.": "#8a6418",
      "PREMIO ESPECIAL": "#9b245b"
    };
    path.setAttribute("fill", prizeColors[label] || "#17213e");
    path.setAttribute("stroke", "#d7ccff");
    path.setAttribute("stroke-width", "1.2");
    svg.appendChild(path);

    const mid = (-90 + i * 12 + 6) * Math.PI / 180;
    const tx = cx + 105 * Math.cos(mid);
    const ty = cy + 105 * Math.sin(mid);
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", tx);
    t.setAttribute("y", ty);
    t.setAttribute("fill", "#fff");
    t.setAttribute("font-size", i === 29 ? "7" : "8");
    t.setAttribute("font-weight", "800");
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("dominant-baseline", "middle");
    t.setAttribute("transform", `rotate(${-84 + i * 12} ${tx} ${ty})`);
    t.textContent = label;
    svg.appendChild(t);
  });

  const credit = panel.querySelector("#tg-credit");
  const result = panel.querySelector("#tg-result");
  const button = panel.querySelector("#tg-spin");
  let rotation = 0;
  let busy = false;

  async function refresh() {
    const {data, error} = await db.rpc("ruleta_estado");

    if (error) {
      credit.textContent = "No se pudo cargar el saldo.";
      button.disabled = true;
      return;
    }

    credit.textContent =
      `Créditos disponibles: ${data.creditos} · Giros acumulados: ${data.giros}`;
    button.disabled = data.creditos < 1 || busy;
  }

  async function spin() {
    if (busy) return;

    busy = true;
    button.disabled = true;
    result.textContent = "La ruleta está girando…";

    const {data, error} = await db.rpc("ruleta_girar");

    if (error) {
      result.textContent = error.message || "No se pudo realizar el giro.";
      busy = false;
      await refresh();
      return;
    }

    const noPrizeSlots = [
      0, 1, 3, 4, 5, 6, 8, 9, 10, 11,
      13, 14, 15, 16, 18, 19, 20, 21,
      23, 24, 25, 26, 28, 29
    ];

    const prizePositions = {
      1: 2,
      10: 17,
      50: 7,
      100: 12,
      500: 22,
      1000: 27
    };

    const slot = prizePositions[Number(data.numero)] ??
      noPrizeSlots[Number(data.slot) % noPrizeSlots.length];
    const target = 360 - (slot * 12 + 6);
    const current = ((rotation % 360) + 360) % 360;
    const delta = ((target - current) + 360) % 360;

    rotation += 360 * 7 + delta;
    svg.style.transform = `rotate(${rotation}deg)`;

    window.setTimeout(async () => {
      result.textContent = data.resultado === "SIN PREMIO"
        ? "😢 Esta vez no hubo premio. ¡Probá de nuevo!"
        : `🎉 ¡FELICIDADES! Ganaste: ${data.resultado}`;

      if (data.numero === 1000) {
        result.textContent = `👑 ¡PREMIO ESPECIAL! ${data.resultado}`;
      }

      busy = false;
      await refresh();
    }, 6000);
  }

  button.addEventListener("click", spin);

  panel.querySelector("#tg-buy").addEventListener("click", async () => {
    let nombre = "Cliente TIEN GAMES";
    try {
      const { data } = await db.auth.getUser();
      const user = data && data.user;
      if (user) {
        const meta = user.user_metadata || {};
        nombre = meta.full_name || meta.name || user.email || nombre;
      }
    } catch (e) {}

    const mensaje =
      "Hola TIEN GAMES. Quiero comprar 5 créditos para la ruleta.\n" +
      "Precio: G. 2.500\n" +
      "Cliente: " + nombre + "\n" +
      "Por favor, envíenme los datos para realizar el pago.";

    window.open(
      "https://wa.me/595986113175?text=" + encodeURIComponent(mensaje),
      "_blank",
      "noopener"
    );
  });

  refresh();
})();
EPF
