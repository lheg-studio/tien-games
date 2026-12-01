(function(){
var db=window.tgSupabase;if(!db)return;
var filtro="t",mapa={},timer=null;
function clase(e){e=String(e||"").toUpperCase();if(e.indexOf("ENTREGADO")>-1)return"d";if(e.indexOf("CANCEL")>-1)return"x";if(e.indexOf("PENDIENTE")>-1)return"p";return"e"}
var nav=document.querySelector(".admin-tabs"),ord=document.getElementById("orders");
if(!nav||!ord)return;
var st=document.createElement("div");st.className="pro-stats";st.id="proStats";nav.parentNode.insertBefore(st,nav);
var ch=document.createElement("div");ch.className="pro-chips";ch.id="proChips";
[["t","Todos"],["p","Pendientes"],["e","En proceso"],["d","Entregados"],["x","Cancelados"]].forEach(function(x){var b=document.createElement("button");b.type="button";b.dataset.f=x[0];b.textContent=x[1];if(x[0]==="t")b.className="on";ch.appendChild(b)});
ord.parentNode.insertBefore(ch,ord);
ch.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;filtro=b.dataset.f;[].forEach.call(ch.children,function(c){c.classList.toggle("on",c===b)});aplicar()});
function aplicar(){
[].forEach.call(ord.querySelectorAll(".order"),function(o){
var s=o.querySelector("[data-order-id]");var id=s&&s.getAttribute("data-order-id");
var c=mapa[id]?clase(mapa[id].estado):null;
o.style.display=(filtro==="t"||!c||c===filtro)?"":"none"})}
function pintar(rows){
var n={p:0,e:0,d:0,x:0},v=0;
rows.forEach(function(r){var c=clase(r.estado);n[c]++;if(c==="d")v+=Number(r.precio)||0});
st.innerHTML=[["p","Pendientes",n.p],["e","En proceso",n.e],["d","Entregados",n.d],["x","Cancelados",n.x],["v","Ventas entregadas","Gs. "+v.toLocaleString("es-PY")]].map(function(a){return '<div class="pro-stat '+a[0]+'"><small>'+a[1]+'</small><b>'+a[2]+'</b></div>'}).join("")}
async function refrescar(){
var r=await db.from("pedidos").select("id,estado,precio");
if(r.error||!r.data)return;
mapa={};r.data.forEach(function(x){mapa[x.id]=x});
pintar(r.data);aplicar()}
new MutationObserver(function(){clearTimeout(timer);timer=setTimeout(refrescar,350)}).observe(ord,{childList:true});
})();
