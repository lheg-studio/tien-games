(function(){
var db=window.tgSupabase;if(!db)return;
var nav=document.querySelector(".admin-tabs");if(!nav)return;
var card=document.createElement("div");card.className="card";card.id="tgTienda";
card.innerHTML='<div class="top"><div><h2 style="margin:0">Estado de la tienda</h2><p class="small" id="tgT-s" style="margin:6px 0 0">Cargando...</p></div><button id="tgT-b" type="button" style="width:auto;min-width:160px" disabled>...</button></div><label class="small muted" for="tgT-m" style="display:block;margin-top:10px">Mensaje que verán los clientes cuando esté apagada (opcional)</label><input id="tgT-m" maxlength="160" placeholder="Ej.: Estamos haciendo mejoras. Volvemos pronto.">';
nav.parentNode.insertBefore(card,nav);
var est=card.querySelector("#tgT-s"),btn=card.querySelector("#tgT-b"),inp=card.querySelector("#tgT-m"),activa=true;
function pintar(){
est.textContent=activa?"La tienda está ENCENDIDA y recibiendo pedidos.":"La tienda está APAGADA: los clientes ven un error de conexión.";
est.style.color=activa?"#80e6a2":"#ff8b8b";
btn.textContent=activa?"Apagar tienda":"Encender tienda";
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
if(r.error||!r.data||!r.data.length){est.textContent="No se pudo cambiar el estado. Revisá los permisos.";est.style.color="#ff8b8b";btn.disabled=false;return}
activa=nuevo;pintar()};
db.auth.getSession().then(function(r){if(r.data&&r.data.session)cargar()});
db.auth.onAuthStateChange(function(ev,ses){if(ses)setTimeout(cargar,0)});
})();
