(function(){
var db=null,uid=null,btn=null,box=null,lista=null,inp=null,badge=null,est=null,hor=null;
var abierto=false,forzar=false,msgs=[],t=null,listo=false,ocupado=false,info=null,tInfo=0;
var SALUDO_DEF="¡Hola! Soy el asistente virtual de TIEN GAMES. Elegí una opción de abajo o escribime tu consulta.";
var RAPIDAS=["Precios","Cómo pagar","Tiempo de entrega","Sorteos","Hablar con un asesor"];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function load(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function cliente(){
for(var i=0;i<25;i++){if(window.tgSupabase)return window.tgSupabase;await sleep(200)}
try{
if(!window.supabase)await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
if(!window.tgSupabase)await load("js/supabase-config.js")
}catch(e){}
return window.tgSupabase}
var st=document.createElement("style");
st.textContent="#tgch-b{position:fixed;right:14px;bottom:14px;z-index:9996;padding:12px 18px;border:0;border-radius:99px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:800 .9rem system-ui,sans-serif;box-shadow:0 6px 22px rgba(31,107,255,.5);cursor:pointer}#tgch-b i{position:absolute;top:-6px;right:-4px;min-width:20px;height:20px;border-radius:99px;background:#ff4d4d;color:#fff;font:800 .72rem/20px system-ui,sans-serif;text-align:center;font-style:normal;padding:0 5px}#tgch{position:fixed;right:10px;left:10px;bottom:10px;margin-left:auto;max-width:420px;height:min(78vh,580px);z-index:9997;display:none;flex-direction:column;background:linear-gradient(160deg,#0f1737,#090d22);border:1px solid rgba(25,217,255,.45);border-radius:20px;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden}#tgch.on{display:flex}#tgch .hd{display:flex;justify-content:space-between;align-items:flex-start;padding:14px 16px 10px;border-bottom:1px solid rgba(255,255,255,.08)}#tgch .hd b{font-size:1rem}#tgch .hd small{display:block;color:#aab5d1;font-size:.72rem;line-height:1.3;margin-top:3px}#tgch .hd button{background:transparent;border:0;color:#aab5d1;font-size:1.4rem;cursor:pointer;padding:0 4px;width:auto;margin:0}#tgch .st{display:flex;align-items:center;gap:7px;padding:8px 16px;font-size:.78rem;color:#aab5d1;border-bottom:1px solid rgba(255,255,255,.06)}#tgch .dot{width:9px;height:9px;border-radius:50%;background:#6b7280;flex:none}#tgch .dot.on{background:#4ade80;box-shadow:0 0 8px #4ade80}#tgch .ms{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}#tgch .m{max-width:86%;padding:9px 12px;border-radius:14px;font-size:.9rem;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}#tgch .m b.bt{display:block;font-size:.68rem;color:#19d9ff;margin-bottom:3px}#tgch .m small{display:block;margin-top:3px;font-size:.66rem;opacity:.7}#tgch .m.yo{align-self:flex-end;background:#1f6bff}#tgch .m.ad{align-self:flex-start;background:#10183a;border:1px solid rgba(25,217,255,.35)}#tgch .er{color:#ff8b8b;font-size:.78rem;padding:0 12px 4px;min-height:1em}#tgch .qr{display:flex;gap:6px;overflow-x:auto;padding:8px 10px 0;scrollbar-width:none}#tgch .qr button{flex:none;width:auto;margin:0;padding:7px 12px;border-radius:99px;border:1px solid #34436d;background:#10183a;color:#cdd5f0;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer}#tgch .fm{display:flex;gap:8px;padding:10px}#tgch .fm input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit;margin:0}#tgch .fm button{width:auto;margin:0;padding:0 16px;border:0;border-radius:12px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:inherit;font-weight:800;cursor:pointer}";
document.head.appendChild(st);
function pintarCab(){
if(!hor)return;
var h=(info&&info.horario)||"08:00 AM a 02:00 AM";
hor.textContent=h;
if(!info){est.querySelector("span").textContent="";return}
est.querySelector(".dot").className="dot"+(info.abierto?" on":"");
est.querySelector("span").textContent=info.abierto?"Asesor disponible ahora":"Fuera de horario: te respondemos desde las "+h.split(" a ")[0]}
function pintar(){
if(!lista)return;
var cerca=lista.scrollHeight-lista.scrollTop-lista.clientHeight<80;
var sal='<div class="m ad"><b class="bt">Asistente virtual</b>'+esc((info&&info.saludo)||SALUDO_DEF)+'</div>';
lista.innerHTML=sal+msgs.map(function(m){return '<div class="m '+(m.de_admin?"ad":"yo")+'">'+((m.de_admin&&m.bot)?'<b class="bt">Asistente virtual</b>':'')+esc(m.cuerpo)+'<small>'+esc(new Date(m.created_at).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"}))+'</small></div>'}).join("");
if(forzar||cerca){lista.scrollTop=lista.scrollHeight;forzar=false}}
function insignia(){
var n=msgs.filter(function(m){return m.de_admin&&!m.leido}).length;
badge.style.display=(n&&!abierto)?"block":"none";
badge.textContent=n>9?"9+":String(n)}
async function cargarInfo(){
var r=await db.rpc("chat_info");
if(!r.error&&r.data)info=r.data;
tInfo=Date.now();pintarCab();pintar()}
async function refrescar(){
var r=await db.from("mensajes").select("id,de_admin,cuerpo,leido,created_at,bot").eq("user_id",uid).order("created_at",{ascending:true}).limit(200);
if(r.error)return;
msgs=r.data||[];
if(abierto&&msgs.some(function(m){return m.de_admin&&!m.leido})){
await db.rpc("marcar_leidos_cliente");
msgs.forEach(function(m){m.leido=true})}
pintar();insignia();
if(Date.now()-tInfo>60000)cargarInfo()}
function abrir(txt){
abierto=true;box.classList.add("on");btn.style.display="none";
if(txt&&!inp.value)inp.value=txt;
forzar=true;cargarInfo();refrescar();
setTimeout(function(){inp.focus()},60)}
function cerrar(){abierto=false;box.classList.remove("on");btn.style.display="";insignia()}
async function enviarTexto(txt){
txt=String(txt||"").trim();if(!txt)return true;
var er=box.querySelector(".er");er.textContent="";
var r=await db.from("mensajes").insert({user_id:uid,de_admin:false,cuerpo:txt});
if(r.error){er.textContent=/demasiados/i.test(r.error.message||"")?"Enviaste muchos mensajes. Esperá un rato.":"No se pudo enviar. Probá de nuevo.";return false}
forzar=true;await refrescar();
var pb=await db.from("perfiles").select("ban_tipo,ban_hasta").eq("id",uid).maybeSingle();
if(pb.data&&(pb.data.ban_tipo==="permanente"||(pb.data.ban_tipo==="temporal"&&pb.data.ban_hasta&&new Date(pb.data.ban_hasta)>new Date())))location.reload();
return true}
async function enviar(e){
e.preventDefault();
var v=inp.value.trim();if(!v)return;
inp.value="";
var ok=await enviarTexto(v);
if(ok===false)inp.value=v}
function crear(){
btn=document.createElement("button");btn.id="tgch-b";btn.type="button";btn.innerHTML='Chat<i style="display:none"></i>';
badge=btn.querySelector("i");
btn.onclick=function(){abrir()};
box=document.createElement("div");box.id="tgch";
box.innerHTML='<div class="hd"><div><b>Chat con TIEN GAMES</b><small>Un asesor responde todos los días de <span id="tgch-h">08:00 AM a 02:00 AM</span></small></div><button type="button" aria-label="Cerrar">×</button></div><div class="st"><span class="dot"></span><span></span></div><div class="ms"></div><div class="er"></div><div class="qr">'+RAPIDAS.map(function(q){return '<button type="button" data-q="'+esc(q)+'">'+esc(q)+'</button>'}).join("")+'</div><form class="fm"><input maxlength="1000" placeholder="Escribí tu mensaje..." autocomplete="off"><button type="submit">Enviar</button></form>';
document.body.appendChild(btn);document.body.appendChild(box);
lista=box.querySelector(".ms");inp=box.querySelector("input");
est=box.querySelector(".st");hor=box.querySelector("#tgch-h");
box.querySelector(".hd button").onclick=cerrar;
box.querySelector(".qr").addEventListener("click",function(e){var b=e.target.closest("button[data-q]");if(b)enviarTexto(b.dataset.q)});
box.querySelector("form").addEventListener("submit",enviar)}
function ciclo(){clearTimeout(t);t=setTimeout(async function(){await refrescar();ciclo()},abierto?5000:20000)}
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
await refrescar();
try{db.channel("chat-"+uid).on("postgres_changes",{event:"INSERT",schema:"public",table:"mensajes",filter:"user_id=eq."+uid},function(){refrescar()}).subscribe()}catch(e){}
ciclo()
}catch(e){}finally{ocupado=false}}
(async function(){
db=await cliente();if(!db)return;
db.auth.onAuthStateChange(function(ev,s){if(s&&!listo)setTimeout(arrancar,0)});
arrancar()})();
})();
