(function(){
var db=window.tgSupabase,btn=document.getElementById("histBtn");
if(!db||!btn)return;
var ov=null,rows=[],filtro="t",timer=null;
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function cls(e){e=String(e||"").toUpperCase();if(e.indexOf("ENTREGADO")>-1)return"d";if(e.indexOf("CANCEL")>-1)return"x";if(e.indexOf("PROCESO")>-1)return"e";if(e.indexOf("PAGO")>-1)return"c";return"p"}
var PASO={p:0,c:1,e:2,d:3};
var NOMBRES=["Registrado","Pago","En proceso","Entregado"];
var st=document.createElement("style");
st.textContent="#tgh{position:fixed;inset:0;z-index:9000;background:radial-gradient(70% 40% at 50% -5%,rgba(31,107,255,.4),transparent 70%),#050a1c;color:#fff;overflow:auto;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:none}#tgh.on{display:block;animation:tghIn .25s ease}@keyframes tghIn{from{opacity:0;transform:translateY(14px)}}#tgh .w{max-width:520px;margin:0 auto}#tgh .bk{width:auto;margin:0 0 10px;padding:9px 14px;border:1px solid #34436d;border-radius:12px;background:#10183a;color:#19d9ff;font:inherit;font-weight:800;cursor:pointer}#tgh h2{margin:6px 0 14px;font-size:1.6rem}#tgh .rs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}#tgh .rs div{background:linear-gradient(160deg,#10163a,#0a0e26);border:1px solid rgba(31,107,255,.35);border-radius:14px;padding:12px}#tgh .rs small{display:block;color:#aab5d1;font-size:.7rem;letter-spacing:.06em;text-transform:uppercase}#tgh .rs b{display:block;font-size:1.25rem;margin-top:3px}#tgh .ch{display:flex;gap:8px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}#tgh .ch button{flex:none;width:auto;margin:0;padding:9px 14px;border-radius:99px;background:#10183a;border:1px solid #34436d;color:#aab5d1;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}#tgh .ch button.on{background:#1f4fb8;border-color:#19d9ff;color:#fff}#tgh input{width:100%;padding:12px;margin:4px 0 10px;border-radius:12px;border:1px solid #34436d;background:#090e20;color:#fff;font:inherit}#tgh .mes{margin:16px 0 6px;color:#19d9ff;font-weight:800;font-size:.85rem;letter-spacing:.04em}#tgh .o{background:#0d1230;border:1px solid rgba(31,107,255,.3);border-left:4px solid #b7791f;border-radius:14px;padding:14px;margin:8px 0}#tgh .o.d{border-left-color:#12a150}#tgh .o.x{border-left-color:#c0392b}#tgh .o.e{border-left-color:#7c3aed}#tgh .o.c{border-left-color:#1f6bff}#tgh .t{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}#tgh .t b{overflow-wrap:anywhere}#tgh .t span{color:#19d9ff;font-weight:800;white-space:nowrap}#tgh .m{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}#tgh .m small{color:#aab5d1}#tgh em{font-style:normal;font-size:.74rem;font-weight:800;padding:3px 11px;border-radius:99px;background:#b7791f}#tgh .d em{background:#12a150}#tgh .x em{background:#c0392b}#tgh .e em{background:#7c3aed}#tgh .c em{background:#1f6bff}#tgh .pr{display:flex;gap:4px;margin-top:10px}#tgh .pr i{flex:1;height:5px;border-radius:9px;background:#252b43}#tgh .pr i.on{background:linear-gradient(90deg,#19d9ff,#1f6bff)}#tgh .x .pr i.on{background:#c0392b}#tgh .rf{display:block;margin-top:8px;color:#6f7aa0;font-size:.72rem}#tgh .vc{color:#aab5d1;padding:20px 0;text-align:center}";
document.head.appendChild(st);
function dibujar(){
var q=(ov.querySelector("#tgh-q").value||"").toLowerCase().trim();
var f=rows.filter(function(r){
var c=cls(r.estado);
if(filtro==="a"&&!(c==="p"||c==="c"||c==="e"))return false;
if(filtro==="d"&&c!=="d")return false;
if(filtro==="x"&&c!=="x")return false;
if(q&&((r.juego||"")+" "+(r.paquete||"")+" "+r.id).toLowerCase().indexOf(q)<0)return false;
return true});
var cur=0,ent=0,gas=0;
rows.forEach(function(r){var c=cls(r.estado);if(c==="d"){ent++;gas+=Number(r.precio)||0}else if(c!=="x")cur++});
ov.querySelector("#tgh-rs").innerHTML='<div><small>Pedidos</small><b>'+rows.length+'</b></div><div><small>En curso</small><b>'+cur+'</b></div><div><small>Entregados</small><b>'+ent+'</b></div><div><small>Total entregado</small><b>Gs. '+gas.toLocaleString("es-PY")+'</b></div>';
if(!f.length){ov.querySelector("#tgh-l").innerHTML='<div class="vc">'+(rows.length?"No hay pedidos con ese filtro.":"Todavía no tenés pedidos en esta cuenta.")+'</div>';return}
var html="",mesAct="";
f.forEach(function(r){
var d=new Date(r.created_at);
var mes=d.toLocaleDateString("es-PY",{month:"long",year:"numeric"});mes=mes.charAt(0).toUpperCase()+mes.slice(1);
if(mes!==mesAct){mesAct=mes;html+='<div class="mes">'+esc(mes)+'</div>'}
var c=cls(r.estado),p=PASO[c];
var barra="";for(var k=0;k<4;k++){barra+='<i class="'+((c==="x"||k<=p)?"on":"")+'" title="'+NOMBRES[k]+'"></i>'}
html+='<div class="o '+c+'"><div class="t"><b>'+esc(r.juego)+' · '+esc(r.paquete)+'</b><span>Gs. '+Number(r.precio).toLocaleString("es-PY")+'</span></div><div class="m"><em>'+esc(String(r.estado||"").toUpperCase())+'</em><small>'+esc(d.toLocaleString("es-PY",{dateStyle:"medium",timeStyle:"short"}))+'</small></div><div class="pr">'+barra+'</div><span class="rf">Ref. '+esc(String(r.id).slice(0,8).toUpperCase())+'</span></div>'});
ov.querySelector("#tgh-l").innerHTML=html}
async function cargar(){
var s=await db.auth.getSession();
var u=s.data&&s.data.session&&s.data.session.user;if(!u)return;
var [r,a]=await Promise.all([
 db.from("pedidos").select("id,created_at,juego,paquete,precio,estado").eq("usuario_id",u.id),
 db.from("pedidos_archivados").select("id,created_at,juego,paquete,precio,estado,archivado_en").eq("usuario_id",u.id)
]);
if(r.error && a.error){ov.querySelector("#tgh-l").innerHTML='<div class="vc">No se pudieron cargar tus pedidos.</div>';return}
rows=[...(r.data||[]),...(a.data||[])].sort(function(x,y){return new Date(y.created_at||0)-new Date(x.created_at||0)});dibujar()}
function cerrar(){if(ov)ov.classList.remove("on");clearInterval(timer);document.documentElement.style.overflow=""}
btn.addEventListener("click",function(){
if(!ov){
ov=document.createElement("div");ov.id="tgh";
ov.innerHTML='<div class="w"><button type="button" class="bk" id="tgh-x">← Volver a mi cuenta</button><h2>Historial de pedidos</h2><div class="rs" id="tgh-rs"></div><div class="ch" id="tgh-ch"><button type="button" data-f="t" class="on">Todos</button><button type="button" data-f="a">En curso</button><button type="button" data-f="d">Entregados</button><button type="button" data-f="x">Cancelados</button></div><input id="tgh-q" type="search" placeholder="Buscar por juego, paquete o referencia..."><div id="tgh-l"><div class="vc">Cargando...</div></div></div>';
document.body.appendChild(ov);
ov.querySelector("#tgh-x").onclick=cerrar;
ov.querySelector("#tgh-q").oninput=dibujar;
ov.querySelector("#tgh-ch").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;filtro=b.dataset.f;[].forEach.call(this.children,function(c){c.classList.toggle("on",c===b)});dibujar()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")cerrar()})}
ov.classList.add("on");document.documentElement.style.overflow="hidden";
cargar();clearInterval(timer);timer=setInterval(cargar,10000)});
})();
