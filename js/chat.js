(function(){
var db=null,uid=null,btn=null,box=null,lista=null,inp=null,badge=null,env=null,estDot=null,estTxt=null,hor=null;
var abierto=false,forzar=false,msgs=[],t=null,listo=false,ocupado=false,info=null,tInfo=0,fileInput=null,urlsImagenes={};
var conocidos={},visibles={},cola=[],corriendo=false,primera=true,escribiendo=false;
var atencion=null, panelEncuesta=null, estadoChat="normal";
var MANTENIMIENTO_HASTA=Date.parse("2026-12-10T04:57:06.329906+00:00");
var bloqueoTimer=null;
var SALUDO_DEF="¡Hola! Soy el asistente virtual de TIEN GAMES. Elegí una opción de abajo o escribime tu consulta.";
var RAPIDAS=["Precios","Cómo pagar","Tiempo de entrega","Sorteos","Hablar con un asesor"];
var ICO_CHAT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/></svg>';
var ICO_SEND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
var ICO_BOT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>';
var ICO_USER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

function infoImagen(cuerpo){
var texto=String(cuerpo||""),ini=texto.indexOf("[[TGIMG:"),fin=texto.indexOf("]]",ini);
if(ini<0||fin<0)return{path:null,texto:texto};
var path=texto.slice(ini+8,fin);
return{path:path,texto:(texto.slice(0,ini)+texto.slice(fin+2)).trim()};
}
function htmlContenido(cuerpo){
var x=infoImagen(cuerpo);
return (x.path?'<a class="tgch-img" data-tgimg="'+esc(x.path)+'" target="_blank" rel="noopener">Cargando imagen...</a>':"")+(x.texto?'<div class="tgch-caption">'+esc(x.texto)+'</div>':"");
}
function resolverImagenes(root){
if(!root)return;
root.querySelectorAll("[data-tgimg]").forEach(async function(el){
var path=el.getAttribute("data-tgimg"),url=urlsImagenes[path];
if(!url){var r=await db.storage.from("chat-images").createSignedUrl(path,3600);if(r.error){el.textContent="No se pudo cargar la imagen";return}url=r.data.signedUrl;urlsImagenes[path]=url}
el.href=url;el.innerHTML='<img src="'+esc(url)+'" alt="Imagen adjunta" loading="lazy">';
});
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function load(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function cliente(){
for(var i=0;i<25;i++){if(window.tgSupabase)return window.tgSupabase;await sleep(200)}
try{
if(!window.supabase)await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
if(!window.tgSupabase)await load("js/supabase-config.js")
}catch(e){}
return window.tgSupabase}
function dia(d){
var x=new Date(d),h=new Date(),a=new Date(h.getTime()-86400000);
if(x.toDateString()===h.toDateString())return"Hoy";
if(x.toDateString()===a.toDateString())return"Ayer";
return x.toLocaleDateString("es-PY",{day:"2-digit",month:"2-digit",year:"numeric"})}
function hora(d){return new Date(d).toLocaleTimeString("es-PY",{hour:"2-digit",minute:"2-digit"})}
var st=document.createElement("style");
st.textContent="#tgch-b{position:fixed;right:16px;bottom:16px;z-index:9996;width:58px;height:58px;border:0;border-radius:50%;background:linear-gradient(135deg,#19d9ff,#1f6bff);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 26px rgba(31,107,255,.55);padding:0;transition:transform .2s}#tgch-b:active{transform:scale(.92)}#tgch-b svg{width:28px;height:28px}#tgch-b.pulse{animation:tgchPulse 1.6s infinite}#tgch-b i{position:absolute;top:-4px;right:-4px;min-width:21px;height:21px;border-radius:99px;background:#ff4d4d;border:2px solid #050a1c;color:#fff;font:800 .7rem/17px system-ui,sans-serif;text-align:center;font-style:normal;padding:0 4px;box-sizing:border-box}@keyframes tgchPulse{0%{box-shadow:0 0 0 0 rgba(25,217,255,.6)}70%{box-shadow:0 0 0 16px rgba(25,217,255,0)}100%{box-shadow:0 0 0 0 rgba(25,217,255,0)}}#tgch{position:fixed;right:12px;left:12px;bottom:12px;margin-left:auto;max-width:400px;height:min(80vh,610px);z-index:9997;display:none;flex-direction:column;background:linear-gradient(170deg,#0e1636,#080b1d);border:1px solid rgba(25,217,255,.35);border-radius:24px;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.65);overflow:hidden}#tgch.on{display:flex;animation:tgchIn .28s cubic-bezier(.2,.9,.3,1)}@keyframes tgchIn{from{opacity:0;transform:translateY(24px) scale(.97)}}#tgch .hd{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 16px;background:linear-gradient(100deg,rgba(25,217,255,.14),rgba(31,107,255,.14));border-bottom:1px solid rgba(255,255,255,.07)}#tgch .av{flex:none;width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#19d9ff,#1f6bff);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.95rem;box-shadow:0 0 14px rgba(25,217,255,.45)}#tgch .tt{flex:1;min-width:0}#tgch .tt b{display:block;font-size:1rem}#tgch .sub{display:flex;align-items:center;gap:6px;font-size:.74rem;color:#b9c4e4;margin-top:2px}#tgch .dot{width:8px;height:8px;border-radius:50%;background:#6b7280;flex:none}#tgch .dot.on{background:#4ade80;box-shadow:0 0 8px #4ade80}#tgch .cl{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#dfe6ff;font-size:1.3rem;line-height:1;cursor:pointer;padding:0;margin:0}#tgch .hr{margin:10px 12px 0;padding:8px 12px;border-radius:12px;background:rgba(31,107,255,.12);border:1px solid rgba(31,107,255,.3);font-size:.74rem;color:#cfe0ff;text-align:center;line-height:1.35}#tgch .ms{flex:1;overflow-y:auto;padding:12px 12px 6px;display:flex;flex-direction:column;gap:6px;scroll-behavior:smooth}#tgch .day{align-self:center;margin:8px 0 4px;padding:3px 12px;border-radius:99px;background:rgba(255,255,255,.07);color:#aab5d1;font-size:.68rem;font-weight:700}#tgch .m{max-width:84%;padding:9px 12px 6px;border-radius:18px;font-size:.92rem;line-height:1.42;overflow-wrap:anywhere;white-space:pre-wrap;animation:tgchPop .22s ease-out}@keyframes tgchPop{from{opacity:0;transform:translateY(8px) scale(.97)}}#tgch .m.yo{align-self:flex-end;background:linear-gradient(135deg,#1f6bff,#1a54d6);border-bottom-right-radius:6px;box-shadow:0 4px 14px rgba(31,107,255,.3)}#tgch .m.ad,#tgch .tp{align-self:flex-start;background:#111a3d;border:1px solid rgba(25,217,255,.22);border-bottom-left-radius:6px}#tgch .who{display:flex;align-items:center;gap:5px;font-size:.68rem;font-weight:800;margin-bottom:3px;color:#19d9ff}#tgch .who.as{color:#4ade80}#tgch .who svg{width:12px;height:12px}#tgch .m small{display:block;text-align:right;margin-top:3px;font-size:.62rem;opacity:.6}#tgch .tp{max-width:84%;padding:9px 14px 10px;border-radius:18px;animation:tgchPop .2s ease-out}#tgch .tp .d{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#19d9ff;animation:tgchB 1.2s infinite ease-in-out}#tgch .tp .d:nth-of-type(2){animation-delay:.18s}#tgch .tp .d:nth-of-type(3){animation-delay:.36s}@keyframes tgchB{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}#tgch .er{color:#ff8b8b;font-size:.78rem;padding:0 14px 2px;min-height:1em}#tgch .qr{display:flex;gap:7px;overflow-x:auto;padding:6px 12px 2px;scrollbar-width:none}#tgch .qr button{flex:none;width:auto;margin:0;padding:8px 14px;border-radius:99px;border:1px solid rgba(25,217,255,.4);background:rgba(25,217,255,.08);color:#d8f6ff;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer}#tgch .fm{display:flex;align-items:center;gap:8px;padding:10px 12px 12px}#tgch .fm input{flex:1;min-width:0;padding:13px 16px;border-radius:99px;border:1px solid #2c3a66;background:#0a1030;color:#fff;font:inherit;font-size:.92rem;margin:0;outline:none}#tgch .fm input:focus{border-color:#19d9ff;box-shadow:0 0 0 3px rgba(25,217,255,.15)}#tgch .fm button{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(135deg,#19d9ff,#1f6bff);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;margin:0}#tgch .fm button:disabled{opacity:.45;cursor:default}#tgch .fm button svg{width:20px;height:20px}";
st.textContent += "#tgch .survey{display:none;padding:10px 12px;background:#101a3d;border-top:1px solid rgba(25,217,255,.25);max-height:45%;overflow:auto}#tgch .survey.on{display:block}#tgch .survey b{display:block;margin-bottom:7px}#tgch .survey .stars{display:flex;gap:5px;margin:8px 0}#tgch .survey button{border:0;border-radius:9px;padding:8px 10px;background:#1f6bff;color:#fff;font-weight:800}#tgch .survey .stars button{flex:1;background:#18264d;border:1px solid #38517e}#tgch .survey .stars button.sel{background:#e3a008;color:#111}#tgch .survey select,#tgch .survey textarea{width:100%;box-sizing:border-box;margin:5px 0;padding:9px;border-radius:9px;background:#080f29;color:#fff;border:1px solid #34436d;font:inherit}#tgch .survey .msg{font-size:.75rem;color:#aab5d1;margin-top:5px}#tgch .qr button:disabled{opacity:.4}";
st.textContent += "#tgch .tgch-img{display:block;margin-top:5px}#tgch .tgch-img img{display:block;max-width:100%;max-height:260px;border-radius:12px;object-fit:contain}#tgch .tgch-caption{margin-top:5px}#tgch .fm .at{width:42px;height:42px;flex:none;border:1px solid #34517c;background:#101a3d;color:#19d9ff;font-size:1.45rem;padding:0}";
st.textContent += "#tgch .tgch-maint{position:absolute;inset:0;z-index:100;background:rgba(5,10,28,.97);backdrop-filter:blur(9px);display:flex;align-items:center;justify-content:center;padding:26px;text-align:center}#tgch .tgch-maint-card{max-width:310px;border:1px solid rgba(25,217,255,.35);border-radius:22px;padding:26px 20px;background:linear-gradient(155deg,#13244d,#080d24)}#tgch .tgch-maint-icon{font-size:2.2rem;margin-bottom:12px}#tgch .tgch-maint h3{margin:0 0 10px;color:#fff}#tgch .tgch-maint p{color:#c5d3f3;font-size:.9rem;line-height:1.5}#tgch .tgch-countdown{display:block;margin-top:17px;color:#19d9ff;font-size:1.2rem}";
document.head.appendChild(st);
function pintarCab(){
if(!hor)return;
var h=(info&&info.horario)||"08:00 AM a 02:00 AM";
hor.textContent=h;
if(!info){estTxt.textContent="";return}
if(estadoChat==="active"){estDot.className="dot on";estTxt.textContent="Atención con asesor"}
else if(estadoChat==="survey_pending"){estDot.className="dot";estTxt.textContent="Encuesta pendiente"}
else{estDot.className="dot"+(info.abierto?" on":"");estTxt.textContent=info.abierto?"Asesor disponible ahora":"Fuera de horario · te respondemos desde las "+h.split(" a ")[0]}}
function burbuja(m){
var cab="";
if(m.de_admin)cab='<div class="who'+(m.bot?"":" as")+'">'+(m.bot?ICO_BOT+"Asistente virtual":ICO_USER+"Asesor TIEN GAMES")+'</div>';
return '<div class="m '+(m.de_admin?"ad":"yo")+'">'+cab+htmlContenido(m.cuerpo)+'<small>'+esc(hora(m.created_at))+'</small></div>'}
function pintar(){
if(!lista)return;
var cerca=lista.scrollHeight-lista.scrollTop-lista.clientHeight<90;
var h='<div class="m ad"><div class="who">'+ICO_BOT+'Asistente virtual</div>'+esc((info&&info.saludo)||SALUDO_DEF)+'</div>';
var ult="";
msgs.filter(function(m){return visibles[m.id]}).forEach(function(m){
var d=dia(m.created_at);
if(d!==ult){h+='<div class="day">'+esc(d)+'</div>';ult=d}
h+=burbuja(m)});
if(escribiendo)h+='<div class="tp"><div class="who">'+ICO_BOT+'Asistente virtual está escribiendo</div><span class="d"></span><span class="d"></span><span class="d"></span></div>';
lista.innerHTML=h;resolverImagenes(lista);
if(forzar||cerca){lista.scrollTop=lista.scrollHeight;forzar=false}}
function insignia(){
var n=msgs.filter(function(m){return m.de_admin&&!m.leido}).length;
badge.style.display=n?"block":"none";
badge.textContent=n>9?"9+":String(n);
btn.classList.toggle("pulse",n>0&&!abierto);
if(abierto)badge.style.display="none"}
async function cargarEstadoAtencion(){
var r=await db.from("chat_atenciones").select("id,status").eq("user_id",uid).in("status",["active","survey_pending"]).order("requested_at",{ascending:false}).limit(1).maybeSingle();
if(r.error)return;
atencion=r.data||null;
estadoChat=atencion?atencion.status:"normal";
if(panelEncuesta){
panelEncuesta.classList.toggle("on",estadoChat==="survey_pending");
var bloqueo=estadoChat==="survey_pending";
inp.disabled=bloqueo;env.disabled=bloqueo||!inp.value.trim();
box.querySelectorAll(".qr button").forEach(function(b){b.disabled=estadoChat!=="normal"});
if(estadoChat==="active"){
estTxt.textContent="Atención con asesor";estDot.className="dot on";
}else if(estadoChat==="survey_pending"){
estTxt.textContent="Encuesta pendiente";estDot.className="dot";
}}
}
async function solicitarAsesor(){
if(bloqueoActivo()){mostrarBloqueo();return}
if(estadoChat!=="normal")return;
var r=await db.rpc("solicitar_asesor_chat");
if(r.error){var er=box.querySelector(".er");er.textContent="No se pudo solicitar un asesor. Probá de nuevo.";return}
await cargarEstadoAtencion();await refrescar();
}
async function enviarEncuesta(e){
e.preventDefault();
if(!atencion||estadoChat!=="survey_pending")return;
var rating=Number(panelEncuesta.dataset.rating||0);
var resolved=panelEncuesta.querySelector("select").value;
var comment=panelEncuesta.querySelector("textarea").value.trim();
var msg=panelEncuesta.querySelector(".msg");
if(!rating){msg.textContent="Elegí una calificación del 1 al 5.";return}
var r=await db.rpc("enviar_encuesta_chat",{p_atencion:atencion.id,p_rating:rating,p_resolved:resolved,p_comment:comment});
if(r.error){msg.textContent="No se pudo guardar. Intentá otra vez.";return}
panelEncuesta.classList.remove("on");atencion=null;estadoChat="normal";
inp.disabled=false;env.disabled=!inp.value.trim();
msg.textContent="¡Gracias! Tu evaluación fue guardada.";
await cargarEstadoAtencion();
}
async function cargarInfo(){
var r=await db.rpc("chat_info");
if(!r.error&&r.data)info=r.data;
tInfo=Date.now();pintarCab();pintar()}
async function procesarCola(){
if(corriendo)return;
corriendo=true;
while(cola.length){
var m=cola.shift();
escribiendo=true;forzar=true;pintar();
await sleep(900+Math.min(2200,String(m.cuerpo||"").length*14));
visibles[m.id]=true;escribiendo=false;forzar=true;pintar();
if(cola.length)await sleep(350)}
corriendo=false}
async function refrescar(){
var r=await db.from("mensajes").select("id,de_admin,cuerpo,leido,created_at,bot").eq("user_id",uid).order("created_at",{ascending:true}).limit(200);
if(r.error)return;
var data=(r.data||[]).slice().sort(function(a,b){return a.created_at<b.created_at?-1:(a.created_at>b.created_at?1:((a.de_admin?1:0)-(b.de_admin?1:0)))});
data.forEach(function(m){
if(conocidos[m.id])return;
conocidos[m.id]=true;
if(!primera&&abierto&&m.de_admin&&m.bot){cola.push(m)}else{visibles[m.id]=true}});
primera=false;
msgs=data;
if(abierto&&msgs.some(function(m){return m.de_admin&&!m.leido})){
await db.rpc("marcar_leidos_cliente");
msgs.forEach(function(m){m.leido=true})}
pintar();insignia();
if(cola.length)procesarCola();
if(Date.now()-tInfo>60000)cargarInfo()}
function abrir(txt){
abierto=true;box.classList.add("on");btn.style.display="none";mostrarBloqueo();
if(txt&&!inp.value){inp.value=txt;env.disabled=false}
forzar=true;cargarInfo();refrescar();
setTimeout(function(){inp.focus()},80)}
function cerrar(){abierto=false;box.classList.remove("on");btn.style.display="";insignia()}

async function pausaReintento(n){
 return new Promise(function(resolve){
  setTimeout(resolve,[500,1200,2500][n]||2500);
 });
}

async function enviarTexto(txt){
 if(bloqueoActivo()){mostrarBloqueo();return false}
 txt=String(txt||"").trim();
 if(!txt)return true;
 if(estadoChat==="survey_pending")return false;

 var er=box.querySelector(".er");
 er.textContent="";

 var esImagen=txt.indexOf("[[TGIMG:")===0;
 var r=null;
 var detalle="";

 for(var intento=0;intento<3;intento++){
  try{
   if(esImagen){
    // Evita duplicar mensajes si el servidor recibió el primero
    // pero la conexión se cortó antes de responder.
    var existe=await db.from("mensajes")
     .select("id")
     .eq("user_id",uid)
     .eq("de_admin",false)
     .eq("cuerpo",txt)
     .limit(1)
     .maybeSingle();

    if(existe.data){
     r={error:null};
     break;
    }

    r=await db.from("mensajes").insert({
     user_id:uid,
     de_admin:false,
     cuerpo:txt
    });
   }else{
    r=await db.functions.invoke("asistente-chat",{
     body:{message:txt}
    });
   }

   if(!r.error&&!(r.data&&r.data.error))break;

   detalle=(r.data&&r.data.error)||
    ((r.error&&r.error.message)||"Error desconocido");

   if(/401|403|no autorizado|permission|policy|row.level|ban|restricci/i.test(detalle)){
    break;
   }
  }catch(e){
   detalle=e&&e.message?e.message:String(e);
  }

  if(intento<2)await pausaReintento(intento);
 }

 if(r&&(r.error||(r.data&&r.data.error))){
  console.error("[TIEN GAMES chat] Error enviando mensaje:",detalle);

  er.textContent=/429|muchos|límite|limit/i.test(detalle)
   ?"El chat está ocupado. Esperá un momento y probá de nuevo."
   :"No se pudo enviar después de varios intentos. Tu mensaje sigue disponible para reenviar.";

  return false;
 }

 forzar=true;
 await refrescar();

 var pb=await db.from("perfiles")
  .select("ban_tipo,ban_hasta")
  .eq("id",uid)
  .maybeSingle();

 if(pb.data&&(
  pb.data.ban_tipo==="permanente"||
  (pb.data.ban_tipo==="temporal"&&
   pb.data.ban_hasta&&new Date(pb.data.ban_hasta)>new Date())
  )){
  location.reload();
 }

 return true;
}

async function enviarArchivo(file,caption){
 if(bloqueoActivo()){mostrarBloqueo();return false}
 if(!file)return false;

 var tipos={
  "image/jpeg":"jpg",
  "image/png":"png",
  "image/webp":"webp",
  "image/gif":"gif"
 };

 if(!tipos[file.type]){
  box.querySelector(".er").textContent=
   "Formato no permitido. Usá JPG, PNG, WEBP o GIF.";
  return false;
 }

 if(file.size>5242880){
  box.querySelector(".er").textContent=
   "La imagen no puede superar 5 MB.";
  return false;
 }

 var path=uid+"/"+
  (crypto.randomUUID?crypto.randomUUID():
   Date.now()+"-"+Math.random().toString(16).slice(2))+
  "."+tipos[file.type];

 var up=null;
 var detalle="";

 for(var intento=0;intento<3;intento++){
  try{
   up=await db.storage.from("chat-images").upload(
    path,
    file,
    {
     contentType:file.type,
     cacheControl:"3600",
     upsert:false
    }
   );

   if(!up.error)break;

   detalle=up.error.message||String(up.error);

   // Si el primer intento sí subió el archivo pero se perdió
   // la respuesta, comprobamos si ya existe antes de repetir.
   if(/already exists|resourcealreadyexists|keyalreadyexists/i.test(detalle)){
    var ver=await db.storage.from("chat-images").createSignedUrl(path,60);
    if(!ver.error){
     up={error:null};
     break;
    }
   }

   if(/401|403|accessdenied|policy|mime|too large|entitytoolarge|nosuchbucket/i.test(detalle)){
    break;
   }
  }catch(e){
   detalle=e&&e.message?e.message:String(e);
  }

  if(intento<2)await pausaReintento(intento);
 }

 if(!up||up.error){
  console.error("[TIEN GAMES chat] Error subiendo imagen:",{
   error:detalle,
   tipo:file.type,
   tamano:file.size
  });

  box.querySelector(".er").textContent=
   "No se pudo subir la imagen. Revisá tu conexión y probá otra vez.";

  return false;
 }

 return await enviarTexto(
  "[[TGIMG:"+path+"]]"+(caption?"\n"+caption:"")
 );
}

async function enviar(e){
 e.preventDefault();

 var v=inp.value.trim();
 var file=fileInput.files&&fileInput.files[0];

 if(!v&&!file)return;

 // No borrar la foto ni el texto hasta confirmar el envío.
 env.disabled=true;

 var ok=file
  ?await enviarArchivo(file,v)
  :await enviarTexto(v);

 if(ok===false){
  inp.value=v;

  box.querySelector(".er").textContent=
   box.querySelector(".er").textContent||
   "No se pudo enviar. Intentá de nuevo.";

  env.disabled=false;
 }else{
  inp.value="";
  fileInput.value="";
  env.disabled=true;
 }
}

function bloqueoActivo(){return Date.now()<MANTENIMIENTO_HASTA}
function mostrarBloqueo(){
 if(!box||!bloqueoActivo())return;
 var ov=box.querySelector(".tgch-maint");
 if(!ov){
  ov=document.createElement("div");
  ov.className="tgch-maint";
  ov.innerHTML='<div class="tgch-maint-card"><div class="tgch-maint-icon">🛠️</div><h3>Estamos teniendo inconvenientes</h3><p>Nuestro chat está presentando algunos inconvenientes técnicos. Estamos trabajando para solucionarlos.<br><br>Por favor, intentá nuevamente en unos minutos. Gracias por tu paciencia.</p><strong class="tgch-countdown"></strong></div>';
  box.appendChild(ov);
 }
 var reloj=ov.querySelector(".tgch-countdown");
 function tick(){
  var falta=Math.max(0,MANTENIMIENTO_HASTA-Date.now());
  if(!falta){ov.remove();clearInterval(bloqueoTimer);bloqueoTimer=null;return}
  var seg=Math.ceil(falta/1000);
  reloj.textContent="Volvemos en "+Math.floor(seg/60)+":"+String(seg%60).padStart(2,"0");
 }
 tick();
 if(!bloqueoTimer)bloqueoTimer=setInterval(tick,1000);
}
function crear(){
btn=document.createElement("button");btn.id="tgch-b";btn.type="button";btn.setAttribute("aria-label","Abrir el chat");
btn.innerHTML=ICO_CHAT+'<i style="display:none"></i>';
badge=btn.querySelector("i");
btn.onclick=function(){abrir()};
box=document.createElement("div");box.id="tgch";
box.innerHTML='<div class="hd"><div class="av">TG</div><div class="tt"><b>TIEN GAMES</b><div class="sub"><span class="dot"></span><span class="et"></span></div></div><button type="button" class="cl" aria-label="Cerrar">×</button></div><div class="survey"><b>¿Cómo fue tu atención?</b><div class="stars">'+[1,2,3,4,5].map(function(n){return '<button type="button" data-rating="'+n+'">'+n+' ★</button>'}).join("")+'</div><select><option value="yes">Sí, completamente</option><option value="partial">Parcialmente</option><option value="no">No</option></select><textarea rows="2" maxlength="2000" placeholder="Comentario (opcional)"></textarea><button type="button" class="send-survey">Enviar evaluación</button><div class="msg"></div></div><div class="ms"></div><div class="er"></div><div class="qr">'+RAPIDAS.map(function(q){return '<button type="button" data-q="'+esc(q)+'">'+esc(q)+'</button>'}).join("")+'</div><form class="fm"><button type="button" class="at" aria-label="Adjuntar imagen">＋</button><input type="file" id="tgch-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><input maxlength="1000" placeholder="Escribí tu mensaje..." autocomplete="off"><button id="tgch-send" type="submit" disabled aria-label="Enviar">'+ICO_SEND+'</button></form>';
document.body.appendChild(btn);document.body.appendChild(box);
lista=box.querySelector(".ms");inp=box.querySelector(".fm input:not([type=file])");fileInput=box.querySelector("#tgch-file");env=box.querySelector("#tgch-send");
estDot=box.querySelector(".dot");estTxt=box.querySelector(".et");hor=box.querySelector("#tgch-h");
box.querySelector(".cl").onclick=cerrar;
inp.addEventListener("input",function(){env.disabled=!inp.value.trim()&&!fileInput.files.length});
box.querySelector(".at").addEventListener("click",function(){fileInput.click()});
fileInput.addEventListener("change",function(){env.disabled=!inp.value.trim()&&!fileInput.files.length;if(fileInput.files.length)box.querySelector(".er").textContent="Imagen seleccionada: "+fileInput.files[0].name});
box.querySelector(".qr").addEventListener("click",function(e){var b=e.target.closest("button[data-q]");if(!b)return;if(b.dataset.q==="Hablar con un asesor"){solicitarAsesor();return}enviarTexto(b.dataset.q)});
panelEncuesta=box.querySelector(".survey");
panelEncuesta.querySelector(".stars").addEventListener("click",function(e){var b=e.target.closest("button[data-rating]");if(!b)return;panelEncuesta.dataset.rating=b.dataset.rating;panelEncuesta.querySelectorAll("[data-rating]").forEach(function(x){x.classList.toggle("sel",x===b)});
var labels={1:"Muy mala",2:"Mala",3:"Regular",4:"Buena",5:"Excelente"};
panelEncuesta.querySelector(".msg").textContent=labels[Number(b.dataset.rating)]});
panelEncuesta.querySelector(".send-survey").addEventListener("click",enviarEncuesta);
box.querySelector("form").addEventListener("submit",enviar)}
function ciclo(){clearTimeout(t);t=setTimeout(async function(){await cargarEstadoAtencion();await refrescar();ciclo()},abierto?5000:20000)}
async function arrancar(){
if(listo||ocupado)return;
ocupado=true;
try{
var s=await db.auth.getSession();
var u=s.data&&s.data.session&&s.data.session.user;if(!u)return;
uid=u.id;
var pf=await db.from("perfiles").select("ban_tipo,ban_hasta").eq("id",uid).maybeSingle();
if(pf.error||!pf.data)return;
var p=pf.data;
if(p.ban_tipo==="permanente"||(p.ban_tipo==="temporal"&&p.ban_hasta&&new Date(p.ban_hasta)>new Date()))return;
var ad=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",uid).maybeSingle();
if(ad.data)return;
crear();
window.tgChatAbrir=function(txt){abrir(txt)};
listo=true;
pintarCab();pintar();
await cargarInfo();
await cargarEstadoAtencion();
await refrescar();
try{db.channel("chat-"+uid).on("postgres_changes",{event:"INSERT",schema:"public",table:"mensajes",filter:"user_id=eq."+uid},function(){refrescar()}).subscribe()}catch(e){}
ciclo()
}catch(e){}finally{ocupado=false}}
(async function(){
db=await cliente();if(!db)return;
db.auth.onAuthStateChange(function(ev,s){if(s&&!listo)setTimeout(arrancar,0)});
arrancar()})();
})();
