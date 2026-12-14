(async function(){
  const db=window.tgSupabase;
  if(!db)return;

  try{
    const session=await db.auth.getSession();
    const user=session.data?.session?.user;

    if(user){
      const prime=await db.from("prime_suscripciones")
        .select("id,vence_en")
        .eq("user_id",user.id)
        .eq("estado","activa")
        .limit(1);

      if(prime.data?.some(p=>!p.vence_en||new Date(p.vence_en)>new Date()))return;
    }

    const result=await db.from("anuncios_internos")
      .select("titulo,descripcion,imagen_url,boton_texto,boton_url")
      .eq("activo",true)
      .order("orden",{ascending:true})
      .limit(8);

    if(result.error||!result.data?.length)return;

    const main=document.querySelector("main");
    if(!main)return;

    const section=document.createElement("section");
    section.className="tg-ads-wrap";
    section.innerHTML='<div class="tg-ads-title">PROMOCIONES DE TIEN GAMES</div>';

    const grid=document.createElement("div");
    grid.className="tg-ads-grid";

    result.data.forEach(a=>{
      const card=document.createElement("article");
      card.className="tg-ad-card";

      if(a.imagen_url){
        const img=document.createElement("img");
        img.className="tg-ad-img";
        img.src=a.imagen_url;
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

      try{
        const url=new URL(a.boton_url||"index.html",location.href);
        link.href=url.origin===location.origin?url.href:"index.html";
      }catch(e){link.href="index.html";}

      copy.append(title,desc,link);
      card.appendChild(copy);
      grid.appendChild(card);
    });

    section.appendChild(grid);
    main.prepend(section);
  }catch(error){
    console.error("Error anuncios TIEN:",error);
  }
})();
