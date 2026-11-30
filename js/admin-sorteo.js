(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,ov=null,ru=null,ruActiva=false,pend=[],pj=null,tq=null;
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function rango(s){var a=new Date(s+"T12:00:00"),b=new Date(a.getTime()+6*86400000);var f=function(x){return x.toLocaleDateString("es-PY",{day:"numeric",month:"short"})};return f(a)+" al "+f(b)}
var NOM={"free-fire":"Free Fire","pubg-mobile":"PUBG Mobile","blood-strike":"Blood Strike","roblox":"Roblox"};
function corto(n){var p=String(n||"").trim().split(/\s+/);return (p[0]||"Cliente")+(p[1]?" "+p[1].charAt(0)+".":"")}
function mezclar(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
var st=document.createElement("style");
st.textContent="#tgs-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgs-ov.on{display:block}#tgs-ov .w{max-width:620px;margin:0 auto}#tgs-ov .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#tgs-ov h2{margin:0;font-size:1.25rem}#tgs-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgs-ov button:disabled{opacity:.6}#tgs-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgs-ov .c{background:#0d1230;border:1px solid rgba(31,107,255,.5);border-radius:16px;padding:14px;margin:10px 0}#tgs-ov .pen{border-color:#f59e0b;background:rgba(245,158,11,.08)}#tgs-ov .kp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}#tgs-ov .kp div{background:rgba(255,255,255,.05);border-radius:12px;padding:9px 10px}#tgs-ov small{display:block;color:#aab5d1;margin-top:2px;overflow-wrap:anywhere}#tgs-ov .kp small{font-size:.66rem;letter-spacing:.05em;text-transform:uppercase}#tgs-ov .kp b{font-size:1.25rem}#tgs-ov .go{width:100%;margin-top:4px;padding:13px;background:linear-gradient(100deg,#19d9ff,#1f6bff);font-size:.95rem}#tgs-ov .go:disabled{opacity:.5;background:#252b43}#tgs-ov .sec{width:100%;margin-top:8px;padding:12px;background:#10183a;border:1px solid #34436d}#tgs-ov .h{padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}#tgs-ov .h button{padding:6px 10px;font-size:.75rem;margin-top:6px}#tgs-ov .top{display:flex;justify-content:space-between;align-items:center;gap:10px}#tgs-ov .r2{background:#c0392b}#tgs-ov .g2{background:#12a150}#tgs-ov .pill{font-size:.66rem;font-weight:800;padding:2px 9px;border-radius:99px;margin-left:6px;vertical-align:middle}#tgs-ov .pill.on{background:#12a150}#tgs-ov .pill.off{background:#6b7280}#tgs-ov .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#tgs-ov .ab{margin:0;padding:10px 6px;font-size:.8rem;width:100%;background:#10183a;border:1px solid #34436d}#tgs-ov .sec2{padding:7px 11px;font-size:.76rem;background:#10183a;border:1px solid #34436d}#tgs-ov .add{margin-top:10px}#tgs-ov input.bq{width:100%;box-sizing:border-box;padding:11px;margin:6px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgs-ov .nc{width:64px;box-sizing:border-box;padding:8px;margin:0 0 4px;border-radius:8px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgs-ov .pi.ex{opacity:.75}#tgs-ru{position:fixed;inset:0;z-index:9700;background:radial-gradient(70% 45% at 50% 0%,rgba(31,107,255,.35),transparent 70%),#050a1c;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;text-align:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:auto}#tgs-ru h3{margin:0;font-size:1.25rem}#tgs-ru small{display:block;color:#aab5d1}#tgs-ru .fl{width:min(80vw,300px);text-align:left}#tgs-ru input{width:100%;box-sizing:border-box;padding:12px;margin:4px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgs-ru .wh{position:relative;width:min(78vw,300px);height:min(78vw,300px);margin:14px 0}#tgs-ru .wheel{position:absolute;inset:0;border-radius:50%;border:6px solid rgba(255,255,255,.25);box-shadow:0 0 40px rgba(31,107,255,.5);overflow:hidden}#tgs-ru .wheel span{position:absolute;left:50%;height:18px;line-height:18px;width:46%;transform-origin:0 50%;text-align:right;padding-right:12px;box-sizing:border-box;font-size:.72rem;font-weight:800;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);white-space:nowrap;overflow:hidden}#tgs-ru .ptr{position:absolute;top:-14px;left:50%;margin-left:-14px;width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:28px solid #fff;z-index:2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}#tgs-ru .hub{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:#0d1230;border:4px solid #fff;z-index:1}#tgs-ru button{width:min(80vw,300px);padding:13px 22px;border:0;border-radius:12px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgs-ru button:disabled{opacity:.6}#tgs-ru .go{background:linear-gradient(100deg,#19d9ff,#1f6bff)}#tgs-ru .x{background:#10183a;border:1px solid #34436d;color:#aab5d1}#tgs-ru .gn{font-size:2rem;font-weight:800;margin:2px 0;overflow-wrap:anywhere}.tgs-cf{position:fixed;top:-20px;width:8px;height:14px;opacity:.95;animation-name:tgsFall;animation-timing-function:linear;animation-fill-mode:forwards;pointer-events:none}@keyframes tgsFall{from{transform:translateY(-20px) rotate(0)}to{transform:translateY(110vh) rotate(720deg)}}";
document.head.appendChild(st);
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";btn.textContent="SORTEO";btn.onclick=abrir;
var nav=document.querySelector(".admin-tabs");
if(nav)nav.appendChild(btn);
else{btn.setAttribute("style","position:fixed;left:14px;bottom:14px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:#1f6bff;color:#fff;font:800 .9rem system-ui,sans-serif");document.body.appendChild(btn)}}
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}if(ru){ruActiva=false;ru.remove();ru=null}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgs-ov";
ov.innerHTML='<div class="w"><div class="hd"><h2>Sorteos semanales</h2><button type="button" class="x" id="tgs-x">← Cerrar</button></div><div id="tgs-b">Cargando...</div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgs-x").onclick=function(){ov.classList.remove("on")};
var cu=ov.querySelector("#tgs-b");
cu.addEventListener("click",clic);
cu.addEventListener("input",function(e){if(e.target.classList.contains("bq"))buscar(e.target)})}
ov.classList.add("on");
await cargar()}
async function cargar(){
var cuerpo=ov.querySelector("#tgs-b");
var r=await db.rpc("admin_sorteo_resumen");
if(r.error||!r.data){cuerpo.textContent="No se pudo cargar el sorteo.";return}
var d=r.data,h="",js=d.juegos||[];
pend=d.pendientes||[];
h+=pend.map(function(x){return '<div class="c pen"><b>'+esc(NOM[x.juego]||x.juego)+' · '+esc(x.premio)+'</b><small>El sorteo ya se hizo y el ganador está oculto. Los clientes no ven nada hasta que lo reveles.</small><div class="kp"><div><small>Participantes</small><b>'+x.participantes+'</b></div><div><small>Cupones</small><b>'+x.cupones+'</b></div></div><button type="button" class="go" data-a="rul" data-id="'+esc(x.id)+'">Girar la ruleta</button><button type="button" class="sec" data-a="rev" data-id="'+esc(x.id)+'">Revelar ganador</button></div>'}).join("");
var act=js.filter(function(j){return j.activo}).length;
h+='<div class="c"><div class="top"><div><b>Estado de los sorteos</b><small>'+(act===0?"Todos los sorteos están APAGADOS.":(act===js.length?"Todos los sorteos están encendidos.":act+" de "+js.length+" sorteos encendidos."))+'</small></div><button type="button" class="'+(act?"r2":"g2")+'" data-a="togall" data-v="'+(act?"0":"1")+'">'+(act?"Apagar todos":"Encender todos")+'</button></div><small>Mientras un sorteo está apagado no se generan cupones nuevos por compras y no se puede sortear. Los cupones que ya existen se conservan.</small></div>';
h+='<div class="c"><b>Semana del '+esc(rango(d.semana))+'</b><small>Cada juego tiene su propio sorteo semanal, una vez por semana. Participan los cupones de compra (1 por cada 30.000 Gs entregados en ese juego), el cupón de bienvenida de las cuentas nuevas (se usa una sola vez) y los que agregues a mano.</small></div>';
h+=js.map(function(j){return '<div class="c"><b>'+esc(j.nombre)+'</b><span class="pill '+(j.activo?"on":"off")+'">'+(j.activo?"ACTIVO":"APAGADO")+'</span><small>Premio: '+esc(j.premio)+'</small><div class="kp"><div><small>Participantes</small><b>'+j.participantes+'</b></div><div><small>Cupones</small><b>'+j.cupones+'</b></div></div><button type="button" class="go" data-a="go" data-j="'+esc(j.juego)+'" data-p="'+esc(j.premio)+'" data-nm="'+esc(j.nombre)+'"'+((!j.activo||j.ya_sorteado||j.cupones===0)?" disabled":"")+'>'+(!j.activo?"Sorteo apagado":(j.ya_sorteado?"Ya se sorteó esta semana":(j.cupones===0?"Sin participantes todavía":"Sortear "+esc(j.premio))))+'</button><div class="acts"><button type="button" class="ab" data-a="prem" data-j="'+esc(j.juego)+'" data-p="'+esc(j.premio)+'" data-nm="'+esc(j.nombre)+'">Editar premio</button><button type="button" class="ab" data-a="tog" data-j="'+esc(j.juego)+'" data-v="'+(j.activo?"0":"1")+'" data-nm="'+esc(j.nombre)+'">'+(j.activo?"Apagar sorteo":"Encender sorteo")+'</button><button type="button" class="ab" data-a="part" data-j="'+esc(j.juego)+'" style="grid-column:1/-1">'+(pj===j.juego?"Ocultar participantes":"Participantes")+'</button></div><div class="pl" id="pl-'+esc(j.juego)+'"></div></div>'}).join("");
h+='<div class="c"><b>Historial</b>'+((d.historial&&d.historial.length)?'<button type="button" class="ab" data-a="clr" style="width:auto;margin-left:10px;padding:5px 10px">Borrar historial</button>':'')+((d.historial&&d.historial.length)?d.historial.map(function(x){var pub=x.nombre_publico||x.ganador_nombre||"-";return '<div class="h"><b>'+esc(pub)+'</b> · '+esc(NOM[x.juego]||x.juego)+' · '+esc(x.premio)+'<small>Cuenta: '+esc(x.ganador_nombre||"-")+' · '+esc(x.ganador_correo||"")+(x.ganador_contacto?" · "+esc(x.ganador_contacto):"")+'</small><small>Semana del '+esc(rango(x.semana))+' · '+x.participantes+' participantes · '+x.cupones+' cupones</small>'+(x.ganador_id?'<button type="button" data-a="chat" data-id="'+esc(x.ganador_id)+'" data-n="'+esc(x.ganador_nombre||"")+'" data-c="'+esc(x.ganador_correo||"")+'">Chat</button>':'')+'</div>'}).join(""):'<small>Todavía no hay sorteos revelados.</small>')+'</div>';
cuerpo.innerHTML=h;
if(pj)abrirPanel(pj)}
function filaP(x,j){
var det=[];
if(x.bienvenida)det.push(x.bienvenida+" bienvenida");
if(x.compras)det.push(x.compras+" compra(s)");
if(x.manual)det.push(x.manual+" manual(es)");
return '<div class="pi"><div><b>'+esc(x.nombre||"Sin nombre")+'</b><small>'+esc(x.correo||"")+'</small><small>'+esc(det.join(" + "))+'</small></div><div class="pc"><b>'+x.cupones+'</b><button type="button" class="sec2" data-a="rm" data-j="'+esc(j)+'" data-u="'+esc(x.user_id)+'" data-n="'+esc(x.nombre||x.correo||"esta cuenta")+'">Quitar</button></div></div>'}
async function abrirPanel(j){
var box=ov.querySelector("#pl-"+j);
if(!box)return;
pj=j;
box.innerHTML="<small>Cargando...</small>";
var r=await db.rpc("admin_participantes",{p_juego:j});
if(r.error||!r.data){box.innerHTML="<small>No se pudo cargar la lista.</small>";return}
var ps=r.data.participantes||[],ex=r.data.excluidos||[];
var h='<div class="add"><small>Agregar un participante (recibe cupones manuales)</small><input class="bq" data-j="'+esc(j)+'" placeholder="Buscar cuenta por nombre o correo..." autocomplete="off"><div class="br"></div></div>';
h+='<small style="margin-top:12px">Participan ahora: '+ps.length+'</small>';
h+=ps.length?ps.map(function(x){return filaP(x,j)}).join(""):"<small>Todavía no hay participantes.</small>";
if(ex.length){h+='<small style="margin-top:12px">Excluidos de este sorteo</small>'+ex.map(function(x){return '<div class="pi ex"><div><b>'+esc(x.nombre||"Sin nombre")+'</b><small>'+esc(x.correo||"")+'</small></div><button type="button" class="sec2" data-a="inc" data-j="'+esc(j)+'" data-u="'+esc(x.user_id)+'">Incluir de nuevo</button></div>'}).join("")}
box.innerHTML=h}
function buscar(inp){
clearTimeout(tq);
var j=inp.dataset.j,br=inp.parentNode.querySelector(".br"),q=inp.value.trim();
if(q.length<2){br.innerHTML="";return}
tq=setTimeout(async function(){
var r=await db.rpc("admin_buscar_cuentas",{p_q:q});
if(r.error||!r.data){br.innerHTML="<small>No se pudo buscar.</small>";return}
br.innerHTML=r.data.length?r.data.map(function(x){return '<div class="pi"><div><b>'+esc(x.nombre||"Sin nombre")+'</b><small>'+esc(x.correo||"")+'</small></div><div class="pc"><input class="nc" type="number" min="1" max="20" value="1" title="Cupones"><button type="button" class="sec2" data-a="add" data-j="'+esc(j)+'" data-u="'+esc(x.id)+'">Agregar</button></div></div>'}).join(""):"<small>No se encontraron cuentas.</small>"},350)}
function clic(e){
var t=e.target.closest("button");if(!t||!t.dataset.a)return;
var a=t.dataset.a;
if(a==="go")sortear(t);
else if(a==="prem")editarPremio(t);
else if(a==="tog")alternar(t.dataset.j,t.dataset.v==="1",t.dataset.nm);
else if(a==="togall")alternar(null,t.dataset.v==="1","todos los sorteos");
else if(a==="part"){
var j=t.dataset.j;
if(pj===j){var b=ov.querySelector("#pl-"+j);if(b)b.innerHTML="";pj=null;t.textContent="Participantes"}
else{if(pj){var o=ov.querySelector("#pl-"+pj);if(o)o.innerHTML=""}abrirPanel(j);t.textContent="Ocultar participantes"}}
else if(a==="add")agregarP(t);
else if(a==="clr")borrarHist();
else if(a==="rm")quitarP(t);
else if(a==="inc")incluirP(t);
else if(a==="rul"){var p=pend.filter(function(x){return x.id===t.dataset.id})[0];if(p)abrirRuleta(p)}
else if(a==="rev"){var q=pend.filter(function(x){return x.id===t.dataset.id})[0];if(q)capaRevelar(q,false)}
else if(a==="chat")irAlChat(t.dataset.id,t.dataset.n,t.dataset.c)}
function irAlChat(id,n,c){
if(window.tgAdminChatAbrir)window.tgAdminChatAbrir(id,n,c);else alert("El chat todavía no está disponible.")}
async function borrarHist(){
if(!confirm("¿Borrar TODO el historial de sorteos? Se pierden los ganadores anteriores, los cupones vuelven a participar en el próximo sorteo y esta semana se puede sortear de nuevo. No se puede deshacer."))return;
var r=await db.rpc("admin_borrar_historial_sorteos");
if(r.error){alert("No se pudo borrar el historial.");return}
await cargar()}
async function alternar(j,encender,nombre){
var msg=encender?"¿Encender "+nombre+"?":"¿Apagar "+nombre+"? Mientras esté apagado no se generan cupones nuevos por compras y no se puede sortear. Los cupones existentes se conservan.";
if(!confirm(msg))return;
var r=await db.rpc("admin_sorteo_activo",{p_activo:encender,p_juego:j});
if(r.error){alert("No se pudo cambiar el estado.");return}
await cargar()}
async function agregarP(t){
var fila=t.closest(".pi"),n=parseInt(fila.querySelector(".nc").value,10)||1;
t.disabled=true;
var r=await db.rpc("admin_agregar_participante",{p_juego:t.dataset.j,p_user:t.dataset.u,p_cupones:n});
if(r.error){alert("No se pudo agregar: "+(r.error.message||""));t.disabled=false;return}
await cargar()}
async function quitarP(t){
if(!confirm("¿Quitar a "+t.dataset.n+" de este sorteo? Sus cupones se conservan pero no participa hasta que lo incluyas de nuevo."))return;
t.disabled=true;
var r=await db.rpc("admin_quitar_participante",{p_juego:t.dataset.j,p_user:t.dataset.u});
if(r.error){alert("No se pudo quitar.");t.disabled=false;return}
await cargar()}
async function incluirP(t){
t.disabled=true;
var r=await db.rpc("admin_reincluir_participante",{p_juego:t.dataset.j,p_user:t.dataset.u});
if(r.error){alert("No se pudo incluir de nuevo.");t.disabled=false;return}
await cargar()}
async function editarPremio(t){
var n=prompt("¿Qué se sortea en "+t.dataset.nm+"? (por ejemplo: 500 diamantes)",t.dataset.p);
if(n===null)return;
n=n.trim();if(!n)return;
var r=await db.rpc("admin_cambiar_premio",{p_juego:t.dataset.j,p_premio:n});
if(r.error){alert("No se pudo cambiar el premio.");return}
await cargar()}
async function sortear(t){
if(!confirm("¿Sortear "+t.dataset.p+" de "+t.dataset.nm+"? Solo se puede una vez por semana. El ganador quedará oculto hasta que lo reveles."))return;
t.disabled=true;t.textContent="Sorteando...";
var r=await db.rpc("admin_sortear",{p_juego:t.dataset.j});
if(r.error||!r.data){alert("No se pudo sortear: "+((r.error&&r.error.message)||"intentá de nuevo."))}
await cargar()}
async function revelar(id,nombre,premio){
var r=await db.rpc("admin_revelar_sorteo",{p_id:id,p_nombre:nombre||null,p_premio:premio||null});
if(r.error||!r.data)return null;
return r.data}
function cerrarRuleta(){
ruActiva=false;
if(ru){ru.remove();ru=null}
if(ov&&ov.classList.contains("on"))cargar()}
function confeti(){
var c=["#19d9ff","#1f6bff","#4ade80","#f59e0b","#ef4444","#ffffff"];
for(var i=0;i<46;i++){
var s=document.createElement("i");s.className="tgs-cf";
s.style.cssText="left:"+(Math.random()*100)+"vw;background:"+c[i%c.length]+";animation-delay:"+(Math.random()*1.2)+"s;animation-duration:"+(2.4+Math.random()*1.6)+"s";
ru.appendChild(s)}
setTimeout(function(){if(ru)[].forEach.call(ru.querySelectorAll(".tgs-cf"),function(e){e.remove()})},5600)}
function capaGanador(g,conf){
if(!ru){ru=document.createElement("div");ru.id="tgs-ru";document.body.appendChild(ru)}
ruActiva=true;
var pub=g.nombre_publico||g.ganador_nombre||"-";
ru.innerHTML='<small>GANADOR · '+esc(g.juego_nombre)+'</small><div class="gn">'+esc(pub)+'</div><div style="color:#4ade80;font-weight:800;font-size:1.1rem">'+esc(g.premio)+'</div>'+(g.nombre_publico&&g.nombre_publico!==g.ganador_nombre?'<small>Cuenta: '+esc(g.ganador_nombre||"")+'</small>':'')+'<small>'+esc(g.ganador_correo||"")+'</small>'+(g.ganador_contacto?'<small>Contacto en sus pedidos: '+esc(g.ganador_contacto)+'</small>':'')+'<small>Ya le llegó un mensaje de felicitación por el chat.</small>'+(g.ganador_id?'<button type="button" class="go" id="tgs-ch">Escribirle por el chat</button>':'')+'<button type="button" class="x" id="tgs-cl">Cerrar</button>';
ru.querySelector("#tgs-cl").onclick=cerrarRuleta;
var ch=ru.querySelector("#tgs-ch");
if(ch)ch.onclick=function(){cerrarRuleta();irAlChat(g.ganador_id,g.ganador_nombre,g.ganador_correo)};
if(conf)confeti()}
function capaRevelar(p,desdeRuleta){
if(!ru){ru=document.createElement("div");ru.id="tgs-ru";document.body.appendChild(ru)}
ruActiva=true;
ru.innerHTML='<h3>'+(desdeRuleta?"¡La ruleta se detuvo!":"Ganador listo")+'</h3><small>'+esc(NOM[p.juego]||p.juego)+'</small><small>Podés editar cómo se muestra antes de publicarlo. Los clientes no ven nada hasta que toques Revelar.</small><div class="fl"><small>Nombre a mostrar</small><input id="tgs-nm" maxlength="60" value="'+esc(p.ganador_nombre||"")+'"><small style="margin-top:10px">Premio</small><input id="tgs-pr" maxlength="60" value="'+esc(p.premio||"")+'"></div><button type="button" class="go" id="tgs-pub">Revelar ganador</button><button type="button" class="x" id="tgs-cl">Ahora no</button>';
ru.querySelector("#tgs-cl").onclick=cerrarRuleta;
ru.querySelector("#tgs-pub").onclick=async function(){
this.disabled=true;
var g=await revelar(p.id,ru.querySelector("#tgs-nm").value,ru.querySelector("#tgs-pr").value);
if(!g){alert("No se pudo revelar el ganador.");this.disabled=false;return}
capaGanador(g,true)}}
function abrirRuleta(p){
var gan=corto(p.ganador_nombre);
var otros=mezclar((p.candidatos||[]).filter(function(x){return x!==gan})).slice(0,9);
while(otros.length<5)otros.push("¡Suerte!");
var n=otros.length+1,k=Math.floor(Math.random()*n);
var seg=otros.slice();seg.splice(k,0,gan);
var a=360/n;
var col=["#1f6bff","#a855f7","#12a150","#f59e0b","#ef4444","#06b6d4","#ec4899","#84cc16","#6366f1","#14b8a6"];
var grad=seg.map(function(_,i){return col[i%col.length]+" "+(i*a)+"deg "+((i+1)*a)+"deg"}).join(",");
var lab=seg.map(function(s,i){return '<span style="top:calc(50% - 9px);transform:rotate('+(((i+0.5)*a)-90)+'deg)">'+esc(s)+'</span>'}).join("");
if(ru)ru.remove();
ruActiva=true;
ru=document.createElement("div");ru.id="tgs-ru";
ru.innerHTML='<h3>Sorteo de '+esc(NOM[p.juego]||p.juego)+'</h3><small>Premio: '+esc(p.premio)+'</small><div class="wh"><div class="ptr"></div><div class="wheel" id="tgs-w" style="background:conic-gradient('+grad+')">'+lab+'</div><div class="hub"></div></div><button type="button" class="go" id="tgs-spin">¡Girar la ruleta!</button><button type="button" class="x" id="tgs-cl">Cancelar</button>';
document.body.appendChild(ru);
ru.querySelector("#tgs-cl").onclick=cerrarRuleta;
ru.querySelector("#tgs-spin").onclick=function(){
this.disabled=true;this.textContent="Girando...";
ru.querySelector("#tgs-cl").style.display="none";
var w=ru.querySelector("#tgs-w");
var R=360*7-(((k+0.5)*a)+((Math.random()-0.5)*a*0.6));
w.style.transition="transform 6.5s cubic-bezier(.12,.62,.08,1)";
requestAnimationFrame(function(){requestAnimationFrame(function(){w.style.transform="rotate("+R+"deg)"})});
setTimeout(function(){if(ruActiva)capaRevelar(p,true)},7200)}}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data)boton();else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
