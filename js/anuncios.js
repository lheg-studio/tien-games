(async function(){
  const db=window.tgSupabase;
  if(!db)return;

  const safeUrl=(value)=>{
    try{
      const u=new URL(value||"index.html",location.href);
      return u.origin===location.origin?u.href:"index.html";
    }catch(e){return "index.html";}
  };

  try{
    const {data:sessionData}=await db.auth.getSession();
    const user=sessionData?.session?.user;

    if(user){
      const {data:subs}=await db.from("prime_suscripciones")
        .select("id,vence_en")
        .eq("user_id",user.id)
        .eq("estado","activa");

      const active=(subs||[]).some(s=>!s.vence_en||new Date(s.vence_en)>new Date());
      if(active)return;
    }

    const {data:ads,error}=await db.from("anuncios_internos")
      .select("titulo,descripcion,imagen_url,boton_texto,boton_url")
      .eq("activo",true)
      .order("orden",{ascending:true})
      .limit(8);

    if(error)console.warn("No se pudieron cargar los anuncios:",error);

    const main=document.querySelector("main");
    if(!main)return;

    const section=document.createElement("section");
    section.className="tg-ads-wrap";

    const heading=document.createElement("div");
    heading.className="tg-ads-title";
    heading.textContent="📢 PROMOCIONES DE TIEN GAMES";
    section.appendChild(heading);

    const grid=document.createElement("div");
    grid.className="tg-ads-grid";

    (ads||[]).forEach(a=>{
      const card=document.createElement("article");
      card.className="tg-ad-card";

      if(a.imagen_url){
        const img=document.createElement("img");
        img.className="tg-ad-img";
        img.src=safeUrl(a.imagen_url);
        img.alt=a.titulo||"Promoción";
        card.appendChild(img);
      }

      const copy=document.createElement("div");
      copy.className="tg-ad-copy";

      const title=document.createElement("h3");
      title.textContent=a.titulo||"Promoción";

      const desc=document.createElement("p");
      desc.textContent=a.descripcion||"";

      const link=document.createElement("a");
      link.className="tg-ad-button";
      link.textContent=a.boton_texto||"VER MÁS";
      link.href=safeUrl(a.boton_url);

      copy.append(title,desc,link);
      card.appendChild(copy);
      grid.appendChild(card);
    });

    if(!ads?.length){
      const card=document.createElement("article");
      card.className="tg-ad-card tg-ad-copy";
      const title=document.createElement("h3");
      title.textContent="Descubrí las novedades de TIEN GAMES";
      const desc=document.createElement("p");
      desc.textContent="Conocé las promociones y beneficios exclusivos.";
      const link=document.createElement("a");
      link.className="tg-ad-button";
      link.href="prime.html";
      link.textContent="CONOCER PRIME";
      card.append(title,desc,link);
      grid.appendChild(card);
    }

    section.appendChild(grid);
    const promo=document.createElement("div");
    promo.className="tg-prime-promo";
    promo.innerHTML='<strong>💎 ¿Cansado de los anuncios?</strong> Con PRIME disfrutás TIEN GAMES sin anuncios. <a class="tg-prime-button" href="prime.html">VER PRIME</a>';
    section.appendChild(promo);
    main.prepend(section);

    // Ventana publicitaria ocasional. Siempre se puede cerrar.
    const allowedPages=["","index.html","free-fire.html","blood-strike.html","pubg-mobile.html","roblox.html"];
    if(!allowedPages.includes(location.pathname.split("/").pop()))return;

    let last=0;
    try{last=Number(sessionStorage.getItem("tg_ad_last")||0);}catch(e){}
    if(Date.now()-last<180000)return;

    setTimeout(()=>{
      if(document.hidden||document.querySelector("input:focus,textarea:focus"))return;
      const overlay=document.createElement("div");
      overlay.className="tg-ad-overlay";

      const modal=document.createElement("div");
      modal.className="tg-ad-modal";

      const close=document.createElement("button");
      close.className="tg-ad-close";
      close.type="button";
      close.textContent="×";
      close.setAttribute("aria-label","Cerrar anuncio");

      const title=document.createElement("h2");
      title.textContent="💎 Conocé TIEN PRIME";

      const desc=document.createElement("p");
      desc.textContent="Navegá sin anuncios y descubrí beneficios exclusivos para miembros PRIME.";

      const link=document.createElement("a");
      link.className="tg-prime-button";
      link.href="prime.html";
      link.textContent="DESCUBRIR PRIME";

      const dismiss=()=>{
        overlay.remove();
        try{sessionStorage.setItem("tg_ad_last",String(Date.now()));}catch(e){}
      };

      close.onclick=dismiss;
      overlay.addEventListener("click",e=>{if(e.target===overlay)dismiss();});
      modal.append(close,title,desc,link);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
    },10000);

  }catch(e){
    console.error("Anuncios TIEN GAMES:",e);
  }
})();
