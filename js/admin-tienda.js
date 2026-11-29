(function(){
var db=window.tgSupabase;if(!db)return;
var nav=document.querySelector(".admin-tabs");if(!nav)return;
if(document.getElementById("tgTienda"))return;
var st=document.createElement("style");
st.textContent="#tgTienda{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px!important;margin-bottom:10px!important}#tgTienda .dot{width:10px;height:10px;border-radius:50%;background:#80e6a2;box-shadow:0 0 10px #80e6a2;flex:none}#tgTienda.off .dot{background:#ff6b6b;box-shadow:0 0 10px #ff6b6b}#tgTienda .tx{flex:1;min-width:140px;font-size:.88rem;font-weight:700}#tgTienda button{width:auto!important;min-width:0!important;margin:0!important;padding:9px 14px!important;font-size:.8rem}#tgTienda input{flex:1 1 100%;margin:0!important;padding:10px!important;font-size:.85rem}";
document.head.appendChild(st);
var card=document.createElement("div");card.className="card";card.id="tgTienda";
card.innerHTML='<span class="dot"></span><span class="tx" id="tgT-s">Cargando tienda...</span><button id="tgT-b" type="button" disabled>...</button><input id="tgT-m" maxlength="160" placeholder="Mensaje para los clientes si apagas la tienda (opcional)">';
var ref=document.getElementById("proStats")||nav;
ref.parentNode.insertBefore(card,ref);
var est=card.querySelector("#tgT-s"),btn=card.querySelector("#tgT-b"),inp=card.querySelector("#tgT-m"),activa=true;
function pintar(){
card.classList.toggle("off",!activa);
est.textContent=activa?"Tienda ENCENDIDA: recibe pedidos":"Tienda APAGADA: los clientes ven un error";
btn.textContent=activa?"Apagar":"Encender";
btn.style.background=activa?"#c0392b":"#12a150";
btn.disabled=false}
async function cargar(){
var r=await db.from("tienda_estado").select("activa,mensaje").eq("id",1).maybeSingle();
if(r.error||!r.data){est.textContent="No se pudo leer el estado de la tienda.";return}
activa=r.data.activa!==false;inp.value=r.data.mensaje||"";pintar()}
btn.onclick=async function(){
var nuevo=!activa;
if(!confirm(nuevo?"¿Encender la tienda?":"¿Apagar la tienda? Los clientes verán un error y no podrán hacer pedidos."))return;
btn.disabled=true;
var ses=await db.auth.getSession();
var uid=ses.data&&ses.data.session&&ses.data.session.user.id;
var r=await db.from("tienda_estado").update({activa:nuevo,mensaje:inp.value.trim()||null,actualizado_en:new Date().toISOString(),actualizado_por:uid||null}).eq("id",1).select("id");
if(r.error||!r.data||!r.data.length){est.textContent="No se pudo cambiar el estado. Revisá los permisos.";btn.disabled=false;return}
activa=nuevo;pintar()};
db.auth.getSession().then(function(r){if(r.data&&r.data.session)cargar()});
db.auth.onAuthStateChange(function(ev,ses){if(ses)setTimeout(cargar,0)});
})();
