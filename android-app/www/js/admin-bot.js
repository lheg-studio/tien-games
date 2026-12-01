(function(){
var db=window.tgSupabase;if(!db)return;
var btn=null,ov=null,cfg=null,reglas=[];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var st=document.createElement("style");
st.textContent="#tgb-ov{position:fixed;inset:0;z-index:9500;background:#050a1c;color:#fff;overflow:auto;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgb-ov.on{display:block}#tgb-ov .w{max-width:620px;margin:0 auto}#tgb-ov .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#tgb-ov h2{margin:0;font-size:1.25rem}#tgb-ov button{width:auto;margin:0;padding:10px 14px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6bff;cursor:pointer}#tgb-ov .x{background:#10183a;border:1px solid #34436d;color:#19d9ff}#tgb-ov .g{background:#12a150}#tgb-ov .r{background:#c0392b}#tgb-ov .n{background:#252b43}#tgb-ov .el{background:transparent;border:1px solid #5b3340;color:#ff9a9a}#tgb-ov .c{background:#0d1230;border:1px solid rgba(101,165,255,.28);border-radius:16px;padding:14px;margin:10px 0}#tgb-ov small{display:block;color:#aab5d1;margin-top:6px;overflow-wrap:anywhere}#tgb-ov .top{display:flex;justify-content:space-between;align-items:center;gap:10px}#tgb-ov input,#tgb-ov textarea{width:100%;box-sizing:border-box;padding:11px;margin:5px 0;border-radius:10px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgb-ov .row{display:flex;gap:8px;align-items:center}#tgb-ov .row>*{flex:1;margin:4px 0;min-width:0}#tgb-ov .full{width:100%;margin-top:8px}#tgb-ov .rule{padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}#tgb-ov .rule.off{opacity:.55}#tgb-ov .rule.new{border-top:0}#tgb-ov .er{min-height:1em;font-size:.85rem;color:#ff8b8b;margin-top:6px}";
document.head.appendChild(st);
function boton(){
if(btn)return;
btn=document.createElement("button");btn.type="button";btn.textContent="BOT";btn.onclick=abrir;
var nav=document.querySelector(".admin-tabs");
if(nav)nav.appendChild(btn);
else{btn.setAttribute("style","position:fixed;left:14px;bottom:152px;z-index:9000;padding:12px 18px;border:0;border-radius:99px;background:#12a150;color:#fff;font:800 .9rem system-ui,sans-serif");document.body.appendChild(btn)}}
function quitar(){if(btn){btn.remove();btn=null}if(ov){ov.remove();ov=null}}
async function abrir(){
if(!ov){
ov=document.createElement("div");ov.id="tgb-ov";
ov.innerHTML='<div class="w"><div class="hd"><h2>Bot del chat</h2><button type="button" class="x" id="tgb-x">← Cerrar</button></div><div id="tgb-b">Cargando...</div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgb-x").onclick=function(){ov.classList.remove("on")};
ov.querySelector("#tgb-b").addEventListener("click",clic)}
ov.classList.add("on");
await cargar()}
async function cargar(){
var cuerpo=ov.querySelector("#tgb-b");
var a=await db.from("chat_config").select("saludo,fuera_horario,sin_respuesta,hora_abre,hora_cierra,bot_activo").eq("id",1).maybeSingle();
var b=await db.from("bot_respuestas").select("id,palabras,respuesta,orden,activa").order("orden",{ascending:true}).order("id",{ascending:true});
if(a.error||!a.data||b.error){cuerpo.textContent="No se pudo cargar el bot.";return}
cfg=a.data;reglas=b.data||[];pintar()}
function pintar(){
var c=ov.querySelector("#tgb-b");
var h='<div class="c"><div class="top"><div><b>Bot automático</b><small>'+(cfg.bot_activo?"Activo: responde solo a los clientes.":"Apagado: no responde.")+'</small></div><button type="button" class="'+(cfg.bot_activo?"r":"g")+'" data-a="tog">'+(cfg.bot_activo?"Apagar":"Encender")+'</button></div>';
h+='<small>Un asesor responde desde / hasta (hora de Paraguay)</small><div class="row"><input type="time" id="tgb-ha" value="'+esc(String(cfg.hora_abre).slice(0,5))+'"><input type="time" id="tgb-hc" value="'+esc(String(cfg.hora_cierra).slice(0,5))+'"></div>';
h+='<small>Saludo (aparece al abrir el chat)</small><textarea id="tgb-sa" rows="3" maxlength="500">'+esc(cfg.saludo)+'</textarea>';
h+='<small>Mensaje fuera de horario</small><textarea id="tgb-fu" rows="3" maxlength="500">'+esc(cfg.fuera_horario)+'</textarea>';
h+='<small>Cuando el bot no entiende el mensaje</small><textarea id="tgb-si" rows="3" maxlength="500">'+esc(cfg.sin_respuesta)+'</textarea>';
h+='<button type="button" class="full" data-a="cfg">Guardar mensajes y horario</button><div class="er" id="tgb-e1"></div></div>';
h+='<div class="c"><b>Respuestas automáticas</b><small>Escribí palabras clave separadas por coma. Si el mensaje del cliente contiene alguna (sin importar mayúsculas ni acentos), el bot responde con ese texto. Si coinciden varias, gana la de prioridad más baja.</small>';
h+='<div class="rule new"><input class="pa" placeholder="Palabras clave (ej: precio, cuanto cuesta)"><textarea class="re" rows="3" maxlength="800" placeholder="Respuesta del bot"></textarea><div class="row"><input class="or" type="number" value="50" min="1" max="999" title="Prioridad"><button type="button" data-a="add">Agregar respuesta</button></div></div>';
h+=reglas.map(function(r){return '<div class="rule'+(r.activa?"":" off")+'" data-id="'+r.id+'"><input class="pa" value="'+esc(r.palabras)+'"><textarea class="re" rows="4" maxlength="800">'+esc(r.respuesta)+'</textarea><div class="row"><input class="or" type="number" value="'+r.orden+'" min="1" max="999" title="Prioridad"><button type="button" data-a="sv">Guardar</button></div><div class="row"><button type="button" class="n" data-a="ac">'+(r.activa?"Desactivar":"Activar")+'</button><button type="button" class="el" data-a="dl">Eliminar</button></div></div>'}).join("");
h+='</div>';
c.innerHTML=h}
async function clic(e){
var t=e.target.closest("button");if(!t||!t.dataset.a)return;
var a=t.dataset.a,card=t.closest(".rule"),id=card&&card.dataset.id;
if(a==="tog"){await guardarCfg({bot_activo:!cfg.bot_activo})}
else if(a==="cfg"){
await guardarCfg({hora_abre:ov.querySelector("#tgb-ha").value||"08:00",hora_cierra:ov.querySelector("#tgb-hc").value||"02:00",saludo:ov.querySelector("#tgb-sa").value.trim(),fuera_horario:ov.querySelector("#tgb-fu").value.trim(),sin_respuesta:ov.querySelector("#tgb-si").value.trim()},true)}
else if(a==="add"){await agregar(card)}
else if(a==="sv"){await guardarRegla(id,card)}
else if(a==="ac"){var r=reglas.filter(function(x){return String(x.id)===id})[0];await actualizar(id,{activa:!r.activa})}
else if(a==="dl"){
if(!confirm("¿Eliminar esta respuesta automática?"))return;
var d=await db.from("bot_respuestas").delete().eq("id",id);
if(d.error){alert("No se pudo eliminar.");return}
await cargar()}}
async function guardarCfg(campos,conAviso){
if(campos.saludo===""||campos.fuera_horario===""||campos.sin_respuesta===""){alert("Los mensajes no pueden estar vacíos.");return}
var r=await db.from("chat_config").update(campos).eq("id",1).select("id");
if(r.error||!r.data||!r.data.length){alert("No se pudo guardar.");return}
await cargar();
if(conAviso){var e1=ov.querySelector("#tgb-e1");if(e1){e1.style.color="#4ade80";e1.textContent="Guardado."}}}
function leer(card){return{palabras:card.querySelector(".pa").value.trim(),respuesta:card.querySelector(".re").value.trim(),orden:parseInt(card.querySelector(".or").value,10)||50}}
async function agregar(card){
var d=leer(card);
if(!d.palabras||!d.respuesta){alert("Completá las palabras clave y la respuesta.");return}
var x=await db.from("bot_respuestas").insert(d);
if(x.error){alert("No se pudo agregar la respuesta.");return}
await cargar()}
async function guardarRegla(id,card){
var d=leer(card);
if(!d.palabras||!d.respuesta){alert("Completá las palabras clave y la respuesta.");return}
await actualizar(id,d)}
async function actualizar(id,campos){
var x=await db.from("bot_respuestas").update(campos).eq("id",id).select("id");
if(x.error||!x.data||!x.data.length){alert("No se pudo guardar.");return}
await cargar()}
async function revisar(s){
if(!s||!s.user){quitar();return}
var r=await db.from("Administradores").select("Usuario_id").eq("Usuario_id",s.user.id).maybeSingle();
if(r.data)boton();else quitar()}
db.auth.getSession().then(function(r){revisar(r.data&&r.data.session)});
db.auth.onAuthStateChange(function(ev,s){setTimeout(function(){revisar(s)},0)});
})();
