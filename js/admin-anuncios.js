(function(){
  "use strict";
  var db=window.tgSupabase;
  var dash=document.getElementById("dashboard");
  var nav=document.querySelector("#dashboard .admin-tabs");
  if(!db||!dash||!nav) return;

  var style=document.createElement("style");
  style.textContent=`
    #tgAdsTab{background:#12294b;border:1px solid #19d9ff}
    #tgAdsPanel .tg-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #tgAdsPanel textarea{width:100%;min-height:80px;padding:12px;margin:7px 0;border-radius:9px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}
    #tgAdsPanel .tg-ad-row{padding:14px 0;border-bottom:1px solid #303956;display:grid;grid-template-columns:84px 1fr;gap:12px}
    #tgAdsPanel .tg-ad-row img{width:84px;height:78px;object-fit:cover;border-radius:10px;background:#080d1c}
    #tgAdsPanel .tg-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
    #tgAdsPanel .tg-actions button{width:auto;margin:0;padding:9px 12px}
    #tgAdsPanel .tg-danger{background:#a83242}
    @media(max-width:600px){#tgAdsPanel .tg-form-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  var tab=document.createElement("button");
  tab.type="button";tab.id="tgAdsTab";tab.textContent="📢 ANUNCIOS";
  nav.appendChild(tab);

  var panel=document.createElement("section");
  panel.id="tgAdsPanel";panel.className="hidden";
  panel.innerHTML=`
    <div class="card">
      <div class="top"><div><h2>📢 Publicidad interna</h2><p class="muted small">Solo promociones propias de TIEN GAMES. No se mostrarán anuncios de terceros.</p></div><button id="tgAdsRefresh" type="button">Actualizar</button></div>
      <form id="tgAdsForm">
        <input id="tgAdsId" type="hidden">
        <label for="tgAdsTitle">Título</label><input id="tgAdsTitle" maxlength="90" required placeholder="Ej.: Oferta especial de Robux">
        <label for="tgAdsDesc">Descripción</label><textarea id="tgAdsDesc" maxlength="240" placeholder="Explicá brevemente la promoción"></textarea>
        <div class="tg-form-grid">
          <div><label for="tgAdsImage">Imagen (ruta del sitio o URL HTTPS)</label><input id="tgAdsImage" maxlength="500" placeholder="assets/anuncios/oferta.jpg"></div>
          <div><label for="tgAdsLink">Destino interno</label><input id="tgAdsLink" maxlength="500" required value="index.html" placeholder="roblox.html"></div>
          <div><label for="tgAdsButton">Texto del botón</label><input id="tgAdsButton" maxlength="35" value="VER PROMOCIÓN" required></div>
          <div><label for="tgAdsLocation">Mostrar en</label><select id="tgAdsLocation"><option value="ambas">Inicio y páginas de juegos</option><option value="inicio">Solo inicio</option><option value="juegos">Solo páginas de juegos</option></select></div>
          <div><label for="tgAdsPriority">Prioridad (menor = primero)</label><input id="tgAdsPriority" type="number" min="0" max="999" value="10"></div>
          <div style="display:flex;align-items:center;gap:8px"><input id="tgAdsActive" type="checkbox" checked style="width:auto"><label for="tgAdsActive">Anuncio activo</label></div>
        </div>
        <div class="tg-actions"><button id="tgAdsSave" type="submit">Guardar anuncio</button><button id="tgAdsCancel" type="button" class="guest">Limpiar</button></div>
      </form>
      <p id="tgAdsMsg" class="muted small" aria-live="polite"></p>
    </div>
    <div class="card"><div class="top"><h2>Anuncios registrados</h2><span id="tgAdsCount" class="muted small"></span></div><div id="tgAdsList">Cargando...</div></div>
  `;
  nav.insertAdjacentElement("afterend",panel);

  var $=function(id){return document.getElementById(id);};
  var rows=[];
  function msg(t,ok){$("tgAdsMsg").textContent=t;$("tgAdsMsg").className=ok?"small success":"small error";}
  function safeInternal(v){
    v=String(v||"").trim();
    if(!v || /^(javascript|data|vbscript):/i.test(v)) return null;
    try{var u=new URL(v,location.href);if(u.origin!==location.origin)return null;return u.href;}
    catch(e){return null;}
  }
  function reset(){
    $("tgAdsForm").reset();$("tgAdsId").value="";$("tgAdsActive").checked=true;
    $("tgAdsButton").value="VER PROMOCIÓN";$("tgAdsLink").value="index.html";
    $("tgAdsPriority").value="10";$("tgAdsSave").textContent="Guardar anuncio";
  }
  function showPanel(){
    ["ordersTab","productsTab","ruletaTab"].forEach(function(id){var el=$(id);if(el)el.classList.add("hidden");});
    panel.classList.remove("hidden");
    nav.querySelectorAll("button").forEach(function(b){b.classList.toggle("active",b===tab);});
  }
  function hidePanel(){
    panel.classList.add("hidden");
    tab.classList.remove("active");
  }
  tab.addEventListener("click",showPanel);
  ["ordersTabButton","productsTabButton","ruletaTabButton"].forEach(function(id){
    var b=$(id);if(b)b.addEventListener("click",hidePanel);
  });
  async function verify(){
    var s=await db.auth.getUser(),u=s.data&&s.data.user;
    if(s.error||!u)return false;
    var a=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",u.id).maybeSingle();
    return !a.error&&!!a.data;
  }
  async function load(){
    $("tgAdsList").textContent="Cargando anuncios...";
    var r=await db.from("anuncios_tien").select("*").order("prioridad",{ascending:true}).order("creado_en",{ascending:false});
    if(r.error){$("tgAdsList").textContent="No se pudieron cargar. Revisá la tabla y las políticas RLS.";return;}
    rows=r.data||[];$("tgAdsCount").textContent=rows.length+" anuncio(s)";
    if(!rows.length){$("tgAdsList").textContent="Todavía no hay anuncios. Creá el primero arriba.";return;}
    $("tgAdsList").replaceChildren();
    rows.forEach(function(a){
      var row=document.createElement("article");row.className="tg-ad-row";
      if(a.imagen_url){var im=document.createElement("img");im.src=safeInternal(a.imagen_url)||a.imagen_url;im.alt="";im.onerror=function(){im.remove();};row.appendChild(im);}
      var body=document.createElement("div");
      var h=document.createElement("strong");h.textContent=a.titulo;body.appendChild(h);
      var p=document.createElement("p");p.className="muted small";p.textContent=(a.descripcion||"Sin descripción")+" · "+a.ubicacion+" · Prioridad "+a.prioridad+" · "+(a.activo?"ACTIVO":"INACTIVO");body.appendChild(p);
      var actions=document.createElement("div");actions.className="tg-actions";
      [["Editar","edit"],[a.activo?"Desactivar":"Activar","toggle"],["Eliminar","delete"]].forEach(function(x){
        var b=document.createElement("button");b.type="button";b.textContent=x[0];if(x[1]==="delete")b.className="tg-danger";
        b.addEventListener("click",function(){if(x[1]==="edit")edit(a);else if(x[1]==="toggle")toggle(a);else remove(a);});
        actions.appendChild(b);
      });
      body.appendChild(actions);row.appendChild(body);$("tgAdsList").appendChild(row);
    });
  }
  function edit(a){
    $("tgAdsId").value=a.id;$("tgAdsTitle").value=a.titulo;$("tgAdsDesc").value=a.descripcion||"";
    $("tgAdsImage").value=a.imagen_url||"";$("tgAdsLink").value=a.enlace||"index.html";
    $("tgAdsButton").value=a.boton_texto||"VER PROMOCIÓN";$("tgAdsLocation").value=a.ubicacion||"ambas";
    $("tgAdsPriority").value=a.prioridad??10;$("tgAdsActive").checked=!!a.activo;
    $("tgAdsSave").textContent="Guardar cambios";$("tgAdsForm").scrollIntoView({behavior:"smooth",block:"center"});
  }
  async function toggle(a){
    var r=await db.from("anuncios_tien").update({activo:!a.activo,actualizado_en:new Date().toISOString()}).eq("id",a.id);
    if(r.error){msg("No se pudo cambiar el estado.",false);return;}msg("Estado actualizado.",true);load();
  }
  async function remove(a){
    if(!confirm("¿Eliminar el anuncio «"+a.titulo+"»?"))return;
    var r=await db.from("anuncios_tien").delete().eq("id",a.id);
    if(r.error){msg("No se pudo eliminar.",false);return;}msg("Anuncio eliminado.",true);load();
  }
  $("tgAdsForm").addEventListener("submit",async function(e){
    e.preventDefault();
    var link=safeInternal($("tgAdsLink").value);
    if(!link){msg("El destino debe ser una página o ruta interna de TIEN GAMES.",false);return;}
    var image=$("tgAdsImage").value.trim();
    if(image && !/^(assets\/|\.{0,2}\/|https:\/\/)/i.test(image)){msg("La imagen debe estar en assets/ o usar una URL HTTPS.",false);return;}
    var priority=Number($("tgAdsPriority").value);
    if(!Number.isInteger(priority)||priority<0||priority>999){msg("Prioridad inválida (0 a 999).",false);return;}
    var payload={titulo:$("tgAdsTitle").value.trim(),descripcion:$("tgAdsDesc").value.trim(),
      imagen_url:image||null,boton_texto:$("tgAdsButton").value.trim(),enlace:link,
      ubicacion:$("tgAdsLocation").value,prioridad:priority,activo:$("tgAdsActive").checked,
      actualizado_en:new Date().toISOString()};
    if(!payload.titulo||!payload.boton_texto){msg("Completá el título y el texto del botón.",false);return;}
    $("tgAdsSave").disabled=true;
    var id=$("tgAdsId").value;
    var r=id?await db.from("anuncios_tien").update(payload).eq("id",id):await db.from("anuncios_tien").insert(payload);
    $("tgAdsSave").disabled=false;
    if(r.error){msg("No se pudo guardar. Verificá los datos y los permisos.",false);return;}
    reset();msg("Anuncio guardado correctamente.",true);load();
  });
  $("tgAdsCancel").addEventListener("click",reset);
  $("tgAdsRefresh").addEventListener("click",load);

  db.auth.onAuthStateChange(function(){setTimeout(async function(){if(await verify())load();},0);});
  (async function(){if(await verify())load();})();
})();
