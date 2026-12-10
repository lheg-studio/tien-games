from pathlib import Path
from datetime import datetime, timedelta, timezone
import re

p = Path("js/chat.js")
s = p.read_text()

if "MANTENIMIENTO_HASTA" in s:
    raise SystemExit("El bloqueo ya está instalado.")

fin = (datetime.now(timezone.utc) + timedelta(minutes=5)).isoformat()

s = s.replace(
    'var SALUDO_DEF=',
    f'var MANTENIMIENTO_HASTA=Date.parse("{fin}");\nvar bloqueoTimer=null;\nvar SALUDO_DEF=',
    1
)

s = s.replace(
    'document.head.appendChild(st);',
    '''st.textContent += "#tgch .tgch-maint{position:absolute;inset:0;z-index:100;background:rgba(5,10,28,.97);backdrop-filter:blur(9px);display:flex;align-items:center;justify-content:center;padding:26px;text-align:center}#tgch .tgch-maint-card{max-width:310px;border:1px solid rgba(25,217,255,.35);border-radius:22px;padding:26px 20px;background:linear-gradient(155deg,#13244d,#080d24)}#tgch .tgch-maint-icon{font-size:2.2rem;margin-bottom:12px}#tgch .tgch-maint h3{margin:0 0 10px;color:#fff}#tgch .tgch-maint p{color:#c5d3f3;font-size:.9rem;line-height:1.5}#tgch .tgch-countdown{display:block;margin-top:17px;color:#19d9ff;font-size:1.2rem}";
document.head.appendChild(st);''',
    1
)

s = s.replace(
    'function crear(){',
    '''function bloqueoActivo(){return Date.now()<MANTENIMIENTO_HASTA}
function mostrarBloqueo(){
 if(!box||!bloqueoActivo())return;
 var ov=box.querySelector(".tgch-maint");
 if(!ov){
  ov=document.createElement("div");
  ov.className="tgch-maint";
  ov.innerHTML='<div class="tgch-maint-card"><div class="tgch-maint-icon">🛠️</div><h3>Estamos teniendo inconvenientes</h3><p>Nuestro chat está presentando algunos inconvenientes técnicos. Estamos trabajando para solucionarlos.<br><br>Por favor, intentá nuevamente en unos minutos. Gracias por tu paciencia.</p><strong class="tgch-countdown"></strong></div>';
  box.appendChild(ov);
 }
 var reloj=ov.querySelector(".tgch-countdown");
 function tick(){
  var falta=Math.max(0,MANTENIMIENTO_HASTA-Date.now());
  if(!falta){ov.remove();clearInterval(bloqueoTimer);bloqueoTimer=null;return}
  var seg=Math.ceil(falta/1000);
  reloj.textContent="Volvemos en "+Math.floor(seg/60)+":"+String(seg%60).padStart(2,"0");
 }
 tick();
 if(!bloqueoTimer)bloqueoTimer=setInterval(tick,1000);
}
function crear(){''',
    1
)

s = s.replace(
    'abierto=true;box.classList.add("on");btn.style.display="none";',
    'abierto=true;box.classList.add("on");btn.style.display="none";mostrarBloqueo();',
    1
)

s = s.replace(
    'async function enviarTexto(txt){',
    'async function enviarTexto(txt){\nif(bloqueoActivo()){mostrarBloqueo();return false}',
    1
)

s = s.replace(
    'async function enviarArchivo(file,caption){',
    'async function enviarArchivo(file,caption){\nif(bloqueoActivo()){mostrarBloqueo();return false}',
    1
)

s = s.replace(
    'async function solicitarAsesor(){',
    'async function solicitarAsesor(){\nif(bloqueoActivo()){mostrarBloqueo();return}',
    1
)

p.write_text(s)

p = Path("index.html")
s = p.read_text().replace(
    '<script src="js/chat.js"></script>',
    '<script src="js/chat.js?v=mantenimiento"></script>',
    1
)
p.write_text(s)

print("Bloqueo preparado. Durará 5 minutos desde ahora.")
