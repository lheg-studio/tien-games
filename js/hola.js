(function(){
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  async function init(){
    try{
      if(!window.tgSupabase){
        if(!window.supabase) await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
        await load('js/supabase-config.js');
      }
      var db=window.tgSupabase; if(!db) return;
      var r=await db.auth.getSession();
      var u=r.data&&r.data.session&&r.data.session.user; if(!u) return;
      var m=u.user_metadata||{};
      var n=String(m.full_name||m.name||(u.email||'').split('@')[0]||'').trim().split(' ')[0];
      if(!n) return;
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
