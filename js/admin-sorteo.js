(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,ov=null;
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function rango(s){var a=new Date(s+"T12:00:00"),b=new Date(a.getTime()+6*86400000);var f=function(x){return x.toLocaleDateString("es-PY",{day:"numeric",month:"short"})};return f(a)+" al "+f(b)}
var NOM={"free-fire":"Free Fire","pubg-mobile":"PUBG Mobile","blood-strike":"Blood Strike","roblox":"Roblox"};
var st=document.createElement("style");
st.textContent="#tgs-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgs-ov.on{display:block}#tgs-ov .w{max-width:620px;margin:0 auto}#tgs-ov .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#tgs-ov h2{margin:0;font-size:1.25rem}#tgs-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgs-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgs-ov .c{background:#0d1230;border:1px solid rgba(168,85,247,.45);border-radius:16px;padding:14px;margin:10px 0}#tgs-ov .kp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}#tgs-ov .kp div{background:rgba(255,255,255,.05);border-radius:12px;padding:9px 10px}#tgs-ov small{display:block;color:#aab5d1;margin-top:2px;overflow-wrap:anywhere}#tgs-ov .kp small{font-size:.66rem;letter-spacing:.05em;text-transform:uppercase}#tgs-ov .kp b{font-size:1.25rem}#tgs-ov .go{width:100%;margin-top:4px;padding:13px;background:linear-gradient(100deg,#a855f7,#1f6bff);font-size:.95rem}#tgs-ov .go:disabled{opacity:.5;background:#252b43}#tgs-ov .win{border-color:#12a150;background:rgba(18,161,80,.12)}#tgs-ov .win .nm{font-size:1.4rem;font-weight:800;margin:4px 0}#tgs-ov .h{padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}#tgs-ov .h button{padding:6px 10px;font-size:.75rem;margin-top:6px}";
document.head.appendChild(st);
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";btn.textContent="SORTEO";btn.onclick=abrir;
var nav=document.querySelector(".admin-tabs");
if(nav)nav.appendChild(btn);
else{btn.setAttribute("style","position:fixed;left:14px;bottom:14px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:#a855f7;color:#fff;font:800 .9rem system-ui,sans-serif");document.body.appendChild(btn)}}
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgs-ov";
ov.innerHTML='<div class="w"><div class="hd"><h2>Sorteos semanales</h2><button type="button" class="x" id="tgs-x">← Cerrar</button></div><div id="tgs-b">Cargando...</div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgs-x").onclick=function(){ov.classList.remove("on")};
ov.querySelector("#tgs-b").addEventListener("click",clic)}
ov.classList.add("on");
await cargar()}
function ganadorHtml(g){
return '<div class="c win"><small>GANADOR · '+esc(g.juego_nombre)+' · '+esc(g.premio)+'</small><div class="nm">'+esc(g.ganador_nombre||"-")+'</div><small>'+esc(g.ganador_correo||"")+'</small>'+(g.ganador_contacto?'<small>Contacto en sus pedidos: '+esc(g.ganador_contacto)+'</small>':'')+'<small>Ya le llegó un mensaje de felicitación por el chat.</small><button type="button" data-a="chat" data-id="'+esc(g.ganador_id)+'" data-n="'+esc(g.ganador_nombre||"")+'" data-c="'+esc(g.ganador_correo||"")+'" style="margin-top:10px;background:#12a150">Escribirle por el chat</button></div>'}
async function cargar(ganador){
var cuerpo=ov.querySelector("#tgs-b");
var r=await db.rpc("admin_sorteo_resumen");
if(r.error||!r.data){cuerpo.textContent="No se pudo cargar el sorteo.";return}
var d=r.data,h="";
if(ganador)h+=ganadorHtml(ganador);
h+='<div class="c"><b>Semana del '+esc(rango(d.semana))+'</b><small>Cada juego tiene su propio sorteo semanal, una vez por semana. Participan los cupones de compra (1 por cada 30.000 Gs entregados en ese juego) y el cupón de bienvenida de las cuentas nuevas, que se usa una sola vez.</small></div>';
h+=(d.juegos||[]).map(function(j){return '<div class="c"><b>'+esc(j.nombre)+'</b><small>Premio: '+esc(j.premio)+'</small><div class="kp"><div><small>Participantes</small><b>'+j.participantes+'</b></div><div><small>Cupones</small><b>'+j.cupones+'</b></div></div><button type="button" class="go" data-a="go" data-j="'+esc(j.juego)+'" data-p="'+esc(j.premio)+'" data-nm="'+esc(j.nombre)+'"'+((j.ya_sorteado||j.cupones===0)?" disabled":"")+'>'+(j.ya_sorteado?"Ya se sorteó esta semana":(j.cupones===0?"Sin participantes todavía":"Sortear "+esc(j.premio)))+'</button></div>'}).join("");
h+='<div class="c"><b>Historial</b>'+((d.historial&&d.historial.length)?d.historial.map(function(x){return '<div class="h"><b>'+esc(x.ganador_nombre||"-")+'</b> · '+esc(NOM[x.juego]||x.juego)+' · '+esc(x.premio)+'<small>'+esc(x.ganador_correo||"")+(x.ganador_contacto?" · "+esc(x.ganador_contacto):"")+'</small><small>Semana del '+esc(rango(x.semana))+' · '+x.participantes+' participantes · '+x.cupones+' cupones</small>'+(x.ganador_id?'<button type="button" data-a="chat" data-id="'+esc(x.ganador_id)+'" data-n="'+esc(x.ganador_nombre||"")+'" data-c="'+esc(x.ganador_correo||"")+'">Chat</button>':'')+'</div>'}).join(""):'<small>Todavía no hay sorteos.</small>')+'</div>';
cuerpo.innerHTML=h}
function clic(e){
var t=e.target.closest("button");if(!t||!t.dataset.a)return;
if(t.dataset.a==="go")sortear(t);
else if(t.dataset.a==="chat"){if(window.tgAdminChatAbrir)window.tgAdminChatAbrir(t.dataset.id,t.dataset.n,t.dataset.c);else alert("El chat todavía no está disponible.")}}
async function sortear(t){
if(!confirm("¿Sortear "+t.dataset.p+" de "+t.dataset.nm+"? Solo se puede una vez por semana y el ganador recibe un mensaje en el chat."))return;
t.disabled=true;t.textContent="Sorteando...";
var r=await db.rpc("admin_sortear",{p_juego:t.dataset.j});
if(r.error||!r.data){alert("No se pudo sortear: "+((r.error&&r.error.message)||"intentá de nuevo."));await cargar();return}
await cargar(r.data)}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data)boton();else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
