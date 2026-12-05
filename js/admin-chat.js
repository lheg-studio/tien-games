(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,badge=null,ov=null,actual=null,chats=[],iniciado=false,fileInput=null,urlsImagenes={};
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function hora(d){return new Date(d).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})}

function infoImagen(cuerpo){
var texto=String(cuerpo||""),ini=texto.indexOf("[[TGIMG:"),fin=texto.indexOf("]]",ini);
if(ini<0||fin<0)return{path:null,texto:texto};
var path=texto.slice(ini+8,fin);
return{path:path,texto:(texto.slice(0,ini)+texto.slice(fin+2)).trim()};
}
function htmlContenido(cuerpo){
var x=infoImagen(cuerpo);
return (x.path?'<a class="tgma-img" data-tgimg="'+esc(x.path)+'" target="_blank" rel="noopener">Cargando imagen...</a>':"")+(x.texto?'<div class="tgma-caption">'+esc(x.texto)+'</div>':"");
}
function resolverImagenes(root){
if(!root)return;
root.querySelectorAll("[data-tgimg]").forEach(async function(el){
var path=el.getAttribute("data-tgimg"),url=urlsImagenes[path];
if(!url){var r=await db.storage.from("chat-images").createSignedUrl(path,3600);if(r.error){el.textContent="No se pudo cargar la imagen";return}url=r.data.signedUrl;urlsImagenes[path]=url}
el.href=url;el.innerHTML='<img src="'+esc(url)+'" alt="Imagen adjunta" loading="lazy">';
});
}

