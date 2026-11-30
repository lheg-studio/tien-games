(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,ov=null,palabras=[];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fecha(d){return new Date(d).toLocaleString("es-PY",{dateStyle:"short",timeStyle:"short"})}
var st=document.createElement("style");
st.textContent="#tgf-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgf-ov.on{display:block}#tgf-ov .w{max-width:620px;margin:0 auto}#tgf-ov .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#tgf-ov h2{margin:0;font-size:1.25rem}#tgf-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgf-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgf-ov .c{background:#0d1230;border:1px solid rgba(101,165,255,.28);border-radius:16px;padding:14px;margin:10px 0}#tgf-ov small{display:block;color:#aab5d1;margin-top:3px;overflow-wrap:anywhere}#tgf-ov input{width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgf-ov .row{display:flex;gap:8px}#tgf-ov .row input{margin:0;flex:1;min-width:0}#tgf-ov .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-height:260px;overflow-y:auto}#tgf-ov .chip{display:inline-flex;align-items:center;gap:4px;padding:5px 6px 5px 11px;border-radius:99px;background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.5);font-size:.82rem}#tgf-ov .chip button{padding:0 7px;background:transparent;font-size:1.1rem;color:#ff9a9a;line-height:1}#tgf-ov .sc{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}#tgf-ov .sc b{overflow-wrap:anywhere}#tgf-ov .sc button{padding:7px 11px;font-size:.78rem;flex:none}#tgf-ov .bd{display:inline-block;font-size:.66rem;font-weight:800;padding:2px 8px;border-radius:99px;background:#c0392b;margin-top:4px}#tgf-ov .bd.ok{background:#12a150}#tgf-ov .er{color:#ff8b8b;min-height:1em;font-size:.85rem}";
document.head.appendChild(st);
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";btn.textContent="FILTRO";btn.onclick=abrir;
var nav=document.querySelector(".admin-tabs");
if(nav)nav.appendChild(btn);
else{btn.setAttribute("style","position:fixed;left:14px;bottom:106px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:#ef4444;color:#fff;font:800 .9rem system-ui,sans-serif");document.body.appendChild(btn)}}
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgf-ov";
ov.innerHTML='<div class="w"><div class="hd"><h2>Filtro del chat</h2><button type="button" class="x" id="tgf-x">← Cerrar</button></div><div class="c"><b>Palabras bloqueadas</b><small id="tgf-n"></small><small>Si un cliente escribe una de estas palabras en el chat, queda baneado solo: 7 días la primera vez y permanente si reincide. Se guardan sin acentos ni mayúsculas.</small><div class="row" style="margin-top:8px"><input id="tgf-a" maxlength="60" placeholder="Agregar palabra o frase..." autocomplete="off"><button type="button" id="tgf-add">Agregar</button></div><div class="er" id="tgf-e"></div><input id="tgf-q" type="search" placeholder="Buscar en la lista..."><div class="chips" id="tgf-c">Cargando...</div></div><div class="c"><b>Baneos automáticos recientes</b><div id="tgf-s">Cargando...</div></div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgf-x").onclick=function(){ov.classList.remove("on")};
ov.querySelector("#tgf-add").onclick=agregar;
ov.querySelector("#tgf-a").addEventListener("keydown",function(e){if(e.key==="Enter")agregar()});
ov.querySelector("#tgf-q").oninput=pintarPalabras;
ov.querySelector("#tgf-c").addEventListener("click",function(e){var b=e.target.closest("button[data-id]");if(b)quitarPalabra(b.dataset.id,b.dataset.p)});
ov.querySelector("#tgf-s").addEventListener("click",function(e){var b=e.target.closest("button[data-u]");if(b&&window.tgAdminChatAbrir)window.tgAdminChatAbrir(b.dataset.u,b.dataset.n,b.dataset.c)})}
ov.classList.add("on");
await Promise.all([cargarPalabras(),cargarSanciones()])}
async function cargarPalabras(){
var r=await db.from("palabras_prohibidas").select("id,palabra").order("palabra",{ascending:true}).limit(1000);
if(r.error){ov.querySelector("#tgf-c").textContent="No se pudo cargar la lista.";return}
palabras=r.data||[];pintarPalabras()}
function pintarPalabras(){
var q=(ov.querySelector("#tgf-q").value||"").toLowerCase().trim();
var f=palabras.filter(function(p){return !q||p.palabra.indexOf(q)>-1});
ov.querySelector("#tgf-n").textContent=palabras.length+" palabras bloqueadas";
ov.querySelector("#tgf-c").innerHTML=f.length?f.map(function(p){return '<span class="chip">'+esc(p.palabra)+'<button type="button" data-id="'+p.id+'" data-p="'+esc(p.palabra)+'" aria-label="Quitar">×</button></span>'}).join(""):'<small>No hay palabras con esa búsqueda.</small>'}
async function agregar(){
var inp=ov.querySelector("#tgf-a"),er=ov.querySelector("#tgf-e"),v=inp.value.trim();
er.textContent="";
if(!v)return;
var r=await db.from("palabras_prohibidas").insert({palabra:v});
if(r.error){er.textContent=/duplicate|unique/i.test(r.error.message||"")?"Esa palabra ya está en la lista.":"No se pudo agregar. Probá con otra palabra.";return}
inp.value="";
await cargarPalabras()}
async function quitarPalabra(id,p){
if(!confirm("¿Quitar «"+p+"» de la lista de palabras bloqueadas?"))return;
var r=await db.from("palabras_prohibidas").delete().eq("id",id);
if(r.error){alert("No se pudo quitar la palabra.");return}
await cargarPalabras()}
async function cargarSanciones(){
var cont=ov.querySelector("#tgf-s");
var r=await db.rpc("admin_sanciones_chat");
if(r.error||!r.data){cont.textContent="No se pudieron cargar los baneos.";return}
cont.innerHTML=r.data.length?r.data.map(function(x){return '<div class="sc"><div><b>'+esc(x.nombre||"Sin nombre")+'</b><small>'+esc(x.correo||"")+'</small><small>Palabra detectada: <b>'+esc(x.palabra||"-")+'</b></small><small>«'+esc((x.mensaje||"").slice(0,120))+'»</small><small>'+esc(fecha(x.created_at))+'</small><span class="bd'+(x.baneada?"":" ok")+'">'+(x.baneada?"BANEADA":"YA NO ESTÁ BANEADA")+'</span></div><button type="button" data-u="'+esc(x.user_id)+'" data-n="'+esc(x.nombre||"")+'" data-c="'+esc(x.correo||"")+'">Chat</button></div>'}).join(""):'<small>Todavía no hubo baneos automáticos.</small>'}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data)boton();else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
