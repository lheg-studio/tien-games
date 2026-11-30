(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,badge=null,ov=null,actual=null,chats=[],iniciado=false;
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function hora(d){return new Date(d).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})}
var st=document.createElement("style");
st.textContent="#tgm-ov{position:fixed;inset:0;z-index:9600;background:#050a1c;color:#fff;display:none;flex-direction:column;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}#tgm-ov.on{display:flex}#tgm-ov .hd{display:flex;align-items:center;gap:10px;padding:12px;border-bottom:1px solid rgba(255,255,255,.1)}#tgm-ov .tt{flex:1;min-width:0}#tgm-ov .tt b{display:block;overflow-wrap:anywhere}#tgm-ov .tt small{color:#aab5d1;display:block;overflow-wrap:anywhere}#tgm-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgm-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgm-ov .bd{flex:1;overflow-y:auto;padding:12px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}#tgm-ov .ch{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px;margin:8px 0;border-radius:14px;background:#0d1230;border:1px solid rgba(101,165,255,.28);cursor:pointer}#tgm-ov .ch b{display:block;overflow-wrap:anywhere}#tgm-ov .ch small{color:#aab5d1;display:block;overflow-wrap:anywhere}#tgm-ov .ch .n{flex:none;min-width:22px;height:22px;border-radius:99px;background:#ff4d4d;font-size:.75rem;font-weight:800;text-align:center;line-height:22px;padding:0 6px}#tgm-ov .m{max-width:82%;padding:9px 12px;border-radius:14px;margin:6px 0;font-size:.92rem;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}#tgm-ov .m small{display:block;margin-top:3px;font-size:.66rem;opacity:.7}#tgm-ov .m.ad{margin-left:auto;background:#1f6bff}#tgm-ov .m.cl{background:#10183a;border:1px solid rgba(25,217,255,.35)}#tgm-ov .fm{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.1);max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}#tgm-ov .fm input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit;margin:0}#tgm-ov .vc{text-align:center;color:#aab5d1;padding:30px 10px}";
document.head.appendChild(st);
function insignia(){
var n=chats.reduce(function(a,c){return a+(c.no_leidos||0)},0);
if(!badge)return;
badge.style.display=n?"inline-block":"none";
badge.textContent=n>99?"99+":String(n)}
async function lista(){
var r=await db.rpc("admin_chats");
if(r.error||!r.data)return null;
chats=r.data;insignia();return chats}
function crearOv(){
ov=document.createElement("div");ov.id="tgm-ov";
ov.innerHTML='<div class="hd"><button type="button" class="x" id="tgm-x">← Cerrar</button><div class="tt"><b id="tgm-t">Chats</b><small id="tgm-s"></small></div></div><div class="bd" id="tgm-b"></div><form class="fm" id="tgm-f" style="display:none"><input id="tgm-i" maxlength="1000" placeholder="Escribí tu respuesta..." autocomplete="off"><button type="submit">Enviar</button></form>';
document.body.appendChild(ov);
ov.querySelector("#tgm-x").onclick=function(){if(actual){actual=null;pintarLista()}else{ov.classList.remove("on")}};
ov.querySelector("#tgm-b").addEventListener("click",function(e){var c=e.target.closest(".ch");if(c)abrirHilo(c.dataset.u)});
ov.querySelector("#tgm-f").addEventListener("submit",enviar)}
async function pintarLista(){
var d=await lista();
var b=ov.querySelector("#tgm-b");
ov.querySelector("#tgm-x").textContent="← Cerrar";
ov.querySelector("#tgm-t").textContent="Chats";
ov.querySelector("#tgm-s").textContent="";
ov.querySelector("#tgm-f").style.display="none";
if(!d){b.innerHTML='<div class="vc">No se pudieron cargar los chats.</div>';return}
b.innerHTML=d.length?d.map(function(c){return '<div class="ch" data-u="'+esc(c.user_id)+'"><div><b>'+esc(c.nombre||"Sin nombre")+'</b><small>'+esc(c.correo||"")+'</small><small>'+esc((c.ultimo||"").slice(0,70))+'</small></div>'+(c.no_leidos?'<span class="n">'+c.no_leidos+'</span>':'')+'</div>'}).join(""):'<div class="vc">Todavía no hay chats. Cuando un cliente escriba, aparece acá.</div>'}
async function abrirHilo(id,nombre,correo){
actual=id;
if(!nombre){var c=chats.filter(function(x){return x.user_id===id})[0];if(c){nombre=c.nombre;correo=c.correo}}
if(!nombre){var p=await db.from("perfiles").select("nombre,correo").eq("id",id).maybeSingle();if(p.data){nombre=p.data.nombre;correo=p.data.correo}}
ov.querySelector("#tgm-x").textContent="← Chats";
ov.querySelector("#tgm-t").textContent=nombre||"Cliente";
ov.querySelector("#tgm-s").textContent=correo||"";
ov.querySelector("#tgm-f").style.display="flex";
await cargarHilo(true)}
async function cargarHilo(forzar){
if(!actual)return;
var b=ov.querySelector("#tgm-b");
var r=await db.from("mensajes").select("id,de_admin,cuerpo,created_at,marcado,bot").eq("user_id",actual).order("created_at",{ascending:true}).limit(300);
if(r.error){b.innerHTML='<div class="vc">No se pudo cargar la conversación.</div>';return}
var cerca=b.scrollHeight-b.scrollTop-b.clientHeight<80;
b.innerHTML=(r.data||[]).map(function(m){return '<div class="m '+(m.de_admin?"ad":"cl")+'">'+esc(m.cuerpo)+(m.marcado?'<small style="color:#ff8b8b;font-weight:800;opacity:1">Mensaje ofensivo · baneo automático</small>':"")+'<small>'+esc(hora(m.created_at))+(m.bot?" · Bot automático":"")+'</small></div>'}).join("")||'<div class="vc">Sin mensajes todavía.</div>';
if(forzar||cerca)b.scrollTop=b.scrollHeight;
await db.rpc("admin_marcar_leidos",{p_user:actual});
lista()}
async function enviar(e){
e.preventDefault();
var i=ov.querySelector("#tgm-i"),txt=i.value.trim();
if(!txt||!actual)return;
i.value="";
var r=await db.from("mensajes").insert({user_id:actual,de_admin:true,cuerpo:txt});
if(r.error){i.value=txt;alert("No se pudo enviar el mensaje.");return}
await cargarHilo(true)}
async function abrir(id,nombre,correo){
if(!ov)crearOv();
ov.classList.add("on");
if(id){await abrirHilo(id,nombre,correo)}else{actual=null;await pintarLista()}}
function refrescarTodo(){
if(ov&&ov.classList.contains("on")){if(actual)cargarHilo(false);else pintarLista()}else lista()}
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";
btn.innerHTML='CHAT<i style="display:none;margin-left:5px;background:#ff4d4d;border-radius:99px;padding:1px 6px;font-style:normal;font-size:.62rem"></i>';
badge=btn.querySelector("i");
btn.onclick=function(){abrir()};
var nav=document.querySelector(".admin-tabs");
if(nav){nav.appendChild(btn)}else{btn.setAttribute("style","position:fixed;left:14px;bottom:60px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:#1f6bff;color:#fff;font:800 .9rem system-ui,sans-serif");document.body.appendChild(btn)}
window.tgAdminChatAbrir=function(id,n,c){abrir(id,n,c)};
if(!iniciado){
iniciado=true;
setInterval(refrescarTodo,8000);
try{db.channel("admin-chat").on("postgres_changes",{event:"INSERT",schema:"public",table:"mensajes"},function(){refrescarTodo()}).subscribe()}catch(e){}}
lista()}
function quitar(){
if(btn){btn.remove();btn=null;badge=null}
if(ov){ov.remove();ov=null}
actual=null;window.tgAdminChatAbrir=undefined}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data)boton();else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
