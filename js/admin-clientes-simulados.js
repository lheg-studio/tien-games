(() => {
  const db = window.tgSupabase;
  if (!db) return;

  let panel;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);

  async function autorizado() {
    const {data:{user}} = await db.auth.getUser();
    if (!user) return false;
    const {data,error} = await db.from("Administradores")
      .select("Usuario_id").eq("Usuario_id",user.id).maybeSingle();
    return !error && !!data;
  }

  function instalarBoton() {
    if (document.getElementById("tg-sim-btn")) return;
    const nav = document.querySelector(".admin-tabs");
    if (!nav) return;

    const b = document.createElement("button");
    b.id = "tg-sim-btn";
    b.type = "button";
    b.textContent = "🤖 CLIENTES IA";
    b.onclick = abrir;
    nav.appendChild(b);
  }

  function crearPanel() {
    if (panel) return;
    const css = document.createElement("style");
    css.textContent = `
      #tg-sim-panel{position:fixed;inset:0;z-index:9998;background:#08091b;color:white;overflow:auto;padding:14px;font-family:Arial}
      #tg-sim-panel .box{max-width:900px;margin:15px auto;background:#11152c;border:1px solid #34436d;border-radius:16px;padding:18px}
      #tg-sim-panel h2{color:#65a5ff}
      #tg-sim-panel button{padding:12px;border:0;border-radius:10px;background:#1769e0;color:white;font-weight:bold;margin:5px;cursor:pointer}
      #tg-sim-panel .muted{color:#aab5d1;font-size:13px}
      #tg-sim-panel .item{padding:12px 0;border-bottom:1px solid #303956;overflow-wrap:anywhere}
      #tg-sim-panel .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
      #tg-sim-panel .stat{background:#090e20;border:1px solid #34436d;border-radius:12px;padding:14px}
      #tg-sim-panel .stat b{display:block;font-size:24px;color:#65a5ff}
    `;
    document.head.appendChild(css);
    panel = document.createElement("div");
    panel.id = "tg-sim-panel";
    panel.hidden = true;
    document.body.appendChild(panel);
  }

  async function abrir() {
    crearPanel();
    panel.hidden = false;
    panel.innerHTML = `<div class="box"><h2>🤖 Clientes simulados TIEN GAMES</h2><p class="muted">Sistema privado · No modifica clientes, chats ni pedidos reales.</p><button id="tg-sim-close">Cerrar</button><button id="tg-sim-refresh">Actualizar</button><button id="tg-sim-generate">Generar actividad</button><div id="tg-sim-content">Cargando...</div></div>`;
    panel.querySelector("#tg-sim-close").onclick = () => panel.hidden = true;
    panel.querySelector("#tg-sim-refresh").onclick = cargar;
    panel.querySelector("#tg-sim-generate").onclick = generar;
    await cargar();
  }

  async function cargar() {
    const area = panel.querySelector("#tg-sim-content");
    area.textContent = "Cargando clientes...";
    const {data,error} = await db.rpc("tg_sim_admin_data");
    if (error) {
      area.textContent = "Error al cargar los clientes simulados. Revisá la sesión de administrador.";
      console.error(error);
      return;
    }

    const clientes = data.clientes || [];
    const mensajes = data.mensajes || [];
    const pedidos = data.pedidos || [];

    area.innerHTML = `
      <div class="grid">
        <div class="stat"><b>${clientes.length}</b><span>Clientes privados</span></div>
        <div class="stat"><b>${mensajes.length}</b><span>Mensajes simulados</span></div>
        <div class="stat"><b>${pedidos.length}</b><span>Pedidos simulados</span></div>
      </div>
      <h2>Clientes automáticos</h2>
      ${clientes.map(c=>`<div class="item">${esc(c.avatar)} <b>${esc(c.nombre)}</b><div class="muted">${esc(c.personalidad)} · ${esc(c.juego_favorito)} · ${c.activo?"Activo":"Inactivo"}</div></div>`).join("")}
      <h2>Conversaciones simuladas</h2>
      ${mensajes.length ? mensajes.map(m=>`<div class="item"><b>${esc(m.cliente)}</b> · ${esc(m.emisor)}<p>${esc(m.mensaje)}</p><span class="muted">${new Date(m.created_at).toLocaleString("es-PY")}</span></div>`).join("") : '<p class="muted">Todavía no hay conversaciones.</p>'}
      <h2>Pedidos ficticios</h2>
      ${pedidos.length ? pedidos.map(p=>`<div class="item"><b>${esc(p.cliente)}</b><p>${esc(p.juego)} · ${esc(p.paquete)}</p><span class="muted">Gs. ${Number(p.precio_gs).toLocaleString("es-PY")} · SIMULADO</span></div>`).join("") : '<p class="muted">Todavía no hay pedidos simulados.</p>'}
    `;
  }

  async function generar() {
    const b = panel.querySelector("#tg-sim-generate");
    b.disabled = true;
    b.textContent = "Generando...";
    const {data,error} = await db.rpc("tg_sim_generar_actividad");
    b.disabled = false;
    b.textContent = "Generar actividad";
    if (error) {
      alert("No se pudo generar actividad. Revisá los permisos.");
      console.error(error);
      return;
    }
    await cargar();
  }

  async function revisar() {
    if (await autorizado()) instalarBoton();
    else document.getElementById("tg-sim-btn")?.remove();
  }

  db.auth.getSession().then(revisar);
  db.auth.onAuthStateChange(() => setTimeout(revisar,100));
})();
