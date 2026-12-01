(function(){
var HORARIO="todos los días de 8:00 a 2:00";
var OPC=[
{k:"pedido",t:"Estado de mi pedido",r:"Podés ver el estado de tus pedidos en tu cuenta, en la sección de pedidos. Si lleva mucho tiempo sin cambiar, tocá Hablar con un agente."},
{k:"entrega",t:"Tiempos de entrega",r:"Entregamos lo antes posible dentro del horario de atención ("+HORARIO+"). Si tu pedido demora, hablá con un agente."},
{k:"sorteo",t:"Sorteos y cupones",r:"Cada juego tiene un sorteo semanal. Ganás 1 cupón por cada 30.000 Gs entregados en ese juego, y las cuentas nuevas tienen un cupón de bienvenida."},
{k:"reclamo",t:"Hacer un reclamo",r:"Lamentamos el inconveniente. Tocá Hablar con un agente y contanos qué pasó, con tu número de pedido si lo tenés."},
{k:"agente",t:"Hablar con un agente"}];
var db=null,uid=null,btn=null,box=null,lista=null,inp=null,badge=null,abierto=false,forzar=false,msgs=[],t=null,listo=false,ocupado=false,modo="bot",botLog=[];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function load(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function enHorario(){var h=+new Date().toLocaleString("en-GB",{timeZone:"America/Asuncion",hour:"2-digit",hourCycle:"h23"});return h>=8||h<2}
async function cliente(){
for(var i=0;i<25;i++){if(window.tgSupabase)return window.tgSupabase;await sleep(200)}
try{
if(!window.supabase)await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
if(!window.tgSupabase)await load("js/supabase-config.js")
}catch(e){}
return window.tgSupabase}
var st=document.createElement("style");
st.textContent="#tgch-b{position:fixed;right:14px;bottom:14px;z-index:9996;padding:12px 18px;border:0;border-radius:99px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:800 .9rem system-ui,sans-serif;box-shadow:0 6px 22px rgba(31,107,255,.5);cursor:pointer}#tgch-b i{position:absolute;top:-6px;right:-4px;min-width:20px;height:20px;border-radius:99px;background:#ff4d4d;color:#fff;font:800 .72rem/20px system-ui,sans-serif;text-align:center;font-style:normal;padding:0 5px}#tgch{position:fixed;right:10px;left:10px;bottom:10px;margin-left:auto;max-width:420px;height:min(72vh,540px);z-index:9997;display:none;flex-direction:column;background:linear-gradient(160deg,#0f1737,#090d22);border:1px solid rgba(25,217,255,.45);border-radius:20px;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden}#tgch.on{display:flex}#tgch .hd{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08)}#tgch .hd b{font-size:1rem}#tgch .hd small{display:block;color:#aab5d1;font-size:.72rem}#tgch .hd button{background:transparent;border:0;color:#aab5d1;font-size:1.4rem;cursor:pointer;padding:0 4px;width:auto;margin:0}#tgch .ms{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}#tgch .m{max-width:82%;padding:9px 12px;border-radius:14px;font-size:.9rem;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}#tgch .m small{display:block;margin-top:3px;font-size:.66rem;opacity:.7}#tgch .m.yo{align-self:flex-end;background:#1f6bff}#tgch .m.ad{align-self:flex-start;background:#10183a;border:1px solid rgba(25,217,255,.35)}#tgch .vc{margin:auto;text-align:center;color:#aab5d1;font-size:.88rem;padding:0 18px}#tgch .op{display:flex;flex-direction:column;gap:6px;margin-top:4px}#tgch .op button{width:auto;margin:0;padding:11px;border-radius:12px;border:1px solid #34436d;background:#10183a;color:#19d9ff;font:inherit;font-size:.88rem;font-weight:700;cursor:pointer}#tgch .op button.ag{background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;border:0}#tgch .er{color:#ff8b8b;font-size:.78rem;padding:0 12px 6px;min-height:1em}#tgch .fm{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(255,255,255,.08)}#tgch .fm input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit;margin:0}#tgch .fm button{width:auto;margin:0;padding:0 16px;border:0;border-radius:12px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:inherit;font-weight:800;cursor:pointer}";
document.head.appendChild(st);
function hora(d){return esc(new Date(d).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"}))}
function pintar(){
if(!lista)return;
var fm=box.querySelector(".fm");
if(modo==="bot"){
fm.style.display="none";
var h='<div class="m ad">¡Hola! Soy el asistente automático de TIEN GAMES. Atendemos '+esc(HORARIO)+'. ¿En qué te puedo ayudar?</div>';
h+=botLog.map(function(x){return '<div class="m '+(x.yo?"yo":"ad")+'">'+esc(x.yo||x.bot)+'</div>'}).join("");
h+='<div class="op">'+OPC.map(function(o){return '<button type="button" data-o="'+o.k+'"'+(o.k==="agente"?' class="ag"':'')+'>'+esc(o.t)+'</button>'}).join("")+'</div>';
lista.innerHTML=h;lista.scrollTop=lista.scrollHeight;return}
fm.style.display="flex";
var cerca=lista.scrollHeight-lista.scrollTop-lista.clientHeight<80;
var h2=msgs.map(function(m){return '<div class="m '+(m.de_admin?"ad":"yo")+'">'+esc(m.cuerpo)+'<small>'+hora(m.created_at)+'</small></div>'}).join("");
if(!msgs.length)h2='<div class="vc">Escribinos tu consulta o reclamo. Te respondemos por acá.</div>';
if(!enHorario())h2+='<div class="vc" style="margin:6px auto 0">Ahora estamos fuera de horario ('+esc(HORARIO)+'). Dejá tu mensaje y te respondemos apenas abramos.</div>';
lista.innerHTML=h2;
if(forzar||cerca){lista.scrollTop=lista.scrollHeight;forzar=false}}
function insignia(){
var n=msgs.filter(function(m){return m.de_admin&&!m.leido}).length;
badge.style.display=(n&&!abierto)?"block":"none";
badge.textContent=n>9?"9+":String(n)}
async function refrescar(){
var r=await db.from("mensajes").select("id,de_admin,cuerpo,leido,created_at").eq("user_id",uid).order("created_at",{ascending:true}).limit(200);
if(r.error)return;
msgs=r.data||[];
if(modo==="bot"&&msgs.length){modo="agente";forzar=true}
if(abierto&&msgs.some(function(m){return m.de_admin&&!m.leido})){
await db.rpc("marcar_leidos_cliente");
msgs.forEach(function(m){m.leido=true})}
if(modo==="agente")pintar();
insignia()}
function abrir(txt){
abierto=true;box.classList.add("on");btn.style.display="none";
if(txt){modo="agente";if(!inp.value)inp.value=txt}
forzar=true;pintar();refrescar();
setTimeout(function(){if(modo==="agente")inp.focus()},60)}
function cerrar(){abierto=false;box.classList.remove("on");btn.style.display="";insignia()}
async function elegir(k){
var o=OPC.filter(function(x){return x.k===k})[0];if(!o)return;
if(k!=="agente"){botLog.push({yo:o.t},{bot:o.r});pintar();return}
var er=box.querySelector(".er");er.textContent="";
var r=await db.from("mensajes").insert({user_id:uid,de_admin:false,cuerpo:"Hola, quiero hablar con un agente."});
if(r.error){er.textContent=/demasiados/i.test(r.error.message||"")?"Enviaste muchos mensajes. Esperá un rato.":"No se pudo conectar con un agente. Probá de nuevo.";return}
modo="agente";forzar=true;await refrescar();setTimeout(function(){inp.focus()},60)}
async function enviar(e){
e.preventDefault();
var txt=inp.value.trim();if(!txt)return;
var er=box.querySelector(".er");er.textContent="";
inp.value="";
var r=await db.from("mensajes").insert({user_id:uid,de_admin:false,cuerpo:txt});
if(r.error){inp.value=txt;er.textContent=/demasiados/i.test(r.error.message||"")?"Enviaste muchos mensajes. Esperá un rato.":"No se pudo enviar. Probá de nuevo.";return}
forzar=true;await refrescar();var pb=await db.from("perfiles").select("ban_tipo,ban_hasta").eq("id",uid).maybeSingle();if(pb.data&&(pb.data.ban_tipo==="permanente"||(pb.data.ban_tipo==="temporal"&&pb.data.ban_hasta&&new Date(pb.data.ban_hasta)>new Date())))location.reload()}
function crear(){
btn=document.createElement("button");btn.id="tgch-b";btn.type="button";btn.innerHTML='Chat<i style="display:none"></i>';
badge=btn.querySelector("i");
btn.onclick=function(){abrir()};
box=document.createElement("div");box.id="tgch";
box.innerHTML='<div class="hd"><div><b>Chat con TIEN GAMES</b><small>Atención '+esc(HORARIO)+'</small></div><button type="button" aria-label="Cerrar">×</button></div><div class="ms"></div><div class="er"></div><form class="fm" style="display:none"><input maxlength="1000" placeholder="Escribí tu mensaje..." autocomplete="off"><button type="submit">Enviar</button></form>';
document.body.appendChild(btn);document.body.appendChild(box);
lista=box.querySelector(".ms");inp=box.querySelector("input");
box.querySelector(".hd button").onclick=cerrar;
lista.addEventListener("click",function(e){var b=e.target.closest("button[data-o]");if(b)elegir(b.dataset.o)});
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
await refrescar();
try{db.channel("chat-"+uid).on("postgres_changes",{event:"INSERT",schema:"public",table:"mensajes",filter:"user_id=eq."+uid},function(){refrescar()}).subscribe()}catch(e){}
ciclo()
}catch(e){}finally{ocupado=false}}
(async function(){
db=await cliente();if(!db)return;
db.auth.onAuthStateChange(function(ev,s){if(s&&!listo)setTimeout(arrancar,0)});
arrancar()})();
})();
