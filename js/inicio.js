(function(){
var K="tg_inicio_ok",WA="595986113175",ov=null,t0=Date.now(),reciente=false,pill=null;
try{reciente=Date.now()-Number(sessionStorage.getItem(K)||0)<120000}catch(e){}
function load(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function css(){
if(document.getElementById("tgi-st"))return;
var s=document.createElement("style");s.id="tgi-st";
s.textContent="#tgi{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(70% 45% at 50% 0%,rgba(31,107,255,.45),transparent 70%),#050a1c;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;transition:opacity .45s ease}#tgi.out{opacity:0;pointer-events:none}#tgi .w{max-width:360px;width:100%}#tgi .lg{font-size:12px;letter-spacing:.5em;color:#19d9ff;font-weight:800;margin-bottom:6px}#tgi h1{margin:0 0 26px;font-size:2rem;letter-spacing:.06em;background:linear-gradient(100deg,#19d9ff,#1f6bff,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent}#tgi .ring{width:54px;height:54px;margin:0 auto 18px;border-radius:50%;border:3px solid rgba(25,217,255,.18);border-top-color:#19d9ff;animation:tgiSpin .9s linear infinite;box-shadow:0 0 22px rgba(25,217,255,.35)}#tgi p{margin:0;color:#aab5d1;font-size:.95rem}#tgi .ic{display:none;width:58px;height:58px;margin:0 auto 16px;border-radius:50%;border:2px solid #ff6b6b;color:#ff6b6b;font-size:2rem;font-weight:800;line-height:54px;box-shadow:0 0 22px rgba(255,107,107,.4)}#tgi .er{display:none}#tgi.err .ring,#tgi.err .ld{display:none}#tgi.err .ic,#tgi.err .er{display:block}#tgi .er b{display:block;font-size:1.15rem;color:#ff6b6b;margin-bottom:6px}#tgi .er small{display:block;color:#6f7aa0;margin-top:10px;letter-spacing:.06em}#tgi .bt{display:block;width:100%;box-sizing:border-box;margin-top:16px;padding:13px;border-radius:12px;border:0;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:inherit;font-weight:800;text-decoration:none;cursor:pointer}#tgi .bt.s{background:transparent;border:1px solid #34436d;color:#aab5d1;margin-top:8px}@keyframes tgiSpin{to{transform:rotate(360deg)}}";
document.head.appendChild(s)}
function crear(){
if(ov)return;
css();
ov=document.createElement("div");ov.id="tgi";
ov.innerHTML='<div class="w"><div class="lg">BIENVENIDO A</div><h1>TIEN GAMES</h1><div class="ring"></div><div class="ic">!</div><p class="ld">Conectando con el servidor…</p><div class="er"><b id="tgi-e"></b><p id="tgi-m"></p><small id="tgi-c"></small><button class="bt" id="tgi-r" type="button">Reintentar</button><a class="bt s" id="tgi-w" target="_blank" rel="noopener">Contactar por WhatsApp</a></div></div>';
document.documentElement.appendChild(ov);
document.documentElement.style.overflow="hidden";
ov.querySelector("#tgi-r").onclick=function(){location.reload()};
ov.querySelector("#tgi-w").href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hola TIEN GAMES, no puedo conectarme a la tienda.")}
function ocultar(){
var espera=reciente?0:Math.max(0,1100-(Date.now()-t0));
setTimeout(function(){
if(!ov)return;
var o=ov;o.classList.add("out");document.documentElement.style.overflow="";
setTimeout(function(){if(o.classList.contains("out")){o.remove();if(ov===o)ov=null}},500)},espera)}
function error(t,m,c){
crear();
ov.classList.remove("out");ov.classList.add("err");
document.documentElement.style.overflow="hidden";
ov.querySelector("#tgi-e").textContent=t;
ov.querySelector("#tgi-m").textContent=m;
ov.querySelector("#tgi-c").textContent=c}
function pastilla(){
if(pill)return;
pill=document.createElement("div");
pill.textContent="TIENDA APAGADA · vista admin";
pill.setAttribute("style","position:fixed;top:10px;left:10px;z-index:9997;padding:6px 12px;border-radius:99px;background:#c0392b;color:#fff;font:800 .72rem system-ui,sans-serif;letter-spacing:.04em");
if(document.body)document.body.appendChild(pill);else document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(pill)})}
function quitarPastilla(){if(pill){pill.remove();pill=null}}
async function cliente(){
if(window.tgSupabase)return window.tgSupabase;
if(!window.supabase)await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
if(!window.tgSupabase)await load("js/supabase-config.js");
return window.tgSupabase}
async function esAdmin(db){
try{
var s=await db.auth.getSession();
var u=s.data&&s.data.session&&s.data.session.user;
if(!u)return false;
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",u.id).maybeSingle();
return !!r.data}catch(e){return false}}

// Actualizador de publicaciones: solo se activa para administradores
// cuando la tienda está apagada. Detecta nuevos commits en master.
var tgUpdateTimer=null,tgUpdateSha=null;
var TG_UPDATE_API="https://api.github.com/repos/lheg-studio/tien-games/commits/master";
var TG_UPDATE_KEY="tg_admin_update_seen_sha";
function pintarAvisoActualizacion(sha){
  var box=document.getElementById("tg-admin-updater");
  if(!box){
    box=document.createElement("div");
    box.id="tg-admin-updater";
    box.setAttribute("role","status");
    box.style.cssText="position:fixed;top:54px;left:12px;right:12px;z-index:2147483601;max-width:620px;margin:auto;padding:12px 14px;border:1px solid #19d9ff88;border-radius:14px;background:linear-gradient(110deg,#10264b,#071326);color:#eafaff;box-shadow:0 8px 28px #0009;font:600 13px system-ui;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap";
    box.innerHTML='<span>🔄 Hay una nueva publicación de TIEN GAMES.</span><button type="button" id="tg-admin-updater-btn" style="border:0;border-radius:9px;padding:9px 13px;background:#19d9ff;color:#06101d;font-weight:900;cursor:pointer">Actualizar ahora</button>';
    document.body.appendChild(box);
    box.querySelector("button").addEventListener("click",function(){
      if(tgUpdateSha){
        try{sessionStorage.setItem(TG_UPDATE_KEY,tgUpdateSha)}catch(e){}
      }
      var u=new URL(location.href);
      u.searchParams.set("tg_admin_refresh",String(Date.now()));
      location.replace(u.toString());
    });
  }
  box.style.display="flex";
}
function ocultarAvisoActualizacion(){
  var box=document.getElementById("tg-admin-updater");
  if(box)box.remove();
}
async function comprobarPublicacion(){
  try{
    var r=await fetch(TG_UPDATE_API,{
      cache:"no-store",
      headers:{"Accept":"application/vnd.github+json"}
    });
    if(!r.ok)return;
    var data=await r.json();
    if(!data||!data.sha)return;
    tgUpdateSha=data.sha;
    var visto=null;
    try{visto=sessionStorage.getItem(TG_UPDATE_KEY)}catch(e){}
    if(!visto){
      try{sessionStorage.setItem(TG_UPDATE_KEY,tgUpdateSha)}catch(e){}
      return;
    }
    if(visto!==tgUpdateSha)pintarAvisoActualizacion(tgUpdateSha);
  }catch(e){
    // Si GitHub no responde, no interrumpe el acceso administrativo.
  }
}
function iniciarMonitorActualizaciones(){
  if(tgUpdateTimer)return;
  comprobarPublicacion();
  tgUpdateTimer=setInterval(comprobarPublicacion,60000);
}
function detenerMonitorActualizaciones(){
  if(tgUpdateTimer){clearInterval(tgUpdateTimer);tgUpdateTimer=null}
  ocultarAvisoActualizacion();
}

async function revisar(){
try{
var db=await cliente();
if(!db)throw new Error("sin cliente");
var r=await Promise.race([
db.from("tienda_estado").select("activa,mensaje,simulacion_caida_hasta").eq("id",1).maybeSingle(),
new Promise(function(_,no){setTimeout(function(){no(new Error("timeout"))},9000)})]);
if(r.error)throw r.error;
var d=r.data;
if(d&&d.simulacion_caida_hasta&&new Date(d.simulacion_caida_hasta).getTime()>Date.now()){
detenerMonitorActualizaciones();
error("SUPABASE NO DISPONIBLE","No se pudo establecer conexión con los servicios de TIEN GAMES. Estamos trabajando para restablecer el servicio.","SIMULACIÓN DE CAÍDA · ERROR 503");
return}
if(d&&d.activa===false){
if(await esAdmin(db)){pastilla();iniciarMonitorActualizaciones();ocultar();return}
detenerMonitorActualizaciones();
error("Error de conexión con el servidor",d.mensaje||"La tienda está apagada por el momento. Volvé a intentar en unos minutos.","ERROR 503 · SERVICIO NO DISPONIBLE");
return}
detenerMonitorActualizaciones();
quitarPastilla();
try{sessionStorage.setItem(K,String(Date.now()))}catch(e){}
ocultar()
}catch(e){
error("SERVICIO TEMPORALMENTE NO DISPONIBLE","Estamos experimentando inconvenientes técnicos. Nuestro equipo está trabajando para restablecer el servicio. Intentá nuevamente en unos minutos.","SERVICIO NO DISPONIBLE")}}
if(!reciente)crear();
revisar();
setInterval(revisar,5000);
})();
