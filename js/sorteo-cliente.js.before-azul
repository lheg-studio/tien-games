(function(){
var db=window.tgSupabase,me=document.getElementById("me");
if(!db||!me)return;
var box=null;
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var st=document.createElement("style");
st.textContent="#tgsc{margin:14px 0;padding:14px;border-radius:16px;background:linear-gradient(160deg,#241a4a,#0d1230);border:1px solid rgba(168,85,247,.55)}#tgsc .t{display:block;color:#e9d5ff;font-size:1rem;font-weight:800}#tgsc p{margin:6px 0 0;color:#cdd5f0;font-size:.85rem;line-height:1.45}#tgsc .g{margin-top:10px}#tgsc .r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;margin-top:6px;background:rgba(255,255,255,.06);border-radius:12px}#tgsc .r small{display:block;color:#aab5d1;font-size:.74rem}#tgsc .r .c{text-align:center}#tgsc .r strong{font-size:1.2rem;color:#fff;display:block}#tgsc .w{margin-top:10px;padding:10px;border-radius:12px;background:rgba(18,161,80,.18);border:1px solid #12a150;font-size:.86rem}#tgsc .w a{color:#4ade80;font-weight:800}";
document.head.appendChild(st);
function pintar(d){
if(!d)return;
if(!box){
box=document.createElement("div");box.id="tgsc";
var hh=me.querySelector("h2");if(hh)me.insertBefore(box,hh);else me.appendChild(box);
box.addEventListener("click",function(e){
var a=e.target.closest("a[data-claim]");if(!a)return;
e.preventDefault();
var x=a.dataset.claim.split("|");
if(window.tgChatAbrir)window.tgChatAbrir("Hola, gané el sorteo de "+x[0]+" ("+x[1]+"). Quiero reclamar mi premio.")})}
var h='<span class="t">Sorteos semanales</span>';
if(!d.participa){h+='<p>Tu cuenta no puede participar en este momento.</p>'}
else{h+='<p>Con cada 30.000 Gs que compres en un juego ganás 1 cupón para el sorteo de ese juego. Al crear tu cuenta recibiste 1 cupón de bienvenida para el próximo sorteo de cada uno.</p>'}
h+='<div class="g">'+(d.sorteos||[]).map(function(s){return '<div class="r"><div><b>'+esc(s.nombre)+'</b><small>Premio: '+esc(s.premio)+'</small></div><div class="c"><strong>'+(d.participa?s.mis_cupones:0)+'</strong><small>cupones</small></div></div>'}).join("")+'</div>';
(d.sorteos||[]).forEach(function(s){
if(s.ultimo&&s.ultimo.gane)h+='<div class="w">¡Ganaste el sorteo de '+esc(s.nombre)+' ('+esc(s.premio)+')! <a href="#" data-claim="'+esc(s.nombre)+'|'+esc(s.premio)+'">Reclamar por el chat</a></div>'});
var ult=(d.sorteos||[]).filter(function(s){return s.ultimo});
if(ult.length)h+='<p>Últimos ganadores: '+ult.map(function(s){return esc(s.nombre)+': <b>'+esc(s.ultimo.ganador)+'</b>'}).join(' · ')+'.</p>';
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
