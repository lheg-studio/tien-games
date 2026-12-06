#!/usr/bin/env python3
from pathlib import Path
import shutil
import sys

ROOT = Path.home() / "tien-games-source"
CLIENT = ROOT / "js" / "chat.js"
ADMIN = ROOT / "js" / "admin-chat.js"

def replace_once(text, old, new, label):
    count = text.count(old)
    if count != 1:
        raise RuntimeError(f"{label}: esperaba 1 coincidencia, encontré {count}. No se modificó ese archivo.")
    return text.replace(old, new, 1)

def replace_between(text, start, end, new, label):
    i = text.find(start)
    j = text.find(end, i + len(start))
    if i < 0 or j < 0:
        raise RuntimeError(f"No se encontró el bloque: {label}")
    return text[:i] + new + text[j:]

if not ROOT.is_dir() or not CLIENT.is_file() or not ADMIN.is_file():
    sys.exit("No encuentro ~/tien-games-source/js/chat.js y js/admin-chat.js.")

client = CLIENT.read_text(encoding="utf-8")
admin = ADMIN.read_text(encoding="utf-8")

client_helpers = r'''
function infoImagen(cuerpo){
var texto=String(cuerpo||""),ini=texto.indexOf("[[TGIMG:"),fin=texto.indexOf("]]",ini);
if(ini<0||fin<0)return{path:null,texto:texto};
var path=texto.slice(ini+8,fin);
return{path:path,texto:(texto.slice(0,ini)+texto.slice(fin+2)).trim()};
}
function htmlContenido(cuerpo){
var x=infoImagen(cuerpo);
return (x.path?'<a class="tgch-img" data-tgimg="'+esc(x.path)+'" target="_blank" rel="noopener">Cargando imagen...</a>':"")+(x.texto?'<div class="tgch-caption">'+esc(x.texto)+'</div>':"");
}
function resolverImagenes(root){
if(!root)return;
root.querySelectorAll("[data-tgimg]").forEach(async function(el){
var path=el.getAttribute("data-tgimg"),url=urlsImagenes[path];
if(!url){var r=await db.storage.from("chat-images").createSignedUrl(path,3600);if(r.error){el.textContent="No se pudo cargar la imagen";return}url=r.data.signedUrl;urlsImagenes[path]=url}
el.href=url;el.innerHTML='<img src="'+esc(url)+'" alt="Imagen adjunta" loading="lazy">';
});
}
'''
admin_helpers = client_helpers.replace("tgch-", "tgma-")

# Cliente
client = replace_once(client, "var abierto=false,forzar=false,msgs=[],t=null,listo=false,ocupado=false,info=null,tInfo=0;",
    "var abierto=false,forzar=false,msgs=[],t=null,listo=false,ocupado=false,info=null,tInfo=0,fileInput=null,urlsImagenes={};", "variables cliente")
client = replace_once(client, "function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}",
    client_helpers + "function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}", "helpers cliente")
client = replace_once(client, "document.head.appendChild(st);",
    'st.textContent += "#tgch .tgch-img{display:block;margin-top:5px}#tgch .tgch-img img{display:block;max-width:100%;max-height:260px;border-radius:12px;object-fit:contain}#tgch .tgch-caption{margin-top:5px}#tgch .fm .at{width:42px;height:42px;flex:none;border:1px solid #34517c;background:#101a3d;color:#19d9ff;font-size:1.45rem;padding:0}";\ndocument.head.appendChild(st);',
    "estilos cliente")
client = replace_between(client, "function burbuja(m){", "function pintar(){", r'''function burbuja(m){
var cab="";
if(m.de_admin)cab='<div class="who'+(m.bot?"":" as")+'">'+(m.bot?ICO_BOT+"Asistente virtual":ICO_USER+"Asesor TIEN GAMES")+'</div>';
return '<div class="m '+(m.de_admin?"ad":"yo")+'">'+cab+htmlContenido(m.cuerpo)+'<small>'+esc(hora(m.created_at))+'</small></div>'}
''', "burbuja cliente")
client = replace_once(client, "lista.innerHTML=h;\nif(forzar||cerca)", "lista.innerHTML=h;resolverImagenes(lista);\nif(forzar||cerca)", "carga imagen cliente")
client = replace_once(client, '<form class="fm"><input maxlength="1000" placeholder="Escribí tu mensaje..." autocomplete="off"><button type="submit" disabled aria-label="Enviar">',
    '<form class="fm"><button type="button" class="at" aria-label="Adjuntar imagen">＋</button><input type="file" id="tgch-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><input maxlength="1000" placeholder="Escribí tu mensaje..." autocomplete="off"><button id="tgch-send" type="submit" disabled aria-label="Enviar">', "form cliente")
client = replace_once(client, 'lista=box.querySelector(".ms");inp=box.querySelector("input");env=box.querySelector(".fm button");',
    'lista=box.querySelector(".ms");inp=box.querySelector(".fm input:not([type=file])");fileInput=box.querySelector("#tgch-file");env=box.querySelector("#tgch-send");', "selectores cliente")
