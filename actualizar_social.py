from pathlib import Path

# =====================================
# TIEN GAMES SOCIAL - CLIENTES
# =====================================

p = Path("social.html")
s = p.read_text()

old = '<button id="report">Reportar</button>'
new = '''<button id="backContacts" type="button">← Contactos</button>
<button id="blockUser" type="button">Bloquear</button>
<button id="report" type="button">Reportar</button>'''

assert old in s, "No encontré el botón Reportar."

s = s.replace(old, new, 1)

marker = '$("report").onclick=async()=>{'
assert marker in s, "No encontré el controlador de reportes."

handlers = r'''
$("backContacts").onclick=async()=>{
if(channel){
await db.removeChannel(channel);
channel=null;
}
active=null;
$("chat").classList.add("hidden");
$("empty").classList.remove("hidden");
};

async function refreshBlockButton(){
if(!active)return;

const q=await db.from("social_bloqueos")
.select("bloqueado")
.eq("bloqueador",me.id)
.eq("bloqueado",active.p.user_id)
.maybeSingle();

$("blockUser").textContent=q.data?"Desbloquear":"Bloquear";
}

$("blockUser").onclick=async()=>{
if(!active)return;

const target=active.p.user_id;

const q=await db.from("social_bloqueos")
.select("bloqueado")
.eq("bloqueador",me.id)
.eq("bloqueado",target)
.maybeSingle();

if(q.error){
alert("No se pudo comprobar el bloqueo.");
return;
}

if(q.data){
const r=await db.from("social_bloqueos")
.delete()
.eq("bloqueador",me.id)
.eq("bloqueado",target);

if(r.error){
alert("No se pudo desbloquear: "+r.error.message);
return;
}

alert("Usuario desbloqueado.");
await refreshBlockButton();

}else{

if(!confirm("¿Bloquear a este usuario en TIEN GAMES Social?"))return;

const r=await db.from("social_bloqueos").insert({
bloqueador:me.id,
bloqueado:target
});

if(r.error){
alert("No se pudo bloquear: "+r.error.message);
return;
}

alert("Usuario bloqueado. La cuenta principal no será afectada.");

if(channel){
await db.removeChannel(channel);
channel=null;
}

active=null;
$("chat").classList.add("hidden");
$("empty").classList.remove("hidden");

await loadContacts();
}
};

'''

s = s.replace(marker, handlers + marker, 1)

old = '''await loadMessages();

if(channel)await db.removeChannel(channel);'''

new = '''await loadMessages();
await refreshBlockButton();

if(channel)await db.removeChannel(channel);'''

assert old in s, "No encontré la apertura del chat."

s = s.replace(old, new, 1)

p.write_text(s)

# =====================================
# TIEN GAMES SOCIAL - ADMINISTRACION
# =====================================

p = Path("admin-social.html")
s = p.read_text()

old = '''<button id="applySanction">Aplicar sanción Social</button>
<p id="sanctionMsg" class="muted small"></p>'''

new = '''<div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
<button type="button" id="quick24">24 horas</button>
<button type="button" id="quick7">7 días</button>
<button type="button" id="quickPermanent">Permanente</button>
</div>

<button id="applySanction">Aplicar sanción Social</button>
<button type="button" id="removeSanction">Retirar sanción</button>

<p id="sanctionMsg" class="muted small"></p>

<hr>
<h3>Estado del reporte</h3>

<select id="reportStatus">
<option value="pendiente">Pendiente</option>
<option value="revisando">En revisión</option>
<option value="resuelto">Resuelto</option>
<option value="descartado">Descartado</option>
</select>

<button type="button" id="saveReportStatus">Guardar estado</button>
<p id="statusMsg" class="muted small"></p>'''

assert old in s, "No encontré el bloque de sanciones."

s = s.replace(old, new, 1)

old = '''$("sanctionBox").classList.remove("hidden");
$("sanctionMsg").textContent="";'''

new = '''$("sanctionBox").classList.remove("hidden");
$("sanctionMsg").textContent="";
$("statusMsg").textContent="";
$("reportStatus").value=r.estado||"pendiente";'''

assert old in s, "No encontré la selección del reporte."

s = s.replace(old, new, 1)

marker = '$("sanctionType").onchange=()=>{'
assert marker in s, "No encontré el selector de sanciones."

admin_handlers = r'''
$("quick24").onclick=()=>{
$("sanctionType").value="temporal";
$("hours").value=24;
$("hours").classList.remove("hidden");
$("applySanction").click();
};

$("quick7").onclick=()=>{
$("sanctionType").value="temporal";
$("hours").value=168;
$("hours").classList.remove("hidden");
$("applySanction").click();
};

$("quickPermanent").onclick=()=>{
$("sanctionType").value="permanente";
$("hours").classList.add("hidden");
$("applySanction").click();
};

$("removeSanction").onclick=async()=>{
if(!selected)return;

if(!confirm("¿Retirar la sanción de este usuario en Social?"))return;

$("sanctionMsg").textContent="Retirando sanción…";

const {error}=await db.rpc("social_admin_quitar_sancion",{
p_usuario:selected.reportado
});

$("sanctionMsg").textContent=error
?"No se pudo retirar: "+error.message
:"Sanción retirada correctamente.";
};

$("saveReportStatus").onclick=async()=>{
if(!selected)return;

const estado=$("reportStatus").value;

if(!confirm("¿Guardar el estado "+estado+" para este reporte?"))return;

$("statusMsg").textContent="Guardando…";

const {error}=await db.from("social_reportes")
.update({
estado,
updated_at:new Date().toISOString()
})
.eq("id",selected.id);

$("statusMsg").textContent=error
?"No se pudo actualizar: "+error.message
:"Estado del reporte actualizado.";

if(!error){
selected.estado=estado;
await loadReports();
}
};

'''

s = s.replace(marker, admin_handlers + marker, 1)

p.write_text(s)

print("Actualización de botones terminada.")
