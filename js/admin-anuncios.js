(function(){
const db=window.tgSupabase;
if(!db)return;

async function iniciar(){
  const dashboard=document.getElementById("dashboard");
  const nav=dashboard?.querySelector(".admin-tabs");
  if(!dashboard||!nav)return;

  const {data:auth}=await db.auth.getUser();
  const user=auth?.user;
  if(!user)return;

  const {data:admins,error}=await db.from("Administradores")
    .select("Usuario_id")
    .eq("Usuario_id",user.id)
    .limit(1);
  if(error||!admins?.length)return;

  const btnAds=document.createElement("button");
  btnAds.type="button";
  btnAds.textContent="📢 ANUNCIOS";
  const btnPrime=document.createElement("button");
  btnPrime.type="button";
  btnPrime.textContent="💎 PRIME";
  nav.append(btnAds,btnPrime);

  const panel=document.createElement("section");
  panel.id="tgAdsAdmin";
  panel.className="hidden";
  panel.style.cssText="padding:20px;color:white;background:#09172b;border-radius:15px;margin-top:15px";
  dashboard.appendChild(panel);

  const primePanel=document.createElement("section");
  primePanel.id="tgPrimeAdmin";
  primePanel.className="hidden";
  primePanel.style.cssText="padding:20px;color:white;background:#09172b;border-radius:15px;margin-top:15px";
  dashboard.appendChild(primePanel);

  const style=document.createElement("style");
  style.textContent=`
  #tgAdsAdmin input,#tgAdsAdmin textarea,#tgAdsAdmin select{display:block;width:100%;margin:8px 0;padding:11px;border-radius:8px;border:1px solid #28658b;background:#10243c;color:white}
  #tgAdsAdmin button,#tgPrimeAdmin button{padding:9px 13px;border:0;border-radius:8px;background:#078bd0;color:white;font-weight:bold;margin:5px;cursor:pointer}
  .tg-admin-row{padding:13px;margin:10px 0;border:1px solid #235477;border-radius:12px;background:#102039}
  `;
  document.head.appendChild(style);

  function hideAll(){
    ["ordersTab","productsTab","ruletaTab"].forEach(id=>{
      const el=document.getElementById(id);
      if(el){el.classList.add("hidden");el.style.display="none";}
    });
    panel.classList.add("hidden");
    primePanel.classList.add("hidden");
    btnAds.classList.remove("active");
    btnPrime.classList.remove("active");
  }

  function show(which){
    hideAll();
    if(which==="ads"){
      panel.classList.remove("hidden");
      panel.style.display="block";
      btnAds.classList.add("active");
      cargarAnuncios();
    }else{
      primePanel.classList.remove("hidden");
      primePanel.style.display="block";
      btnPrime.classList.add("active");
      cargarPrime();
    }
  }

  btnAds.addEventListener("click",()=>show("ads"));
  btnPrime.addEventListener("click",()=>show("prime"));

  ["ordersTabButton","productsTabButton","ruletaTabButton"].forEach(id=>{
    document.getElementById(id)?.addEventListener("click",()=>{
      panel.classList.add("hidden");
      primePanel.classList.add("hidden");
      btnAds.classList.remove("active");
      btnPrime.classList.remove("active");
    });
  });

  async function cargarAnuncios(){
    panel.innerHTML=`
    <h2>📢 Administrar anuncios</h2>
    <form id="tgAdForm">
      <input name="titulo" placeholder="Título del anuncio" required>
      <textarea name="descripcion" placeholder="Descripción"></textarea>
      <input name="imagen_url" placeholder="URL de imagen (opcional)">
      <input name="boton_texto" placeholder="Texto del botón" value="VER MÁS">
      <input name="boton_url" placeholder="Página de destino" value="index.html">
      <input name="orden" type="number" value="1" placeholder="Orden">
      <label><input name="activo" type="checkbox" checked style="display:inline;width:auto"> Anuncio activo</label>
      <button type="submit">GUARDAR ANUNCIO</button>
    </form>
    <div id="tgAdList">Cargando anuncios...</div>`;

    const form=panel.querySelector("#tgAdForm");
    form.onsubmit=async e=>{
      e.preventDefault();
      const f=new FormData(form);
      const payload={
        titulo:f.get("titulo"),
        descripcion:f.get("descripcion"),
        imagen_url:f.get("imagen_url")||null,
        boton_texto:f.get("boton_texto")||"VER MÁS",
        boton_url:f.get("boton_url")||"index.html",
        orden:Number(f.get("orden")||1),
        activo:f.get("activo")==="on"
      };
      const {error}=await db.from("anuncios_internos").insert(payload);
      if(error){alert("Error al guardar: "+error.message);return;}
      alert("Anuncio guardado.");
      cargarAnuncios();
    };

    const {data,error}=await db.from("anuncios_internos")
      .select("*").order("orden",{ascending:true});
    const list=panel.querySelector("#tgAdList");
    if(error){list.textContent="Error: "+error.message;return;}
    list.innerHTML="";
    if(!data?.length){list.textContent="Todavía no hay anuncios creados.";return;}

    data.forEach(a=>{
      const row=document.createElement("div");
      row.className="tg-admin-row";
      const title=document.createElement("strong");
      title.textContent=a.titulo+" · "+(a.activo?"ACTIVO":"INACTIVO");
      const desc=document.createElement("p");
      desc.textContent=a.descripcion||"Sin descripción";
      const toggle=document.createElement("button");
      toggle.textContent=a.activo?"DESACTIVAR":"ACTIVAR";
      toggle.onclick=async()=>{
        const {error}=await db.from("anuncios_internos").update({activo:!a.activo}).eq("id",a.id);
        if(error)alert(error.message);else cargarAnuncios();
      };
      const del=document.createElement("button");
      del.textContent="ELIMINAR";
      del.onclick=async()=>{
        if(!confirm("¿Eliminar este anuncio?"))return;
        const {error}=await db.from("anuncios_internos").delete().eq("id",a.id);
        if(error)alert(error.message);else cargarAnuncios();
      };
      row.append(title,desc,toggle,del);
      list.appendChild(row);
    });
  }

  async function cargarPrime(){
    primePanel.innerHTML="<h2>💎 Administración PRIME</h2><p>Cargando membresías...</p>";
    const {data,error}=await db.from("prime_suscripciones")
      .select("id,user_id,plan,estado,inicio_en,vence_en,created_at")
      .order("created_at",{ascending:false}).limit(100);

    if(error){primePanel.textContent="Error al consultar PRIME: "+error.message;return;}
    primePanel.innerHTML="<h2>💎 Membresías PRIME</h2><p>Solicitudes y membresías registradas.</p>";

    if(!data?.length){
      const empty=document.createElement("p");
      empty.textContent="Todavía no hay solicitudes registradas. Las solicitudes actuales por WhatsApp se deben registrar manualmente.";
      primePanel.appendChild(empty);
      return;
    }

    data.forEach(s=>{
      const row=document.createElement("div");
      row.className="tg-admin-row";
      const info=document.createElement("p");
      info.textContent=s.plan+" · "+s.estado+" · Usuario: "+s.user_id+" · Vence: "+(s.vence_en?new Date(s.vence_en).toLocaleDateString("es-PY"):"Sin fecha");
      const activate=document.createElement("button");
      activate.textContent="ACTIVAR 30 DÍAS";
      activate.onclick=async()=>{
        if(!confirm("¿Activar "+s.plan+" por 30 días?"))return;
        const start=new Date();
        const end=new Date(start.getTime()+30*24*60*60*1000);
        const {error}=await db.from("prime_suscripciones").update({
          estado:"activa",
          inicio_en:start.toISOString(),
          vence_en:end.toISOString(),
          activado_por:user.id
        }).eq("id",s.id);
        if(error){alert("No se pudo activar: "+error.message);return;}
        alert("Membresía activada.");
        cargarPrime();
      };
      const cancel=document.createElement("button");
      cancel.textContent="CANCELAR";
      cancel.onclick=async()=>{
        if(!confirm("¿Cancelar esta membresía?"))return;
        const {error}=await db.from("prime_suscripciones")
          .update({estado:"cancelada"}).eq("id",s.id);
        if(error)alert(error.message);else cargarPrime();
      };
      row.append(info,activate,cancel);
      primePanel.appendChild(row);
    });
  }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);
else iniciar();
})();
