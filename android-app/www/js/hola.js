(function(){
function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function activo(p){return p.ban_tipo==="permanente"||(p.ban_tipo==="temporal"&&p.ban_hasta&&new Date(p.ban_hasta)>new Date())}
function bloquear(p,u,db){
var perm=p.ban_tipo==="permanente";
document.documentElement.style.overflow="hidden";
var o=document.createElement("div");
o.setAttribute("style","position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(70% 40% at 50% -5%,rgba(192,57,43,.35),transparent 70%),#050a1c;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:auto");
var wa="https://wa.me/595993420918?text="+encodeURIComponent("Hola TIEN GAMES, mi cuenta ("+(u.email||"")+") fue baneada. Quiero solicitar que la revisen y me la desbaneen.");
o.innerHTML='<div style="width:100%;max-width:420px;box-sizing:border-box;background:linear-gradient(160deg,#1a1020,#0b0d22);border:1px solid rgba(255,107,107,.5);border-radius:22px;padding:24px"><h1 style="margin:0 0 10px;font-size:1.5rem;color:#ff6b6b">'+(perm?"Tu cuenta fue baneada permanentemente":"Tu cuenta fue baneada temporalmente")+'</h1><p style="margin:0 0 12px;color:#aab5d1">'+(perm?"Ya no podés usar la tienda con esta cuenta.":"Podrás volver a usarla el "+esc(new Date(p.ban_hasta).toLocaleString("es-PY"))+".")+'</p><div style="background:#0a1028;border:1px solid #34436d;border-radius:12px;padding:12px;margin:12px 0;color:#dfe6ff;overflow-wrap:anywhere"><b>Motivo:</b> '+esc(p.ban_motivo||"No se indicó un motivo.")+'</div><a href="'+wa+'" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;padding:13px;border-radius:12px;background:#12a150;color:#fff;font-weight:800;margin:10px 0">Contactar por WhatsApp para solicitar el desbaneo</a><button id="tgb-out" type="button" style="width:100%;padding:13px;border-radius:12px;border:1px solid #34436d;background:transparent;color:#aab5d1;font:inherit;font-weight:700;cursor:pointer">Cerrar sesión</button></div>';
document.body.appendChild(o);
o.querySelector("#tgb-out").onclick=async function(){try{await db.auth.signOut()}catch(e){}location.reload()}}
async function eliminada(u,db){
var motivo=null;
try{var q=await db.rpc("cuenta_eliminada",{p_correo:u.email});motivo=q.data}catch(e){}
try{await db.auth.signOut()}catch(e){}
document.documentElement.style.overflow="hidden";
var o=document.createElement("div");
o.setAttribute("style","position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(70% 40% at 50% -5%,rgba(192,57,43,.35),transparent 70%),#050a1c;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:auto");
o.innerHTML='<div style="width:100%;max-width:420px;box-sizing:border-box;background:linear-gradient(160deg,#1a1020,#0b0d22);border:1px solid rgba(255,107,107,.5);border-radius:22px;padding:24px"><h1 style="margin:0 0 10px;font-size:1.5rem;color:#ff6b6b">'+(motivo?"Tu cuenta fue eliminada de TIEN GAMES por correo inválido":"Esta cuenta ya no existe")+'</h1><p style="margin:0 0 14px;color:#aab5d1">'+(motivo?"El correo con el que te registraste no es válido. Podés crear una cuenta nueva con un correo real.":"Podés crear una cuenta nueva para seguir usando TIEN GAMES.")+'</p><a href="cuenta.html" style="display:block;text-align:center;text-decoration:none;padding:13px;border-radius:12px;background:linear-gradient(100deg,#19d9ff,#1f6bff);color:#fff;font-weight:800">Crear una cuenta nueva</a></div>';
document.body.appendChild(o)}
async function init(){
try{
if(!window.tgSupabase){
if(!window.supabase) await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
await load('js/supabase-config.js');
}
var db=window.tgSupabase;if(!db)return;
var r=await db.auth.getSession();
var u=r.data&&r.data.session&&r.data.session.user;if(!u){location.replace('cuenta.html');return}
var pf=await db.from("perfiles").select("ban_tipo,ban_hasta,ban_motivo").eq("id",u.id).maybeSingle();
if(!pf.error&&!pf.data){await eliminada(u,db);return}
if(pf.data&&activo(pf.data)){bloquear(pf.data,u,db);return}
var m=u.user_metadata||{};
var n=String(m.full_name||m.name||(u.email||'').split('@')[0]||'').trim().split(' ')[0];
if(!n)return;
var b=document.createElement('button');
b.type='button';
b.textContent='Hola, '+n;
b.setAttribute('style','position:fixed;top:10px;right:10px;z-index:9998;padding:8px 14px;border-radius:99px;border:1px solid rgba(25,217,255,.6);background:rgba(8,12,32,.85);color:#fff;font:700 .85rem system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 0 14px rgba(31,107,255,.45)');
b.onclick=function(){location.href='cuenta.html'};
document.body.appendChild(b);
}catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
