(() => {
  const db = window.tgSupabase;
  const tabs = document.querySelector(".admin-tabs");

  if (!db || !tabs || document.getElementById("tgAdminRuletaBtn")) return;

  const btn = document.createElement("button");
  btn.id = "tgAdminRuletaBtn";
  btn.type = "button";
  btn.textContent = "RULETA";
  tabs.appendChild(btn);

  const panel = document.createElement("section");
  panel.id = "tgAdminRuleta";
  panel.className = "hidden";
  panel.innerHTML = `
    <style>
      #tgAdminRuleta{padding:12px 0;color:inherit}
      #tgAdminRuleta .r-card{
        background:var(--card,#171923);
        border:1px solid #34394a;
        border-radius:14px;
        padding:16px;
        margin:12px 0;
      }
      #tgAdminRuleta input,#tgAdminRuleta button{
        font:inherit;border-radius:9px;padding:11px;
      }
      #tgAdminRuleta input{
        width:100%;box-sizing:border-box;
        background:#10131b;color:inherit;
        border:1px solid #454b5c;margin:7px 0;
      }
      #tgAdminRuleta button{
        border:0;cursor:pointer;background:#e3a72e;
        color:#171717;font-weight:bold;margin:4px 3px 4px 0;
      }
      #tgAdminRuleta button.secondary{background:#353b4c;color:white}
      #tgAdminRuleta .muted{opacity:.7;font-size:13px}
      #tgAdminRuleta .client{
        border:1px solid #3b4254;border-radius:10px;
        padding:12px;margin:9px 0;
      }
      #tgAdminRuleta .history{
        border-bottom:1px solid #353b4c;padding:10px 0;
        overflow-wrap:anywhere;
      }
      #tgAdminRuleta .selected{border-color:#e3a72e}
      #tgAdminRuleta .green{color:#5ddd9a}
      #tgAdminRuleta .red{color:#ff7777}
      #tgAdminRuleta h2{margin-top:8px}
    </style>

    <div class="r-card">
      <h2>🎡 Administración de ruleta</h2>
      <p class="muted">Buscá clientes, consultá sus créditos y administrá sus movimientos.</p>
      <input id="ruletaSearch" type="search" placeholder="Buscar por nombre o correo">
      <button id="ruletaSearchBtn">BUSCAR CLIENTE</button>
      <div id="ruletaSearchResults"></div>
    </div>

    <div id="ruletaClientPanel" class="hidden">
      <div class="r-card">
        <h3>👤 Cliente seleccionado</h3>
        <div id="ruletaClientInfo"></div>
      </div>

      <div class="r-card">
        <h3>➕ Agregar créditos</h3>
        <input id="ruletaAmount" type="number" min="1" max="1000" placeholder="Cantidad de créditos">
        <input id="ruletaReason" maxlength="200" placeholder="Motivo de la carga">
        <button id="ruletaGrantBtn">CONFIRMAR CARGA</button>
        <p id="ruletaGrantMessage" class="muted"></p>
      </div>

      <div class="r-card">
        <h3>📋 Historial de movimientos</h3>
        <button id="ruletaRefreshHistory" class="secondary">ACTUALIZAR HISTORIAL</button>
        <div id="ruletaHistory"></div>
      </div>
    </div>
  `;

  document.querySelector("main")?.appendChild(panel);
  if (!panel.isConnected) document.body.appendChild(panel);

  const $ = id => panel.querySelector("#" + id);
  let selected = null;

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);

  function showPanel() {
    document.querySelectorAll("main > section").forEach(section => {
      if (["ordersTab","productsTab"].includes(section.id)) {
        section.classList.add("hidden");
      }
    });
    panel.classList.remove("hidden");
    document.querySelectorAll(".admin-tabs button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }

  function showMessage(target, message, good = false) {
    target.textContent = message;
    target.className = good ? "green" : "red";
  }

  async function searchClients() {
    const term = $("ruletaSearch").value.trim();
    $("ruletaSearchResults").textContent = "Buscando clientes...";

    const {data,error} = await db.rpc("admin_ruleta_buscar", {
      p_termino: term
    });

    if (error) {
      $("ruletaSearchResults").textContent = error.message;
      return;
    }

    if (!data?.length) {
      $("ruletaSearchResults").textContent = "No se encontraron clientes.";
      return;
    }

    $("ruletaSearchResults").innerHTML = data.map((c,i) => `
      <div class="client">
        <strong>${escapeHTML(c.nombre || "Sin nombre")}</strong>
        <div class="muted">${escapeHTML(c.correo || "Sin correo")}</div>
        <div>Créditos: <strong>${Number(c.creditos)}</strong></div>
        <div class="muted">Giros acumulados: ${Number(c.giros)}</div>
        <button type="button" data-client="${i}">SELECCIONAR</button>
      </div>
    `).join("");

    $("ruletaSearchResults").querySelectorAll("[data-client]").forEach(button => {
      button.addEventListener("click", () => {
        selected = data[Number(button.dataset.client)];
        showSelected();
      });
    });
  }

  function showSelected() {
    if (!selected) return;
    $("ruletaClientPanel").classList.remove("hidden");
    $("ruletaClientInfo").innerHTML = `
      <strong>${escapeHTML(selected.nombre || "Sin nombre")}</strong>
      <p>${escapeHTML(selected.correo || "Sin correo")}</p>
      <p>Saldo: <strong>${Number(selected.creditos)} créditos</strong></p>
      <p>Giros: ${Number(selected.giros)}</p>
      <button id="ruletaClearSelection" class="secondary">CAMBIAR CLIENTE</button>
    `;
    $("ruletaClearSelection").addEventListener("click", () => {
      selected = null;
      $("ruletaClientPanel").classList.add("hidden");
    });
    loadHistory();
  }

  async function loadHistory() {
    if (!selected) return;
    $("ruletaHistory").textContent = "Cargando historial...";

    const {data,error} = await db.rpc("admin_ruleta_movimientos", {
      p_user_id: selected.user_id
    });

    if (error) {
      $("ruletaHistory").textContent = error.message;
      return;
    }

    if (!data?.length) {
      $("ruletaHistory").textContent = "Todavía no hay movimientos.";
      return;
    }

    const labels = {
      pedido_entregado:"Crédito por pedido entregado",
      premio_giros:"Premio de créditos",
      admin_creditos:"Carga manual del administrador"
    };

    $("ruletaHistory").innerHTML = data.map(m => `
      <div class="history">
        <strong>${escapeHTML(labels[m.tipo] || m.tipo)}</strong>
        <div>Cantidad: ${Number(m.cantidad)} créditos</div>
        ${m.motivo ? `<div>Motivo: ${escapeHTML(m.motivo)}</div>` : ""}
        <div class="muted">Administrador: ${escapeHTML(m.administrador || "Automático")}</div>
        <div class="muted">${new Date(m.created_at).toLocaleString()}</div>
      </div>
    `).join("");
  }

  async function grantCredits() {
    if (!selected) return;

    const amount = Number($("ruletaAmount").value);
    const reason = $("ruletaReason").value.trim();
    const message = $("ruletaGrantMessage");

    if (!Number.isInteger(amount) || amount < 1 || amount > 1000) {
      showMessage(message,"Ingresá una cantidad entre 1 y 1000.");
      return;
    }

    if (reason.length < 3) {
      showMessage(message,"Escribí el motivo de la carga.");
      return;
    }

    if (!confirm(`¿Agregar ${amount} créditos a ${selected.nombre || selected.correo}?`)) return;

    $("ruletaGrantBtn").disabled = true;
    message.textContent = "Procesando carga...";

    const {data,error} = await db.rpc("admin_ruleta_agregar_creditos", {
      p_user_id:selected.user_id,
      p_cantidad:amount,
      p_motivo:reason
    });

    $("ruletaGrantBtn").disabled = false;

    if (error) {
      showMessage(message,error.message);
      return;
    }

    selected.creditos = Number(data.creditos);
    $("ruletaAmount").value = "";
    $("ruletaReason").value = "";

    showMessage(message,`Carga realizada. Nuevo saldo: ${data.creditos} créditos.`,true);
    showSelected();
    await searchClients();
  }

  btn.addEventListener("click", showPanel);
  $("ruletaSearchBtn").addEventListener("click", searchClients);
  $("ruletaSearch").addEventListener("keydown", e => {
    if (e.key === "Enter") searchClients();
  });
  $("ruletaGrantBtn").addEventListener("click", grantCredits);
  $("ruletaRefreshHistory").addEventListener("click", loadHistory);

  (async () => {
    const {data:{session}} = await db.auth.getSession();
    if (!session) {
      btn.disabled = true;
      return;
    }

    const {data,error} = await db
      .from("Administradores")
      .select("Usuario_id")
      .eq("Usuario_id",session.user.id)
      .maybeSingle();

    if (error || !data) {
      btn.remove();
    }
  })();
})();
