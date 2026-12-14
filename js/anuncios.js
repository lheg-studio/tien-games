(async function(){
  const db=window.tgSupabase;
  if(!db)return;

  function crearAnuncio(grid,titulo,descripcion,boton,url){
    const card=document.createElement("article");
    card.className="tg-ad-card tg-ad-copy";

    const h=document.createElement("h3");
    h.textContent=titulo;

    const p=document.createElement("p");
    p.textContent=descripcion;

    const a=document.createElement("a");
    a.className="tg-ad-button";
    a.textContent=boton;
    a.href=url;

    card.append(h,p,a);
    grid.appendChild(card);
  }

  try{
    const {data:sessionData}=await db.auth.getSession();
    const user=sessionData?.session?.user;

    if(user){
      const {data:subs}=await db.from("prime_suscripciones")
        .select("id,vence_en")
        .eq("user_id",user.id)
        .eq("estado","activa");

      const active=(subs||[]).some(s=>
        !s.vence_en||new Date(s.vence_en)>new Date()
      );

      if(active)return;
    }

    const {data:ads,error}=await db.from("anuncios_internos")
      .select("titulo,descripcion,imagen_url,boton_texto,boton_url")
      .eq("activo",true)
      .order("orden",{ascending:true})
      .limit(8);

    if(error)console.warn("Anuncios:",error);

    const main=document.querySelector("main");
    if(!main)return;

    const section=document.createElement("section");
    section.className="tg-ads-wrap";

    const heading=document.createElement("div");
    heading.className="tg-ads-title";
    heading.textContent="📢 PROMOCIONES TIEN GAMES";

    const grid=document.createElement("div");
    grid.className="tg-ads-grid";

    (ads||[]).forEach(a=>{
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

      const h=document.createElement("h3");
      h.textContent=a.titulo||"Promoción";

      const p=document.createElement("p");
      p.textContent=a.descripcion||"";

      const link=document.createElement("a");
      link.className="tg-ad-button";
      link.textContent=a.boton_texto||"VER MÁS";

      try{
        const u=new URL(a.boton_url||"index.html",location.href);
        link.href=u.origin===location.origin?u.href:"index.html";
      }catch(e){
        link.href="index.html";
      }

      copy.append(h,p,link);
      card.appendChild(copy);
      grid.appendChild(card);
    });

    // Promociones propias de TIEN GAMES
    crearAnuncio(
      grid,
      "🎡 ¡COMPRÁ CRÉDITOS PARA LA RULETA!",
      "Conseguí 5 créditos por G. 2.500 y probá tu suerte en la ruleta TIEN GAMES.",
      "COMPRAR CRÉDITOS",
      "cuenta.html"
    );

    crearAnuncio(
      grid,
      "🎮 RECARGÁ TUS JUEGOS",
      "Encontrá paquetes y recargas para Free Fire, PUBG Mobile, Blood Strike y Roblox.",
      "VER JUEGOS",
      "index.html#juegos"
    );

    crearAnuncio(
      grid,
      "💎 DESCUBRÍ TIEN PRIME",
      "Disfrutá una experiencia sin anuncios y conocé los beneficios de nuestras membresías.",
      "CONOCER PRIME",
      "prime.html"
    );

    section.append(heading,grid);
    main.prepend(section);

  }catch(error){
    console.error("Error en anuncios TIEN:",error);
  }
})();
