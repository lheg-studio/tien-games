(function(){
var K="tg_admin_tema",t="claro";
try{t=localStorage.getItem(K)||"claro"}catch(e){}
document.documentElement.setAttribute("data-tema",t);
function meta(n){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",n==="oscuro"?"#0b0f14":"#f2f4f8")}
function boton(){
var b=document.createElement("button");
b.type="button";b.id="tgTema";b.setAttribute("aria-label","Cambiar tema");
b.textContent=document.documentElement.getAttribute("data-tema")==="oscuro"?"☀":"☾";
b.onclick=function(){
var n=document.documentElement.getAttribute("data-tema")==="oscuro"?"claro":"oscuro";
document.documentElement.setAttribute("data-tema",n);
try{localStorage.setItem(K,n)}catch(e){}
b.textContent=n==="oscuro"?"☀":"☾";
meta(n)};
document.body.appendChild(b);
meta(document.documentElement.getAttribute("data-tema"))}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boton);else boton()
})();
