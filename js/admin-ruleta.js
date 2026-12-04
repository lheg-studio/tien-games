(function () {
  "use strict";

  const db = window.tgSupabase;
  if (!db) {
    console.error("TIEN GAMES: No se encontró Supabase.");
    return;
  }

  const STYLE_ID = "tg-admin-ruleta-style";
  let clienteSeleccionado = null;
  let panel = null;

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);

  function estilos() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #tg-ruleta-admin {
        position:fixed;
        inset:0;
        z-index:2147483000;
        overflow:auto;
        padding:18px;
        color:#f5f5f5;
        background:#111827;
        border-radius:0;
        margin:0;
        font-family:Arial,sans-serif;
      }
      #tg-ruleta-admin * { box-sizing:border-box; }
      #tg-ruleta-admin h2 { color:#facc15; margin:8px 0 16px; }
      #tg-ruleta-admin input,
      #tg-ruleta-admin textarea {
        width:100%;
        padding:12px;
        margin:7px 0;
        border:1px solid #374151;
        border-radius:9px;
        background:#030712;
        color:white;
      }
      #tg-ruleta-admin button {
        border:0;
        padding:11px 15px;
        border-radius:9px;
        cursor:pointer;
        font-weight:bold;
        margin:5px 3px 5px 0;
      }
      #tg-ruleta-admin .tg-primary {
        background:#eab308;
        color:#111827;
      }
      #tg-ruleta-admin .tg-secondary {
        background:#374151;
        color:white;
      }
      #tg-ruleta-admin .tg-card {
        background:#1f2937;
        border:1px solid #374151;
        padding:13px;
        border-radius:11px;
        margin:9px 0;
      }
      #tg-ruleta-admin .tg-muted {
        color:#9ca3af;
        font-size:13px;
      }
      #tg-ruleta-admin .tg-balance {
        color:#4ade80;
        font-size:22px;
        font-weight:bold;
      }
      #tg-ruleta-admin .tg-error { color:#f87171; }
      #tg-ruleta-admin .tg-success { color:#4ade80; }
      #tg-ruleta-admin .tg-history {
        border-bottom:1px solid #374151;
        padding:10px 0;
      }
      #tg-ruleta-admin .tg-section-title {
        color:#facc15;
        margin-top:22px;
      }
      #tg-ruleta-button {
        display:block;
        width:100%;
        padding:14px;
        margin:12px 0;
        border:1px solid #a16207;
        border-radius:12px;
        background:linear-gradient(135deg,#29200a,#713f12);
        color:#fde68a;
        font-weight:bold;
        font-size:15px;
        cursor:pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function mensaje(texto, tipo) {
    const el = document.getElementById("tg-ruleta-message");
    if (!el) return;
    el.className = tipo === "error" ? "tg-error" : "tg-success";
    el.textContent = texto;
  }


  function abrirPanel() {
    if (panel) panel.remove();

    estilos();
    panel = document.createElement("section");
    panel.id = "tg-ruleta-admin";
    panel.innerHTML = `
      <button class="tg-secondary" id="tg-ruleta-volver">← CERRAR RULETA</button>
      <h2>🎡 Administración de RULETA</h2>
      <p class="tg-muted">Busca clientes, consulta créditos y giros, agrega créditos y revisa movimientos.</p>

      <h3 class="tg-section-title">Buscar cliente</h3>
      <input id="tg-ruleta-search" type="search" placeholder="Nombre o correo del cliente">
      <button class="tg-primary" id="tg-ruleta-buscar">BUSCAR CLIENTE</button>
      <div id="tg-ruleta-results"></div>

      <div id="tg-ruleta-selected" hidden>
        <div class="tg-card">
          <h3 id="tg-ruleta-name"></h3>
          <p id="tg-ruleta-email" class="tg-muted"></p>
          <p>Créditos disponibles:</p>
          <div id="tg-ruleta-balance" class="tg-balance">0</div>
          <p id="tg-ruleta-spins" class="tg-muted"></p>
        </div>

        <h3 class="tg-section-title">Agregar créditos manualmente</h3>
        <label>Cantidad de créditos</label>
        <input id="tg-ruleta-amount" type="number" min="1" max="1000" step="1" placeholder="Ejemplo: 10">
        <label>Motivo de la carga</label>
        <textarea id="tg-ruleta-reason" rows="2" maxlength="200" placeholder="Motivo de la carga"></textarea>
        <button class="tg-primary" id="tg-ruleta-confirmar">CONFIRMAR CARGA</button>
        <p id="tg-ruleta-message"></p>
        <h3 class="tg-section-title">Historial de movimientos</h3>
        <div id="tg-ruleta-history">Cargando historial...</div>
      </div>
    `;

    document.body.appendChild(panel);
    panel.querySelector("#tg-ruleta-volver").onclick = cerrarPanel;
    panel.querySelector("#tg-ruleta-buscar").onclick = buscarClientes;
    panel.querySelector("#tg-ruleta-search").onkeydown = e => {
      if (e.key === "Enter") buscarClientes();
    };
    panel.querySelector("#tg-ruleta-confirmar").onclick = agregarCreditos;
  }

  function cerrarPanel() {
    if (panel) {
      panel.remove();
      panel = null;
    }
    clienteSeleccionado = null;

    const ordersTab = document.getElementById("ordersTab");
    const productsTab = document.getElementById("productsTab");
    const ordersButton = document.getElementById("ordersTabButton");
    const productsButton = document.getElementById("productsTabButton");
    const ruletaButton = document.getElementById("ruletaTabButton");

    if (ordersTab) ordersTab.classList.remove("hidden");
    if (productsTab) productsTab.classList.add("hidden");
    if (ordersButton) ordersButton.classList.add("active");
    if (productsButton) productsButton.classList.remove("active");
    if (ruletaButton) ruletaButton.classList.remove("active");
  }

  async function buscarClientes() {
    const termino = document.getElementById("tg-ruleta-search").value.trim();
    const results = document.getElementById("tg-ruleta-results");

    results.textContent = "Buscando clientes...";

    const { data, error } = await db.rpc("admin_ruleta_buscar", {
      p_termino: termino
    });

    if (error) {
      results.innerHTML = `<p class="tg-error">${escapeHTML(error.message)}</p>`;
      return;
    }

    const clientes = Array.isArray(data) ? data : [];

    if (!clientes.length) {
      results.innerHTML = `<p class="tg-muted">No se encontraron clientes.</p>`;
      return;
    }

    results.innerHTML = clientes.map((c, i) => `
      <div class="tg-card">
        <strong>${escapeHTML(c.nombre || "Sin nombre")}</strong>
        <p class="tg-muted">${escapeHTML(c.correo || "")}</p>
        <p>Saldo: <strong>${escapeHTML(c.creditos ?? 0)}</strong> créditos</p>
        <p class="tg-muted">Giros acumulados: ${escapeHTML(c.giros ?? 0)}</p>
        <button class="tg-primary" data-tg-select="${i}">SELECCIONAR</button>
      </div>
    `).join("");

    results.querySelectorAll("[data-tg-select]").forEach((button) => {
      button.addEventListener("click", () => {
        seleccionarCliente(clientes[Number(button.dataset.tgSelect)]);
      });
    });
  }

  async function seleccionarCliente(cliente) {
    clienteSeleccionado = cliente;

    document.getElementById("tg-ruleta-selected").hidden = false;
    document.getElementById("tg-ruleta-name").textContent =
      cliente.nombre || "Cliente";
    document.getElementById("tg-ruleta-email").textContent =
      cliente.correo || "";
    document.getElementById("tg-ruleta-balance").textContent =
      cliente.creditos ?? 0;
    document.getElementById("tg-ruleta-spins").textContent =
      "Giros acumulados: " + (cliente.giros ?? 0);

    mensaje("", "success");
    await cargarHistorial();
  }

  async function agregarCreditos() {
    if (!clienteSeleccionado) return;

    const cantidad = Number(document.getElementById("tg-ruleta-amount").value);
    const motivo = document.getElementById("tg-ruleta-reason").value.trim();
    const button = document.getElementById("tg-ruleta-confirmar");

    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1000) {
      mensaje("La cantidad debe ser un número entre 1 y 1000.", "error");
      return;
    }

    if (motivo.length < 3 || motivo.length > 200) {
      mensaje("Escribe un motivo de entre 3 y 200 caracteres.", "error");
      return;
    }

    if (!confirm(
      `¿Confirmas agregar ${cantidad} créditos a ${clienteSeleccionado.nombre || "este cliente"}?`
    )) return;

    button.disabled = true;
    button.textContent = "PROCESANDO...";

    const { data, error } = await db.rpc("admin_ruleta_agregar_creditos", {
      p_user_id: clienteSeleccionado.user_id,
      p_cantidad: cantidad,
      p_motivo: motivo
    });

    button.disabled = false;
    button.textContent = "CONFIRMAR CARGA";

    if (error) {
      mensaje("No se pudo agregar: " + error.message, "error");
      return;
    }

    clienteSeleccionado.creditos = data?.creditos ?? (
      Number(clienteSeleccionado.creditos || 0) + cantidad
    );

    document.getElementById("tg-ruleta-balance").textContent =
      clienteSeleccionado.creditos;
    document.getElementById("tg-ruleta-amount").value = "";
    document.getElementById("tg-ruleta-reason").value = "";

    mensaje("¡Créditos agregados correctamente!", "success");
    await cargarHistorial();
  }

  async function cargarHistorial() {
    const history = document.getElementById("tg-ruleta-history");
    if (!history || !clienteSeleccionado) return;

    history.textContent = "Cargando movimientos...";

    const { data, error } = await db.rpc("admin_ruleta_movimientos", {
      p_user_id: clienteSeleccionado.user_id
    });

    if (error) {
      history.innerHTML =
        `<p class="tg-error">${escapeHTML(error.message)}</p>`;
      return;
    }

    const movimientos = Array.isArray(data) ? data : [];

    if (!movimientos.length) {
      history.innerHTML = `<p class="tg-muted">Este cliente todavía no tiene movimientos.</p>`;
      return;
    }

    history.innerHTML = movimientos.map((m) => {
      const fecha = m.created_at
        ? new Date(m.created_at).toLocaleString()
        : "Fecha no disponible";

      return `
        <div class="tg-history">
          <strong>${escapeHTML(m.tipo || "Movimiento")}</strong>
          <p>Cantidad: ${escapeHTML(m.cantidad)}</p>
          <p>Motivo: ${escapeHTML(m.motivo || "Sin motivo registrado")}</p>
          <p>Administrador: ${escapeHTML(m.administrador || "Automático")}</p>
          <p class="tg-muted">${escapeHTML(fecha)}</p>
        </div>
      `;
    }).join("");
  }



  function iniciar() {
    estilos();

    const boton = document.getElementById("ruletaTabButton");
    if (!boton) {
      console.error("TIEN GAMES: No se encontró la pestaña RULETA.");
      return;
    }

    boton.addEventListener("click", function(e) {
      e.preventDefault();

      const ordersTab = document.getElementById("ordersTab");
      const productsTab = document.getElementById("productsTab");
      const ordersButton = document.getElementById("ordersTabButton");
      const productsButton = document.getElementById("productsTabButton");

      if (ordersTab) ordersTab.classList.add("hidden");
      if (productsTab) productsTab.classList.add("hidden");

      if (ordersButton) ordersButton.classList.remove("active");
      if (productsButton) productsButton.classList.remove("active");
      boton.classList.add("active");

      abrirPanel();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