client = replace_once(client, 'inp.addEventListener("input",function(){env.disabled=!inp.value.trim()});',
    '''inp.addEventListener("input",function(){env.disabled=!inp.value.trim()&&!fileInput.files.length});
box.querySelector(".at").addEventListener("click",function(){fileInput.click()});
fileInput.addEventListener("change",function(){env.disabled=!inp.value.trim()&&!fileInput.files.length;if(fileInput.files.length)box.querySelector(".er").textContent="Imagen seleccionada: "+fileInput.files[0].name});''', "eventos cliente")
client = replace_between(client, "async function enviar(e){", "function crear(){", r'''async function enviarArchivo(file,caption){
if(!file)return false;
var tipos={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
if(!tipos[file.type]){box.querySelector(".er").textContent="Formato no permitido. Usá JPG, PNG, WEBP o GIF.";return false}
if(file.size>5242880){box.querySelector(".er").textContent="La imagen no puede superar 5 MB.";return false}
var path=uid+"/"+(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2))+"."+tipos[file.type];
var up=await db.storage.from("chat-images").upload(path,file,{contentType:file.type,cacheControl:"3600",upsert:false});
if(up.error){box.querySelector(".er").textContent="No se pudo subir la imagen. Intentá de nuevo.";return false}
return await enviarTexto("[[TGIMG:"+path+"]]"+(caption?"\n"+caption:""));
}
async function enviar(e){
e.preventDefault();
var v=inp.value.trim(),file=fileInput.files&&fileInput.files[0];if(!v&&!file)return;
inp.value="";fileInput.value="";env.disabled=true;
var ok=file?await enviarArchivo(file,v):await enviarTexto(v);
if(ok===false){inp.value=v;box.querySelector(".er").textContent="No se pudo enviar. Intentá de nuevo.";env.disabled=false}
}
''', "envío cliente")

# Administración
admin = replace_once(admin, "var btn=null,badge=null,ov=null,actual=null,chats=[],iniciado=false;",
    "var btn=null,badge=null,ov=null,actual=null,chats=[],iniciado=false,fileInput=null,urlsImagenes={};", "variables admin")
admin = replace_once(admin, 'function hora(d){return new Date(d).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})}',
    'function hora(d){return new Date(d).toLocaleString("es-PY",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})}\n' + admin_helpers, "helpers admin")
admin = replace_once(admin, "document.head.appendChild(st);",
    'st.textContent += "#tgm-ov .tgma-img{display:block;margin-top:5px}#tgm-ov .tgma-img img{display:block;max-width:100%;max-height:320px;border-radius:12px;object-fit:contain}#tgm-ov .tgma-caption{margin-top:5px}#tgm-ov .at{flex:none;padding:9px 12px;background:#10183a!important;color:#19d9ff!important;border:1px solid #34436d!important}";\ndocument.head.appendChild(st);',
    "estilos admin")
admin = replace_once(admin, '<form class="fm" id="tgm-f" style="display:none"><input id="tgm-i" maxlength="1000" placeholder="Escribí tu respuesta..." autocomplete="off"><button type="submit">Enviar</button></form>',
    '<form class="fm" id="tgm-f" style="display:none"><button type="button" class="at" id="tgm-attach">＋</button><input type="file" id="tgm-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><input id="tgm-i" maxlength="1000" placeholder="Escribí tu respuesta..." autocomplete="off"><button type="submit">Enviar</button></form>', "form admin")
admin = replace_once(admin, 'ov.querySelector("#tgm-f").addEventListener("submit",enviar);',
    'ov.querySelector("#tgm-f").addEventListener("submit",enviar);\nfileInput=ov.querySelector("#tgm-file");ov.querySelector("#tgm-attach").onclick=function(){fileInput.click()};', "eventos admin")
admin = replace_once(admin, '''b.innerHTML=(r.data||[]).map(function(m){return '<div class="m '+(m.de_admin?"ad":"cl")+'">'+esc(m.cuerpo)+(m.marcado?''',
    '''b.innerHTML=(r.data||[]).map(function(m){return '<div class="m '+(m.de_admin?"ad":"cl")+'">'+htmlContenido(m.cuerpo)+(m.marcado?''', "render admin")
admin = replace_once(admin, 'if(forzar||cerca)b.scrollTop=b.scrollHeight;\nawait db.rpc("admin_marcar_leidos"',
    'resolverImagenes(b);if(forzar||cerca)b.scrollTop=b.scrollHeight;\nawait db.rpc("admin_marcar_leidos"', "carga imágenes admin")
admin = replace_between(admin, "async function enviar(e){", "async function abrir(id,nombre,correo){", r'''async function enviar(e){
e.preventDefault();
var i=ov.querySelector("#tgm-i"),txt=i.value.trim(),file=fileInput&&fileInput.files&&fileInput.files[0];
if((!txt&&!file)||!actual)return;
i.value="";if(fileInput)fileInput.value="";
var cuerpo=txt;
if(file){
var tipos={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
if(!tipos[file.type]||file.size>5242880){i.value=txt;alert("Usá JPG, PNG, WEBP o GIF de hasta 5 MB.");return}
var path=actual+"/"+(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2))+"."+tipos[file.type];
var up=await db.storage.from("chat-images").upload(path,file,{contentType:file.type,cacheControl:"3600",upsert:false});
if(up.error){i.value=txt;alert("No se pudo subir la imagen.");return}
cuerpo="[[TGIMG:"+path+"]]"+(txt?"\n"+txt:"");
}
var r=await db.from("mensajes").insert({user_id:actual,de_admin:true,cuerpo:cuerpo});
if(r.error){i.value=txt;alert("No se pudo enviar el mensaje.");return}
await cargarHilo(true)}
''', "envío admin")

for p in (CLIENT, ADMIN):
    shutil.copy2(p, p.with_suffix(p.suffix + ".before-images"))
CLIENT.write_text(client, encoding="utf-8")
ADMIN.write_text(admin, encoding="utf-8")
print("Listo: js/chat.js y js/admin-chat.js actualizados.")
print("Copias de seguridad: chat.js.before-images y admin-chat.js.before-images")
print("Verificá con: node --check js/chat.js && node --check js/admin-chat.js")
