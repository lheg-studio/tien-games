from pathlib import Path
import re

FILES = list(Path(".").glob("*.html"))
FILES = [f for f in FILES if f.parent == Path(".")]

CREDIT = """
<div class="group-ln-credit">
  Developed by <strong>Group LN</strong>
</div>
"""

CSS = """
<style id="group-ln-style">
.group-ln-credit {
  display:block;
  width:fit-content;
  margin:12px auto;
  padding:6px 12px;
  color:#91baff;
  font-size:10px;
  font-weight:500;
  letter-spacing:1.2px;
  text-align:center;
  opacity:.78;
}
.group-ln-credit strong {
  color:#fff;
  font-weight:700;
}
.group-ln-welcome {
  position:fixed;
  inset:0;
  z-index:99999;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  gap:12px;
  background:radial-gradient(circle at center,#102b55,#050914 70%);
  color:white;
  animation:lnFadeOut 1s ease 2s forwards;
  pointer-events:none;
}
.group-ln-welcome h2 {
  margin:0;
  font-size:clamp(26px,7vw,48px);
  letter-spacing:3px;
}
.group-ln-welcome p {
  color:#91baff;
  font-size:11px;
  letter-spacing:2px;
}
@keyframes lnFadeOut {
  to { opacity:0; visibility:hidden; }
}
</style>
"""

WELCOME = """
<div class="group-ln-welcome">
  <h2>TIEN GAMES</h2>
  <p>Developed by Group LN</p>
</div>
"""

PACKAGE_CREDIT = """
<span class="group-ln-credit">Developed by <strong>Group LN</strong></span>
"""

for file in FILES:
    html = file.read_text(encoding="utf-8")

    if "group-ln-style" in html:
        print(f"Ya actualizado: {file.name}")
        continue

    if re.search(r"</head>", html, re.I):
        html = re.sub(r"</head>", CSS + "\n</head>", html, count=1, flags=re.I)
    else:
        html = CSS + html

    if file.name.lower() == "index.html":
        body = re.search(r"<body[^>]*>", html, re.I)
        if body:
            html = html[:body.end()] + WELCOME + html[body.end():]

    # Crédito discreto al final de cada apartado.
    if re.search(r"</body>", html, re.I):
        html = re.sub(
            r"</body>",
            CREDIT + "\n</body>",
            html,
            count=1,
            flags=re.I
        )
    else:
        html += CREDIT

    file.write_text(html, encoding="utf-8")
    print(f"Actualizado: {file.name}")

print("\nActualización básica de Group LN terminada.")
print("Los paquetes necesitan revisión de su estructura para colocar el crédito individualmente.")
