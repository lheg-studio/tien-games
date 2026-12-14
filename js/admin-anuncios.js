(function(){
  const db=window.tgSupabase;
  const dashboard=document.getElementById("dashboard");
  if(!db||!dashboard)return;

  const tabs=dashboard.querySelector(".admin-tabs");
  if(!tabs)return;

  const button=document.createElement("button");
  button.type="button";
  button.textContent="📢 ANUNCIOS";
  button.id="tgAdsButton";
  tabs.appendChild(button);

  const panel=document.createElement("section");
  panel.id="tgAdsPanel";
  panel.style.display="none";
  panel.innerHTML=`
    <h2>📢 Administrar anuncios</h2>
    <form id="tgAdsForm">
      <input id="tgAdTitle" placeholder="Título del anuncio" required>
      <textarea id="tgAdDesc" placeholder="Descripción"></textarea>
      <input id="tgAdImage" placeholder="URL de imagen HTTPS">
      <input id="tgAdLink" placeholder="Destino (ej. free-fire.html)" value="index.html" required>
      <input id="tgAdButtonText" placeholder="Texto del botón" value="VER MÁS">
      <input id="tgAdOrder" type="number" value="10" min="0">
      <label><input id="tgAdActive" type="checkbox" checked> Anuncio activo</label>
      <button type="submit">GUARDAR ANUNCIO</button>
    </form>
    <p id="tgAdMessage"></p>
    <div id="tgAdList">Cargando...</div>
  `;
  tabs.insertAdjacentElement("afterend",panel);

  const style=document.createElement("style");
  style.textContent=`
    #tgAdsPanel{padding:20px;color:inherit}
    #tgAdsPanel input:not([type=checkbox]),#tgAdsPanel textarea{
      display:block;width:100%;box-sizing:border-box;padding:12px;margin:9px 0;
      border-radius:9px;border:1px solid #2875a5;background:#101a30;color:white
    }
    #tgAdsPanel textarea{min-height:75px}
    #tgAdsPanel button{padding:10px 15px;margin:5px;border-radius:9px}
    .tg-admin-ad{padding:13px;border-bottom:1px solid #345;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
  `;
  document.head.appendChild(style);

  function show(){
    dashboard.querySelectorAll(".admin-tabs button").forEach(b=>b.classList.remove("active"));
    button.classList.add("active");
    ["ordersTab","productsTab","ruletaTab"].forEach(id=>{
      const el=document.getElementById(id);
      if(el)el.style.display="none";
    });
    panel.style.display="block";
    load();
  }

  button.addEventListener("click",show);

  ["ordersTabButton","productsTabButton","ruletaTabButton"].forEach(id=>{
    document.getElementById(id)?.addEventListener("click",()=>{
      panel.style.display="none";
    });
  });

  async function load(){
    const list=document.getElementById("tgAdList");
    list.textContent="Cargando...";
    const r=await db.from("anuncios_internos").select("*").order("orden");
    if(r.error){list.textContent="Error: "+r.error.message;return;}
    list.replaceChildren();

    if(!r.data.length){list.textContent="Todavía no hay anuncios.";return;}

    r.data.forEach(a=>{
      const row=document.createElement("div");
      row.className="tg-admin-ad";
      const info=document.createElement("span");
      info.textContent=a.titulo+" — "+(a.activo?"ACTIVO":"INACTIVO");
      row.appendChild(info);

      const edit=document.createElement("button");
      edit.textContent="EDITAR";
      edit.onclick=()=>{
        document.getElementById("tgAdTitle").value=a.titulo||"";
        document.getElementById("tgAdDesc").value=a.descripcion||"";
        document.getElementById("tgAdImage").value=a.imagen_url||"";
        document.getElementById("tgAdLink").value=a.boton_url||"index.html";
        document.getElementById("tgAdButtonText").value=a.boton_texto||"VER MÁS";
        document.getElementById("tgAdOrder").value=a.orden||0;
        document.getElementById("tgAdActive").checked=!!a.activo;
        document.getElementById("tgAdsForm").dataset.edit=a.id;
      };
      row.appendChild(edit);

      const toggle=document.createElement("button");
      toggle.textContent=a.activo?"DESACTIVAR":"ACTIVAR";
      toggle.onclick=async()=>{
        const x=await db.from("anuncios_internos").update({activo:!a.activo}).eq("id",a.id);
        if(x.error)alert(x.error.message);else load();
      };
      row.appendChild(toggle);

      const del=document.createElement("button");
      del.textContent="ELIMINAR";
      del.onclick=async()=>{
        if(!confirm("¿Eliminar este anuncio?"))return;
        const x=await db.from("anuncios_internos").delete().eq("id",a.id);
        if(x.error)alert(x.error.message);else load();
      };
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  document.getElementById("tgAdsForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const payload={
      titulo:document.getElementById("tgAdTitle").value.trim(),
      descripcion:document.getElementById("tgAdDesc").value.trim(),
      imagen_url:document.getElementById("tgAdImage").value.trim()||null,
      boton_url:document.getElementById("tgAdLink").value.trim(),
      boton_texto:document.getElementById("tgAdButtonText").value.trim(),
      orden:Number(document.getElementById("tgAdOrder").value)||0,
      activo:document.getElementById("tgAdActive").checked
    };

    let r;
    if(form.dataset.edit){
      r=await db.from("anuncios_internos").update(payload).eq("id",form.dataset.edit);
    }else{
      r=await db.from("anuncios_internos").insert(payload);
    }

    const message=document.getElementById("tgAdMessage");
    if(r.error){message.textContent="Error: "+r.error.message;return;}
    message.textContent="Anuncio guardado correctamente.";
    form.reset();
    delete form.dataset.edit;
    load();
  });

  db.auth.getUser().then(async({data,error})=>{
    if(error||!data.user)return;
    const admin=await db.from("Administradores")
      .select("Usuario_id")
      .eq("Usuario_id",data.user.id)
      .maybeSingle();
    if(admin.error||!admin.data){
      button.style.display="none";
    }
  });
})();
