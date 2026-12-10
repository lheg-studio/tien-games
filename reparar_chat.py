from pathlib import Path
import urllib.request
import re
import shutil

archivo = Path("js/chat.js")
url = "https://raw.githubusercontent.com/lheg-studio/tien-games/master/js/chat.js"

print("Descargando chat.js actual...")
codigo = urllib.request.urlopen(url).read().decode("utf-8")

inicio = codigo.find("async function enviarTexto(txt){")
fin = codigo.find("function bloqueoActivo(){", inicio)

if inicio < 0 or fin < 0:
    raise SystemExit("ERROR: No encontré las funciones originales. No se modificó nada.")

nuevo = r'''
async function pausaReintento(n){
 return new Promise(function(resolve){
  setTimeout(resolve,[500,1200,2500][n]||2500);
 });
}

async function enviarTexto(txt){
 if(bloqueoActivo()){mostrarBloqueo();return false}
 txt=String(txt||"").trim();
 if(!txt)return true;
 if(estadoChat==="survey_pending")return false;

 var er=box.querySelector(".er");
 er.textContent="";

 var esImagen=txt.indexOf("[[TGIMG:")===0;
 var r=null;
 var detalle="";

 for(var intento=0;intento<3;intento++){
  try{
   if(esImagen){
    // Evita duplicar mensajes si el servidor recibió el primero
    // pero la conexión se cortó antes de responder.
    var existe=await db.from("mensajes")
     .select("id")
     .eq("user_id",uid)
     .eq("de_admin",false)
     .eq("cuerpo",txt)
     .limit(1)
     .maybeSingle();

    if(existe.data){
     r={error:null};
     break;
    }

    r=await db.from("mensajes").insert({
     user_id:uid,
     de_admin:false,
     cuerpo:txt
    });
   }else{
    r=await db.functions.invoke("asistente-chat",{
     body:{message:txt}
    });
   }

   if(!r.error&&!(r.data&&r.data.error))break;

   detalle=(r.data&&r.data.error)||
    ((r.error&&r.error.message)||"Error desconocido");

   if(/401|403|no autorizado|permission|policy|row.level|ban|restricci/i.test(detalle)){
    break;
   }
  }catch(e){
   detalle=e&&e.message?e.message:String(e);
  }

  if(intento<2)await pausaReintento(intento);
 }

 if(r&&(r.error||(r.data&&r.data.error))){
  console.error("[TIEN GAMES chat] Error enviando mensaje:",detalle);

  er.textContent=/429|muchos|límite|limit/i.test(detalle)
   ?"El chat está ocupado. Esperá un momento y probá de nuevo."
   :"No se pudo enviar después de varios intentos. Tu mensaje sigue disponible para reenviar.";

  return false;
 }

 forzar=true;
 await refrescar();

 var pb=await db.from("perfiles")
  .select("ban_tipo,ban_hasta")
  .eq("id",uid)
  .maybeSingle();

 if(pb.data&&(
  pb.data.ban_tipo==="permanente"||
  (pb.data.ban_tipo==="temporal"&&
   pb.data.ban_hasta&&new Date(pb.data.ban_hasta)>new Date())
  )){
  location.reload();
 }

 return true;
}

async function enviarArchivo(file,caption){
 if(bloqueoActivo()){mostrarBloqueo();return false}
 if(!file)return false;

 var tipos={
  "image/jpeg":"jpg",
  "image/png":"png",
  "image/webp":"webp",
  "image/gif":"gif"
 };

 if(!tipos[file.type]){
  box.querySelector(".er").textContent=
   "Formato no permitido. Usá JPG, PNG, WEBP o GIF.";
  return false;
 }

 if(file.size>5242880){
  box.querySelector(".er").textContent=
   "La imagen no puede superar 5 MB.";
  return false;
 }

 var path=uid+"/"+
  (crypto.randomUUID?crypto.randomUUID():
   Date.now()+"-"+Math.random().toString(16).slice(2))+
  "."+tipos[file.type];

 var up=null;
 var detalle="";

 for(var intento=0;intento<3;intento++){
  try{
   up=await db.storage.from("chat-images").upload(
    path,
    file,
    {
     contentType:file.type,
     cacheControl:"3600",
     upsert:false
    }
   );

   if(!up.error)break;

   detalle=up.error.message||String(up.error);

   // Si el primer intento sí subió el archivo pero se perdió
   // la respuesta, comprobamos si ya existe antes de repetir.
   if(/already exists|resourcealreadyexists|keyalreadyexists/i.test(detalle)){
    var ver=await db.storage.from("chat-images").createSignedUrl(path,60);
    if(!ver.error){
     up={error:null};
     break;
    }
   }

   if(/401|403|accessdenied|policy|mime|too large|entitytoolarge|nosuchbucket/i.test(detalle)){
    break;
   }
  }catch(e){
   detalle=e&&e.message?e.message:String(e);
  }

  if(intento<2)await pausaReintento(intento);
 }

 if(!up||up.error){
  console.error("[TIEN GAMES chat] Error subiendo imagen:",{
   error:detalle,
   tipo:file.type,
   tamano:file.size
  });

  box.querySelector(".er").textContent=
   "No se pudo subir la imagen. Revisá tu conexión y probá otra vez.";

  return false;
 }

 return await enviarTexto(
  "[[TGIMG:"+path+"]]"+(caption?"\n"+caption:"")
 );
}

async function enviar(e){
 e.preventDefault();

 var v=inp.value.trim();
 var file=fileInput.files&&fileInput.files[0];

 if(!v&&!file)return;

 // No borrar la foto ni el texto hasta confirmar el envío.
 env.disabled=true;

 var ok=file
  ?await enviarArchivo(file,v)
  :await enviarTexto(v);

 if(ok===false){
  inp.value=v;

  box.querySelector(".er").textContent=
   box.querySelector(".er").textContent||
   "No se pudo enviar. Intentá de nuevo.";

  env.disabled=false;
 }else{
  inp.value="";
  fileInput.value="";
  env.disabled=true;
 }
}
'''

shutil.copy2(archivo, Path("js/chat.js.backup-reintentos"))
codigo = codigo[:inicio] + nuevo + "\n" + codigo[fin:]
archivo.write_text(codigo, encoding="utf-8")

print("Chat actualizado correctamente.")
print("Copia anterior: js/chat.js.backup-reintentos")
