(function(){try{
var K="tg_novedades_v1";
try{if(localStorage.getItem(K))return}catch(e){}
var s=document.createElement("style");
s.textContent="#tgn{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(3,6,18,.82);backdrop-filter:blur(8px);animation:tgnIn .3s ease}#tgn.out{opacity:0;transition:opacity .25s}.tgn-box{width:100%;max-width:400px;box-sizing:border-box;background:linear-gradient(160deg,#0f1737,#090d22);border:1px solid rgba(25,217,255,.45);border-radius:22px;padding:24px;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 60px rgba(31,107,255,.35);animation:tgnPop .45s cubic-bezier(.2,1.3,.4,1)}.tgn-tag{display:inline-block;padding:3px 11px;border-radius:99px;background:linear-gradient(100deg,#19d9ff,#1f6bff);font-size:.7rem;font-weight:800;letter-spacing:.12em}.tgn-box h2{margin:10px 0 4px;font-size:1.4rem}.tgn-sub{margin:0 0 16px;color:#aab5d1;font-size:.92rem}.tgn-it{display:flex;gap:12px;align-items:flex-start;padding:12px;margin:8px 0;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}.tgn-it i{flex:none;width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(25,217,255,.12)}.tgn-it b{display:block;margin-bottom:2px}.tgn-it span{color:#aab5d1;font-size:.86rem;line-height:1.4}.tgn-go{display:block;text-align:center;text-decoration:none;margin-top:16px;padding:13px;border-radius:12px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font-weight:800}.tgn-no{display:block;width:100%;margin-top:8px;padding:12px;border:0;background:transparent;color:#aab5d1;font:inherit;cursor:pointer}@keyframes tgnIn{from{opacity:0}}@keyframes tgnPop{from{opacity:0;transform:translateY(20px) scale(.92)}}";
document.head.appendChild(s);
setTimeout(function(){
var o=document.createElement("div");o.id="tgn";
o.innerHTML='<div class="tgn-box" role="dialog" aria-modal="true" aria-labelledby="tgn-t"><span class="tgn-tag">NUEVO</span><h2 id="tgn-t">Nuevas funciones disponibles</h2><p class="tgn-sub">Ahora tu experiencia en TIEN GAMES es mucho mejor.</p><div class="tgn-it"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#19d9ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></i><div><b>Mi cuenta</b><span>Creá tu cuenta o entrá como invitado y guardá tus datos.</span></div></div><div class="tgn-it"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#19d9ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></i><div><b>Registro de pedidos</b><span>Mirá todos tus pedidos y su estado en tiempo real.</span></div></div><a class="tgn-go" href="cuenta.html">Ir a Mi cuenta</a><button type="button" class="tgn-no">Más tarde</button></div>';
document.body.appendChild(o);
function marcar(){try{localStorage.setItem(K,"1")}catch(e){}}
function cerrar(){marcar();o.classList.add("out");setTimeout(function(){o.remove()},250)}
o.querySelector(".tgn-no").onclick=cerrar;
o.querySelector(".tgn-go").addEventListener("click",marcar);
o.addEventListener("click",function(e){if(e.target===o)cerrar()});
},700);
}catch(e){}})();
