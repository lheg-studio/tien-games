(function(){
if(window.__tgLoaderInstalled)return;
window.__tgLoaderInstalled=true;

const css=`
#tg-loading{
position:fixed;inset:0;z-index:2147483000;
display:flex;flex-direction:column;align-items:center;
justify-content:center;gap:17px;
background:radial-gradient(circle at 50% 42%,#102b59,#080d20 48%,#030611);
transition:opacity .45s,visibility .45s;
}
#tg-loading.tg-hide{opacity:0;visibility:hidden;pointer-events:none}
.tg-mark{position:relative;width:78px;height:78px;
display:grid;place-items:center;animation:tg-bob 1.15s ease-in-out infinite}
.tg-mark svg{position:absolute;width:72px;height:72px}
.tg-cyan{transform:translate(-4px,-2px);filter:drop-shadow(0 0 9px #19d9ff)}
.tg-blue{transform:translate(4px,2px);filter:drop-shadow(0 0 10px #2874ff)}
.tg-white{filter:drop-shadow(0 0 13px #fff7)}
.tg-name{font:900 17px system-ui;letter-spacing:3px;color:white}
.tg-name span{color:#19d9ff}
.tg-track{width:112px;height:3px;border-radius:9px;background:#192b4b;overflow:hidden}
.tg-track:after{content:"";display:block;width:42%;height:100%;
background:linear-gradient(90deg,#19d9ff,#2874ff);
animation:tg-progress 1.05s ease-in-out infinite}
@keyframes tg-bob{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.045)}}
@keyframes tg-progress{0%{transform:translateX(-110%)}100%{transform:translateX(270%)}}
@media(prefers-reduced-motion:reduce){.tg-mark,.tg-track:after{animation:none}}
`;

function install(){
if(document.getElementById("tg-loading"))return;

const style=document.createElement("style");
style.textContent=css;
document.head.appendChild(style);

const el=document.createElement("div");
el.id="tg-loading";
el.setAttribute("role","status");
el.setAttribute("aria-label","Cargando TIEN GAMES");

const svg='<svg viewBox="0 0 100 100"><path d="M26 22h49v15H57v43H41V37H26z" fill="currentColor"/></svg>';

el.innerHTML=`
<div class="tg-mark">
<div class="tg-cyan" style="color:#19d9ff">${svg}</div>
<div class="tg-blue" style="color:#2874ff">${svg}</div>
<div class="tg-white" style="color:white">${svg}</div>
</div>
<div class="tg-name">TIEN <span>GAMES</span></div>
<div class="tg-track"></div>`;

document.body.appendChild(el);

const start=Date.now();
let done=false;

function hide(){
if(done)return;
done=true;
setTimeout(()=>{
el.classList.add("tg-hide");
setTimeout(()=>el.remove(),500);
},Math.max(0,650-(Date.now()-start)));
}

if(document.readyState==="complete")hide();
else window.addEventListener("load",hide,{once:true});

setTimeout(hide,3500);
}

if(document.readyState==="loading")
document.addEventListener("DOMContentLoaded",install,{once:true});
else install();
})();