var st=document.createElement("style");
st.textContent="#tgm-ov{position:fixed;inset:0;z-index:9600;background:#050a1c;color:#fff;display:none;flex-direction:column;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}#tgm-ov.on{display:flex}#tgm-ov .hd{display:flex;align-items:center;gap:10px;padding:12px;border-bottom:1px solid rgba(255,255,255,.1)}#tgm-ov .tt{flex:1;min-width:0}#tgm-ov .tt b{display:block;overflow-wrap:anywhere}#tgm-ov .tt small{color:#aab5d1;display:block;overflow-wrap:anywhere}#tgm-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgm-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgm-ov .bd{flex:1;overflow-y:auto;padding:12px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}#tgm-ov .ch{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px;margin:8px 0;border-radius:14px;background:#0d1230;border:1px solid rgba(101,165,255,.28);cursor:pointer}#tgm-ov .ch b{display:block;overflow-wrap:anywhere}#tgm-ov .ch small{color:#aab5d1;display:block;overflow-wrap:anywhere}#tgm-ov .ch .n{flex:none;min-width:22px;height:22px;border-radius:99px;background:#ff4d4d;font-size:.75rem;font-weight:800;text-align:center;line-height:22px;padding:0 6px}#tgm-ov .m{max-width:82%;padding:9px 12px;border-radius:14px;margin:6px 0;font-size:.92rem;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}#tgm-ov .m small{display:block;margin-top:3px;font-size:.66rem;opacity:.7}#tgm-ov .m.ad{margin-left:auto;background:#1f6bff}#tgm-ov .m.cl{background:#10183a;border:1px solid rgba(25,217,255,.35)}#tgm-ov .fm{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.1);max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}#tgm-ov .fm input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit;margin:0}#tgm-ov .vc{text-align:center;color:#aab5d1;padding:30px 10px}";
st.textContent += "#tgm-ov .tgma-img{display:block;margin-top:5px}#tgm-ov .tgma-img img{display:block;max-width:100%;max-height:320px;border-radius:12px;object-fit:contain}#tgm-ov .tgma-caption{margin-top:5px}#tgm-ov .at{flex:none;padding:9px 12px;background:#10183a!important;color:#19d9ff!important;border:1px solid #34436d!important}";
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
ov.innerHTML='<div class="hd"><button type="button" class="x" id="tgm-x">← Cerrar</button><div class="tt"><b id="tgm-t">Chats</b><small id="tgm-s"></small></div><button type="button" id="tgm-finish" style="display:none;background:#c0392b">FINALIZAR CHAT</button></div><div class="bd" id="tgm-b"></div><form class="fm" id="tgm-f" style="display:none"><button type="button" class="at" id="tgm-attach">＋</button><input type="file" id="tgm-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><input id="tgm-i" maxlength="1000" placeholder="Escribí tu respuesta..." autocomplete="off"><button type="submit">Enviar</button></form>';
document.body.appendChild(ov);
ov.querySelector("#tgm-x").onclick=function(){if(actual){actual=null;pintarLista()}else{ov.classList.remove("on")}};
ov.querySelector("#tgm-b").addEventListener("click",function(e){var c=e.target.closest(".ch");if(c)abrirHilo(c.dataset.u)});
ov.querySelector("#tgm-f").addEventListener("submit",enviar);
fileInput=ov.querySelector("#tgm-file");ov.querySelector("#tgm-attach").onclick=function(){fileInput.click()};
ov.querySelector("#tgm-finish").onclick=finalizarAtencion}
async function resumenEncuestas(){
var r=await db.from("chat_atenciones").select("advisor_id,rating,resolved,comment,finished_at").not("finished_at","is",null).order("finished_at",{ascending:false}).limit(500);
if(r.error)return '<div class="c">No se pudieron cargar las encuestas.</div>';
var rows=r.data||[],evaluadas=rows.filter(function(x){return x.rating!=null});
var avg=evaluadas.length?evaluadas.reduce(function(a,x){return a+Number(x.rating)},0)/evaluadas.length:0;
var yes=evaluadas.filter(function(x){return x.resolved==="yes"}).length;
var partial=evaluadas.filter(function(x){return x.resolved==="partial"}).length;
var no=evaluadas.filter(function(x){return x.resolved==="no"}).length;
var asesores={};
evaluadas.forEach(function(x){var k=x.advisor_id||"Sin asignar";if(!asesores[k])asesores[k]={n:0,sum:0};asesores[k].n++;asesores[k].sum+=Number(x.rating)});
var top=Object.keys(asesores).map(function(k){return '<small>Asesor '+esc(k.slice(0,8))+' · '+asesores[k].n+' evaluación(es) · promedio '+(asesores[k].sum/asesores[k].n).toFixed(2)+'/5</small>'}).join("");
var comments=evaluadas.filter(function(x){return x.comment&&x.comment.trim()}).slice(0,5).map(function(x){return '<small>★ '+x.rating+'/5 · '+esc(x.comment)+'</small>'}).join("");
return '<div class="c" style="background:#10183a;border:1px solid #34436d;border-radius:14px;padding:12px;margin-bottom:12px"><b>📊 Rendimiento de atención</b><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px"><span>Atendidos: '+rows.length+'</span><span>Evaluados: '+evaluadas.length+'</span><span>Promedio: '+(evaluadas.length?avg.toFixed(2):"—")+'/5</span></div><small>Resuelto: '+yes+' · Parcial: '+partial+' · No resuelto: '+no+'</small>'+top+comments+'</div>'}
async function finalizarAtencion(){
if(!actual)return;
if(!confirm("¿Finalizar la atención de este cliente? Se reactivará el bot y se enviará la encuesta."))return;
var r=await db.rpc("admin_finalizar_chat",{p_user:actual});
if(r.error){alert(r.error.message||"No se pudo finalizar la atención.");return}
await cargarHilo(true);
alert("Atención finalizada. Se envió la encuesta al cliente.");
}
async function estadoBotonFinalizar(){
var b=ov.querySelector("#tgm-finish");if(!b)return;
b.style.display="none";
if(!actual)return;
var r=await db.from("chat_atenciones").select("id").eq("user_id",actual).eq("status","active").limit(1).maybeSingle();
b.style.display=r.data?"inline-block":"none";
}
async function pintarLista(){
var d=await lista();
var b=ov.querySelector("#tgm-b");
ov.querySelector("#tgm-x").textContent="← Cerrar";
ov.querySelector("#tgm-t").textContent="Chats";
ov.querySelector("#tgm-s").textContent="";
ov.querySelector("#tgm-f").style.display="none";
ov.querySelector("#tgm-finish").style.display="none";
if(!d){b.innerHTML='<div class="vc">No se pudieron cargar los chats.</div>';return}
var stats=await resumenEncuestas();
b.innerHTML=stats+(d.length?d.map(function(c){return '<div class="ch" data-u="'+esc(c.user_id)+'"><div><b>'+esc(c.nombre||"Sin nombre")+'</b><small>'+esc(c.correo||"")+'</small><small>'+esc((c.ultimo||"").slice(0,70))+'</small></div>'+(c.no_leidos?'<span class="n">'+c.no_leidos+'</span>':'')+'</div>'}).join(""):'<div class="vc">Todavía no hay chats. Cuando un cliente escriba, aparece acá.</div>')}
async function abrirHilo(id,nombre,correo){
actual=id;
if(!nombre){var c=chats.filter(function(x){return x.user_id===id})[0];if(c){nombre=c.nombre;correo=c.correo}}
if(!nombre){var p=await db.from("perfiles").select("nombre,correo").eq("id",id).maybeSingle();if(p.data){nombre=p.data.nombre;correo=p.data.correo}}
ov.querySelector("#tgm-x").textContent="← Chats";
ov.querySelector("#tgm-t").textContent=nombre||"Cliente";
ov.querySelector("#tgm-s").textContent=correo||"";
ov.querySelector("#tgm-f").style.display="flex";
await estadoBotonFinalizar();
await cargarHilo(true)}
async function cargarHilo(forzar){
if(!actual)return;
var b=ov.querySelector("#tgm-b");
var r=await db.from("mensajes").select("id,de_admin,cuerpo,created_at,marcado,bot").eq("user_id",actual).order("created_at",{ascending:true}).limit(300);
if(r.error){b.innerHTML='<div class="vc">No se pudo cargar la conversación.</div>';return}
var cerca=b.scrollHeight-b.scrollTop-b.clientHeight<80;
b.innerHTML=(r.data||[]).map(function(m){return '<div class="m '+(m.de_admin?"ad":"cl")+'">'+htmlContenido(m.cuerpo)+(m.marcado?'<small style="color:#ff8b8b;font-weight:800;opacity:1">Mensaje ofensivo · baneo automático</small>':"")+'<small>'+esc(hora(m.created_at))+(m.bot?" · Bot automático":"")+'</small></div>'}).join("")||'<div class="vc">Sin mensajes todavía.</div>';
resolverImagenes(b);if(forzar||cerca)b.scrollTop=b.scrollHeight;
await db.rpc("admin_marcar_leidos",{p_user:actual});
lista()}
async function enviar(e){
e.preventDefault();
var i=ov.querySelector("#tgm-i"),txt=i.value.trim(),file=fileInput&&fileInput.files&&fileInput.files[0];
if((!txt&&!file)||!actual)return;
i.value="";if(fileInput)fileInput.value="";
var cuerpo=txt;
if(file){
var tipos={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
if(!tipos[file.type]||file.size>5242880){i.value=txt;alert("Usá JPG, PNG, WEBP o GIF de hasta 5 MB.");return}
var path=actual+"/"+(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2))+"."+tipos[file.type];
var up=await db.storage.from("chat-images").upload(path,file,{contentType:file.type,cacheControl:"3600",upsert:false});
if(up.error){i.value=txt;alert("No se pudo subir la imagen.");return}
cuerpo="[[TGIMG:"+path+"]]"+(txt?"\n"+txt:"");
}
var r=await db.from("mensajes").insert({user_id:actual,de_admin:true,cuerpo:cuerpo});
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
