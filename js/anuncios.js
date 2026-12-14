(function(){
  "use strict";
  var db=window.tgSupabase;
  if(!db || /(^|\/)(admin|cuenta|login)(\.html)?$/i.test(location.pathname)) return;

  function safeLink(value){
    var v=String(value||"index.html").trim();
    if(!v || /^(javascript|data|vbscript):/i.test(v)) return "index.html";
    try{
      var u=new URL(v,location.href);
      if(u.origin!==location.origin) return "index.html";
      return u.href;
    }catch(e){ return "index.html"; }
  }
  function make(tag,cls,text){
    var el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text!==undefined) el.textContent=text;
    return el;
  }
  async function primeActivo(){
    var s=await db.auth.getSession();
    var user=s.data&&s.data.session&&s.data.session.user;
    if(!user) return false;
    var r=await db.from("prime_suscripciones")
      .select("estado,vence_en").eq("user_id",user.id).maybeSingle();
    if(r.error || !r.data) return false; // Si no se puede comprobar, no ocultar promociones.
    return r.data.estado==="activa" && r.data.vence_en && new Date(r.data.vence_en)>new Date();
  }
  function destino(){
    var main=document.querySelector("main");
    if(!main) return null;
    var hero=main.querySelector(".hero");
    if(hero && hero.parentNode) return {parent:hero.parentNode,after:hero};
    return {parent:main,after:null};
  }
  async function cargar(){
    try{
      if(await primeActivo()) return;
      var r=await db.from("anuncios_tien")
        .select("id,titulo,descripcion,imagen_url,boton_texto,enlace,ubicacion,prioridad")
        .eq("activo",true).order("prioridad",{ascending:true})
        .order("creado_en",{ascending:false}).limit(8);
      if(r.error || !r.data || !r.data.length) return;
      var loc=/^(free-fire|blood-strike|pubg-mobile|roblox)\.html$/i.test(location.pathname.split("/").pop())?"juegos":"inicio";
      var ads=r.data.filter(function(a){return a.ubicacion==="ambas"||a.ubicacion===loc;});
      if(!ads.length) return;
      var target=destino(); if(!target) return;
      var wrap=make("section","tg-ads-wrap");
      wrap.setAttribute("aria-label","Promociones de TIEN GAMES");
      wrap.appendChild(make("div","tg-ads-title","PROMOCIONES DE TIEN GAMES"));
      var grid=make("div","tg-ads-grid");
      ads.forEach(function(a){
        var card=make("article","tg-ad-card");
        if(a.imagen_url){
          var img=make("img","tg-ad-img");
          img.src=safeLink(a.imagen_url); img.alt=a.titulo||"Promoción TIEN GAMES";
          img.loading="lazy"; img.onerror=function(){img.remove();};
          card.appendChild(img);
        }
        var copy=make("div","tg-ad-copy");
        copy.appendChild(make("span","tg-ad-tag","OFERTA TIEN GAMES"));
        copy.appendChild(make("h3","",a.titulo));
        if(a.descripcion) copy.appendChild(make("p","",a.descripcion));
        var link=make("a","tg-ad-button",a.boton_texto||"VER PROMOCIÓN");
        link.href=safeLink(a.enlace); copy.appendChild(link);
        card.appendChild(copy); grid.appendChild(card);
      });
      wrap.appendChild(grid);
      if(target.after) target.after.insertAdjacentElement("afterend",wrap);
      else target.parent.insertBefore(wrap,target.parent.firstChild);
    }catch(e){console.warn("TIEN anuncios:",e);}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",cargar,{once:true});
  else cargar();
})();
