(function(){
var db=window.tgSupabase;if(!db)return;
var yo=null,btn=null,ov=null,lista=[];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function activo(p){return p.ban_tipo==="permanente"||(p.ban_tipo==="temporal"&&p.ban_hasta&&new Date(p.ban_hasta)>new Date())}
function fecha(d){return new Date(d).toLocaleString("es-PY",{dateStyle:"short",timeStyle:"short"})}
var st=document.createElement("style");
st.textContent="#tgc-btn{position:fixed;right:14px;bottom:14px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:800 .9rem system-ui,sans-serif;box-shadow:0 6px 22px rgba(31,107,255,.5);cursor:pointer}#tgc-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:16px;font-family:system-ui,sans-serif;display:none}#tgc-ov.on{display:block}#tgc-ov .w{max-width:560px;margin:0 auto}#tgc-ov h2{margin:12px 0}#tgc-ov input,#tgc-ov select,#tgc-ov textarea{width:100%;box-sizing:border-box;padding:11px;margin:5px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgc-ov button{padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer;margin:4px 6px 0 0}#tgc-ov button.r{background:#c0392b}#tgc-ov button.g{background:#12a150}#tgc-ov button.n{background:#252b43}#tgc-ov .c{background:#0f1737;border:1px solid rgba(31,107,255,.4);border-radius:14px;padding:14px;margin:10px 0}#tgc-ov small{color:#aab5d1;display:block;margin-top:3px;overflow-wrap:anywhere}#tgc-ov .b{display:inline-block;padding:3px 10px;border-radius:99px;font-size:.75rem;font-weight:800;background:#12a150;margin-top:6px}#tgc-ov .b.x{background:#c0392b}";
document.head.appendChild(st);
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}yo=null}
function boton(){
if(btn)return;
btn=document.createElement("button");btn.id="tgc-btn";btn.type="button";btn.textContent="Cuentas";
btn.onclick=abrir;var nav=document.querySelector(".admin-tabs");if(nav){btn.removeAttribute("id");nav.appendChild(btn)}else{document.body.appendChild(btn)}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgc-ov";
ov.innerHTML='<div class="w"><button type="button" class="n" id="tgc-x">← Cerrar</button><h2>Cuentas de clientes</h2><input id="tgc-q" placeholder="Buscar por nombre o correo..."><small id="tgc-n"></small><div id="tgc-l">Cargando...</div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgc-x").onclick=function(){ov.classList.remove("on")};
ov.querySelector("#tgc-q").oninput=pintar;
ov.querySelector("#tgc-l").addEventListener("click",clic)}
ov.classList.add("on");
await cargar()}
async function cargar(){
var r=await db.from("perfiles").select("id,nombre,correo,created_at,ban_tipo,ban_hasta,ban_motivo").order("created_at",{ascending:false});
if(r.error){ov.querySelector("#tgc-l").textContent="No se pudieron cargar las cuentas.";return}
lista=r.data||[];pintar()}
function fila(p){
var b=activo(p);
var est=b?'<span class="b x">'+(p.ban_tipo==="permanente"?"BANEADA PERMANENTE":"BANEADA HASTA "+esc(fecha(p.ban_hasta)))+'</span>':'<span class="b">ACTIVA</span>';
var mot=b?'<small>Motivo: '+esc(p.ban_motivo||"-")+'</small>':"";
var acc;
if(yo&&p.id===yo.id)acc='<small>(esta es tu cuenta)</small>';
else if(b)acc='<button type="button" class="g" data-a="des" data-id="'+esc(p.id)+'">Quitar ban</button>';
else acc='<button type="button" class="r" data-a="ban" data-id="'+esc(p.id)+'">Banear</button>';
var rev=sospechoso(p.correo)?'<span class="b" style="background:#b7791f;margin-left:6px">REVISAR CORREO</span>':"";
var rec=(yo&&p.id===yo.id)?"":'<div class="rc"><button type="button" class="n" data-a="rec" data-id="'+esc(p.id)+'">Recuperar cuenta</button></div><div class="dl"><button type="button" class="r" data-a="del" data-id="'+esc(p.id)+'">Eliminar cuenta (correo inválido)</button></div>';
return '<div class="c"><b>'+esc(p.nombre||"Sin nombre")+'</b><small>'+esc(p.correo||"")+'</small>'+est+rev+mot+'<div class="a">'+acc+'</div>'+rec+'</div>'}
function pintar(){
var q=(ov.querySelector("#tgc-q").value||"").toLowerCase().trim();
var f=lista.filter(function(p){return !q||(p.nombre||"").toLowerCase().indexOf(q)>-1||(p.correo||"").toLowerCase().indexOf(q)>-1});
ov.querySelector("#tgc-n").textContent=f.length+" cuenta(s) · "+lista.filter(activo).length+" baneada(s)";
ov.querySelector("#tgc-l").innerHTML=f.length?f.map(fila).join(""):"No hay cuentas."}
function clic(e){
var t=e.target.closest("button");if(!t)return;
var a=t.dataset.a,id=t.dataset.id,card=t.closest(".c");
if(a==="ban"){
card.querySelector(".a").innerHTML='<select class="tp"><option value="temporal">Temporal</option><option value="permanente">Permanente</option></select><input class="dd" type="number" min="1" max="365" value="7" placeholder="Días de ban"><textarea class="mo" rows="3" maxlength="300" placeholder="Motivo (lo verá el usuario)"></textarea><button type="button" class="r" data-a="ok" data-id="'+esc(id)+'">Confirmar ban</button><button type="button" class="n" data-a="no">Cancelar</button><small class="er"></small>';
card.querySelector(".tp").onchange=function(){card.querySelector(".dd").style.display=this.value==="temporal"?"block":"none"}
}else if(a==="no"){pintar()}
else if(a==="ok"){confirmar(card,id)}
else if(a==="des"){desbanear(id,t)}
else if(a==="rec"){recuperar(id,card)}
else if(a==="cp"){copiar(t)}
else if(a==="del"){eliminar(id,card)}}
function nombreDe(id){var p=lista.filter(function(x){return x.id===id})[0];return(p&&p.nombre)||"esta cuenta"}
async function confirmar(card,id){
var tipo=card.querySelector(".tp").value,mo=card.querySelector(".mo").value.trim(),er=card.querySelector(".er");
var dias=parseInt(card.querySelector(".dd").value,10);
if(!mo){er.textContent="Escribí el motivo.";return}
if(tipo==="temporal"&&!(dias>=1&&dias<=365)){er.textContent="Los días deben ser entre 1 y 365.";return}
if(!confirm("¿Banear a "+nombreDe(id)+(tipo==="permanente"?" de forma permanente?":" por "+dias+" día(s)?")))return;
var u={ban_tipo:tipo,ban_hasta:tipo==="temporal"?new Date(Date.now()+dias*86400000).toISOString():null,ban_motivo:mo,ban_en:new Date().toISOString()};
er.textContent="Guardando...";
var r=await db.from("perfiles").update(u).eq("id",id).select("id");
if(r.error||!r.data||!r.data.length){er.textContent="No se pudo guardar. Revisá los permisos.";return}
await cargar()}
async function desbanear(id,t){
if(!confirm("¿Quitar el ban a "+nombreDe(id)+"?"))return;
t.disabled=true;
var r=await db.from("perfiles").update({ban_tipo:null,ban_hasta:null,ban_motivo:null,ban_en:null}).eq("id",id).select("id");
if(r.error||!r.data||!r.data.length){t.disabled=false;alert("No se pudo quitar el ban.");return}
await cargar()}
async function recuperar(id,card){
if(!confirm("¿Generar un código de recuperación para "+nombreDe(id)+"? Verificá antes que sea la persona correcta."))return;
var box=card.querySelector(".rc");
box.innerHTML='<small>Generando...</small>';
var r=await db.rpc("generar_codigo_recuperacion",{p_user_id:id});
if(r.error||!r.data){box.innerHTML='<small style="color:#ff8b8b">No se pudo generar el código.</small>';return}
var cod=r.data;
var msg="Hola, este es tu código de recuperación de TIEN GAMES: "+cod+" (válido por 30 minutos). Entrá a Mi cuenta, tocá Iniciar sesión y luego Ya tengo mi código.";
box.innerHTML='<div style="margin-top:10px;padding:12px;border-radius:12px;background:#0a1028;border:1px solid #19d9ff;text-align:center"><small>Código (válido por 30 minutos)</small><div style="font-size:1.6rem;font-weight:800;letter-spacing:.12em;margin:6px 0">'+esc(cod)+'</div><button type="button" class="g" data-a="cp" data-msg="'+esc(msg)+'">Copiar mensaje para el cliente</button></div>'}
function copiar(t){
var x=t.dataset.msg||"";
function ok(){t.textContent="¡Copiado!"}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(ok,function(){prompt("Copiá el mensaje:",x)})}else{prompt("Copiá el mensaje:",x)}}
function sospechoso(c){
c=String(c||"").toLowerCase();
var d=c.split("@")[1]||"";
if(!d||d.indexOf(".")<0)return true;
return ["gmial.com","gmal.com","gamil.com","gmai.com","gmail.co","gmail.con","gmail.cm","hotmial.com","hotmal.com","hotmail.con","outlok.com","yaho.com","yahoo.con","mailinator.com","example.com","test.com"].indexOf(d)>-1}
async function eliminar(id,card){
var p=lista.filter(function(x){return x.id===id})[0];
var c=(p&&p.correo)||"esta cuenta";
if(!confirm("¿Eliminar la cuenta "+c+" por correo inválido? Esta acción no se puede deshacer. Sus pedidos se conservan."))return;
var box=card.querySelector(".dl");
box.innerHTML='<small>Eliminando...</small>';
var r=await db.rpc("eliminar_cuenta_invalida",{p_user_id:id});
if(r.error){box.innerHTML='<small style="color:#ff8b8b">No se pudo eliminar la cuenta.</small>';return}
await cargar()}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data){yo=s.user;boton()}else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
