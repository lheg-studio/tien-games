(function(){
var db=window.tgSupabase,me=document.getElementById("me");
if(!db||!me)return;
var box=null,WA="595993420918";
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var st=document.createElement("style");
st.textContent="#tgsc{margin:14px 0;padding:14px;border-radius:16px;background:linear-gradient(160deg,#241a4a,#0d1230);border:1px solid rgba(168,85,247,.55)}#tgsc .t{display:block;color:#e9d5ff;font-size:1rem;font-weight:800}#tgsc p{margin:6px 0 0;color:#cdd5f0;font-size:.88rem;line-height:1.45}#tgsc .n{display:flex;gap:8px;margin-top:10px}#tgsc .n div{flex:1;background:rgba(255,255,255,.06);border-radius:12px;padding:8px 10px}#tgsc .n small{display:block;color:#aab5d1;font-size:.66rem;letter-spacing:.05em;text-transform:uppercase}#tgsc .n strong{font-size:1.25rem;color:#fff}#tgsc .w{margin-top:10px;padding:10px;border-radius:12px;background:rgba(18,161,80,.18);border:1px solid #12a150;font-size:.86rem}#tgsc .w a{color:#4ade80;font-weight:800}";
document.head.appendChild(st);
function rango(s){var a=new Date(s+"T12:00:00"),b=new Date(a.getTime()+6*86400000);var f=function(x){return x.toLocaleDateString("es-PY",{day:"numeric",month:"short"})};return f(a)+" al "+f(b)}
function pintar(d){
if(!d)return;
if(!box){box=document.createElement("div");box.id="tgsc";var hh=me.querySelector("h2");if(hh)me.insertBefore(box,hh);else me.appendChild(box)}
var h='<span class="t">Sorteo semanal · 1000 diamantes</span>';
if(!d.participa){h+='<p>Tu cuenta no puede participar en este momento.</p>'}
else{h+='<p>Por tener tu cuenta ya participás. Además sumás 1 cupón por cada 30.000 Gs de tus pedidos entregados.</p><div class="n"><div><small>Tus participaciones</small><strong>'+d.total+'</strong></div><div><small>Cupones por compras</small><strong>'+d.cupones_compra+'</strong></div></div>'}
if(d.ultimo){
h+='<p>Último sorteo ('+esc(rango(d.ultimo.semana))+'): ganó <b>'+esc(d.ultimo.ganador)+'</b>.</p>';
if(d.ultimo.gane)h+='<div class="w">¡Ganaste! Escribinos por <a href="https://wa.me/'+WA+'?text='+encodeURIComponent("Hola TIEN GAMES, gané el sorteo semanal. Quiero recibir mi premio.")+'" target="_blank" rel="noopener">WhatsApp</a> para recibir tus '+esc(d.ultimo.premio)+'.</div>'}
box.innerHTML=h}
async function cargar(){
if(me.classList.contains("hidden"))return;
var r=await db.rpc("mi_sorteo");
if(r.error)return;
pintar(r.data)}
new MutationObserver(cargar).observe(me,{attributes:true,attributeFilter:["class"]});
cargar();
setInterval(cargar,20000);
})();
