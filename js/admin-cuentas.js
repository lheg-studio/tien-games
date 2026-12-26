(function(){
var db=window.tgSupabase;if(!db)return;
var yo=null,btn=null,ov=null,lista=[],admins=[],ips={},filtro="t";
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function activo(p){return p.ban_tipo==="permanente"||(p.ban_tipo==="temporal"&&p.ban_hasta&&new Date(p.ban_hasta)>new Date())}
function fecha(d){return new Date(d).toLocaleString("es-PY",{dateStyle:"short",timeStyle:"short"})}
function sospechoso(c){
c=String(c||"").toLowerCase();
var d=c.split("@")[1]||"";
if(!d||d.indexOf(".")<0)return true;
return ["gmial.com","gmal.com","gamil.com","gmai.com","gmail.co","gmail.con","gmail.cm","hotmial.com","hotmal.com","hotmail.con","outlok.com","yaho.com","yahoo.con","mailinator.com","example.com","test.com"].indexOf(d)>-1}
function nombreDe(id){var p=lista.filter(function(x){return x.id===id})[0];return(p&&p.nombre)||"esta cuenta"}
var st=document.createElement("style");
st.textContent="#tgc-btn{position:fixed;right:14px;bottom:14px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font:800 .9rem system-ui,sans-serif;cursor:pointer}#tgc-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgc-ov.on{display:block}#tgc-ov .w{max-width:620px;margin:0 auto}#tgc-ov .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}#tgc-ov h2{margin:0;font-size:1.25rem}#tgc-ov .x{width:auto;padding:9px 14px;border:1px solid #34436d;border-radius:10px;background:#10183a;color:#19d9ff;font:inherit;font-weight:800;cursor:pointer;margin:0}#tgc-ov .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}#tgc-ov .kp div{background:#0d1230;border:1px solid rgba(101,165,255,.25);border-radius:12px;padding:9px 10px}#tgc-ov .kp small{color:#aab5d1;font-size:.66rem;letter-spacing:.06em;text-transform:uppercase}#tgc-ov .kp b{font-size:1.2rem}#tgc-ov input,#tgc-ov select,#tgc-ov textarea{width:100%;box-sizing:border-box;padding:11px;margin:5px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgc-ov .ch{display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}#tgc-ov .ch button{flex:none;width:auto;padding:8px 13px;border-radius:99px;background:#10183a;border:1px solid #34436d;color:#aab5d1;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;margin:0}#tgc-ov .ch button.on{background:#1f4fb8;border-color:#19d9ff;color:#fff}#tgc-ov .c{background:#0d1230;border:1px solid rgba(101,165,255,.28);border-radius:14px;padding:12px;margin:8px 0}#tgc-ov .c.bn{border-color:rgba(255,107,107,.55)}#tgc-ov .c b{overflow-wrap:anywhere}#tgc-ov small{display:block;color:#aab5d1;margin-top:2px;overflow-wrap:anywhere}#tgc-ov .bd{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}#tgc-ov .b{display:inline-block;padding:2px 9px;border-radius:99px;font-size:.68rem;font-weight:800;background:#12a150;white-space:nowrap}#tgc-ov .b.x{background:#c0392b}#tgc-ov .b.w{background:#b7791f}#tgc-ov .ac{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}#tgc-ov .ac button{padding:9px 4px;border-radius:9px;border:1px solid transparent;font:inherit;font-size:.78rem;font-weight:800;color:#fff;cursor:pointer;margin:0;width:100%}#tgc-ov .ac .ba{background:rgba(192,57,43,.2);border-color:#c0392b}#tgc-ov .ac .un{background:rgba(18,161,80,.2);border-color:#12a150}#tgc-ov .ac .co{background:rgba(31,107,255,.22);border-color:#1f6bff}#tgc-ov .ac .el{background:transparent;border-color:#5b3340;color:#ff9a9a}#tgc-ov .pn{margin-top:8px}#tgc-ov .pn button{width:auto;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer;margin:4px 6px 0 0}#tgc-ov .pn .r{background:#c0392b}#tgc-ov .pn .g{background:#12a150}#tgc-ov .pn .n{background:#252b43}";
document.head.appendChild(st);
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}yo=null}
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";btn.textContent="CUENTAS";
btn.onclick=abrir;
var nav=document.querySelector(".admin-tabs");
if(nav){nav.appendChild(btn)}else{btn.id="tgc-btn";document.body.appendChild(btn)}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgc-ov";
ov.innerHTML='<div class="w"><div class="hd"><h2>Cuentas de clientes</h2><button type="button" class="x" id="tgc-x">← Cerrar</button></div><div class="kp" id="tgc-k"></div><input id="tgc-q" type="search" placeholder="Buscar por nombre o correo..."><div class="ch" id="tgc-ch"><button type="button" data-f="t" class="on">Todas</button><button type="button" data-f="b">Baneadas</button><button type="button" data-f="r">Revisar correo</button><button type="button" data-f="i">IP repetida</button></div><div id="tgc-l">Cargando...</div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgc-x").onclick=function(){ov.classList.remove("on")};
ov.querySelector("#tgc-q").oninput=pintar;
ov.querySelector("#tgc-ch").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;filtro=b.dataset.f;[].forEach.call(this.children,function(c){c.classList.toggle("on",c===b)});pintar()});
ov.querySelector("#tgc-l").addEventListener("click",clic)}
ov.classList.add("on");
await cargar()}
async function cargar(){
var r=await db.from("perfiles").select("id,nombre,correo,created_at,ban_tipo,ban_hasta,ban_motivo").order("created_at",{ascending:false});
if(r.error){ov.querySelector("#tgc-l").textContent="No se pudieron cargar las cuentas.";return}
lista=r.data||[];try{var a=await db.rpc("ids_administradores");admins=a.data||[]}catch(e){admins=[]}try{var q=await db.rpc("admin_ips");ips={};(q.data||[]).forEach(function(x){ips[x.user_id]=x})}catch(e){ips={}}pintar()}
function ipLinea(id){
var x=ips[id];
if(!x)return '<small>IP: sin registro</small>';
return '<small>IP: <b>'+esc(x.ip||"-")+'</b>'+(x.otras>0?' <span style="background:#b7791f;border-radius:99px;padding:1px 8px;font-size:.66rem;font-weight:800;margin-left:4px">IP COMPARTIDA ×'+(x.otras+1)+'</span>':'')+'</small>'}
function fila(p){
var b=activo(p),sos=sospechoso(p.correo),yoMismo=yo&&p.id===yo.id,id=esc(p.id);
var est=b?'<span class="b x">'+(p.ban_tipo==="permanente"?"BANEADA PERMANENTE":"BANEADA HASTA "+esc(fecha(p.ban_hasta)))+'</span>':'<span class="b">ACTIVA</span>';
var rev=sos?'<span class="b w">REVISAR CORREO</span>':"";
var mot=b?'<small>Motivo: '+esc(p.ban_motivo||"-")+'</small>':"";
var esAdm=admins.indexOf(p.id)>-1;
var acc=yoMismo?'<small>Esta es tu cuenta.</small>':esAdm?'<small>Administrador: no se puede banear ni eliminar.</small>':'<div class="ac">'+(b?'<button type="button" class="un" data-a="des" data-id="'+id+'">Quitar ban</button>':'<button type="button" class="ba" data-a="ban" data-id="'+id+'">Banear</button>')+'<button type="button" class="co" data-a="rec" data-id="'+id+'">Código</button><button type="button" class="co" data-a="mail" data-id="'+id+'">Enviar correo</button><button type="button" class="el" data-a="del" data-id="'+id+'">Eliminar</button></div>';
return '<div class="c'+(b?' bn':'')+'"><b>'+esc(p.nombre||"Sin nombre")+'</b><small>'+esc(p.correo||"")+'</small>'+ipLinea(p.id)+'<div class="bd">'+est+rev+(admins.indexOf(p.id)>-1?'<span class="b" style="background:#7c3aed">ADMIN</span>':"")+'</div>'+mot+acc+'<div class="pn"></div></div>'}
function pintar(){
var q=(ov.querySelector("#tgc-q").value||"").toLowerCase().trim();
var f=lista.filter(function(p){
if(filtro==="b"&&!activo(p))return false;
if(filtro==="r"&&!sospechoso(p.correo))return false;
if(filtro==="i"&&!(ips[p.id]&&ips[p.id].otras>0))return false;
return !q||(p.nombre||"").toLowerCase().indexOf(q)>-1||(p.correo||"").toLowerCase().indexOf(q)>-1});
ov.querySelector("#tgc-k").innerHTML='<div><small>Cuentas</small><b>'+lista.length+'</b></div><div><small>Baneadas</small><b>'+lista.filter(activo).length+'</b></div><div><small>A revisar</small><b>'+lista.filter(function(p){return sospechoso(p.correo)}).length+'</b></div>';
ov.querySelector("#tgc-l").innerHTML=f.length?f.map(fila).join(""):'<small>No hay cuentas con este filtro.</small>'}
function formBan(id){
return '<select class="tp"><option value="temporal">Temporal</option><option value="permanente">Permanente</option></select><input class="dd" type="number" min="1" max="365" value="7" placeholder="Días de ban"><textarea class="mo" rows="3" maxlength="300" placeholder="Motivo (lo verá el usuario)"></textarea><button type="button" class="r" data-a="ok" data-id="'+esc(id)+'">Confirmar ban</button><button type="button" class="n" data-a="no">Cancelar</button><small class="er"></small>'}
function clic(e){
var t=e.target.closest("button");if(!t||!t.dataset.a)return;
var a=t.dataset.a,id=t.dataset.id,card=t.closest(".c"),pn=card.querySelector(".pn");
if(a==="ban"){pn.innerHTML=formBan(id);pn.querySelector(".tp").onchange=function(){pn.querySelector(".dd").style.display=this.value==="temporal"?"block":"none"}}
else if(a==="no"){pn.innerHTML=""}
else if(a==="ok"){confirmar(pn,id)}
else if(a==="des"){desbanear(id,t)}
else if(a==="rec"){recuperar(id,pn)}
else if(a==="mail"){enviarCorreo(id,pn)}
else if(a==="cp"){copiar(t)}
else if(a==="del"){eliminar(id,pn)}}
async function confirmar(pn,id){
var tipo=pn.querySelector(".tp").value,mo=pn.querySelector(".mo").value.trim(),er=pn.querySelector(".er");
var dias=parseInt(pn.querySelector(".dd").value,10);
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

async function enviarCorreo(id,pn){
var p=lista.filter(function(x){return x.id===id})[0];
if(!p||!p.correo){pn.innerHTML='<small style="color:#ff8b8b">Esta cuenta no tiene un correo disponible.</small>';return}
if(!confirm("¿Enviar un código de recuperación de 8 dígitos a "+p.correo+"?"))return;
pn.innerHTML='<small>Enviando código...</small>';
try{
var r=await db.functions.invoke("solicitar-recuperacion",{body:{email:p.correo}});
if(r.error||!r.data||!r.data.ok)throw new Error("send_failed");
pn.innerHTML='<small style="color:#19d9ff">Solicitud procesada. Si la cuenta es recuperable, recibirá un código de 8 dígitos válido por 10 minutos.</small>';
}catch(e){
pn.innerHTML='<small style="color:#ff8b8b">No se pudo enviar el código. Revisá los secretos de Gmail en Supabase.</small>';
}
}
async function recuperar(id,pn){
if(!confirm("¿Generar un código de recuperación para "+nombreDe(id)+"? Verificá antes que sea la persona correcta."))return;
pn.innerHTML='<small>Generando...</small>';
var r=await db.rpc("generar_codigo_recuperacion",{p_user_id:id});
if(r.error||!r.data){pn.innerHTML='<small style="color:#ff8b8b">No se pudo generar el código.</small>';return}
var cod=r.data;
var msg="Hola, este es tu código de recuperación de TIEN GAMES: "+cod+" (válido por 30 minutos). Entrá a Mi cuenta, tocá Iniciar sesión y luego Ya tengo mi código.";
pn.innerHTML='<div style="padding:12px;border-radius:12px;background:#0a1028;border:1px solid #19d9ff;text-align:center"><small>Código (válido por 30 minutos)</small><div style="font-size:1.6rem;font-weight:800;letter-spacing:.12em;margin:6px 0">'+esc(cod)+'</div><button type="button" class="g" data-a="cp" data-msg="'+esc(msg)+'">Copiar mensaje para el cliente</button></div>'}
function copiar(t){
var x=t.dataset.msg||"";
function ok(){t.textContent="¡Copiado!"}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(ok,function(){prompt("Copiá el mensaje:",x)})}else{prompt("Copiá el mensaje:",x)}}
async function eliminar(id,pn){
var p=lista.filter(function(x){return x.id===id})[0];
var c=(p&&p.correo)||"esta cuenta";
if(!confirm("¿Eliminar la cuenta "+c+" por correo inválido? Esta acción no se puede deshacer. Sus pedidos se conservan."))return;
pn.innerHTML='<small>Eliminando...</small>';
var r=await db.rpc("eliminar_cuenta_invalida",{p_user_id:id});
if(r.error){pn.innerHTML='<small style="color:#ff8b8b">No se pudo eliminar la cuenta.</small>';return}
await cargar()}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data){yo=s.user;boton()}else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
