from pathlib import Path
import shutil

# WEB DE CLIENTES
p = Path("index.html")
s = p.read_text(encoding="utf-8")

if 'href="social.html"' not in s:
    original = '<a href="cuenta.html">Mi cuenta</a></div></nav></header>'
    nuevo = '<a href="cuenta.html">Mi cuenta</a><a href="social.html">💬 TIEN SOCIAL</a></div></nav></header>'
    if original not in s:
        raise SystemExit("No encontré el menú de la web. No se modificó index.html.")
    shutil.copy2(p, "index.html.backup-social-menu")
    p.write_text(s.replace(original, nuevo, 1), encoding="utf-8")
    print("OK: acceso TIEN SOCIAL agregado a la web.")
else:
    print("La web ya tiene el acceso a Social.")

# ADMINISTRACIÓN
p = Path("admin.html")
s = p.read_text(encoding="utf-8")

if 'href="admin-social.html"' not in s:
    original = '</nav>\n\n<section id="ordersTab">'
    nuevo = '''</nav>

<div style="margin:14px 0 20px">
  <a href="admin-social.html" style="display:inline-block;background:linear-gradient(100deg,#168bff,#0754d8);color:white;text-decoration:none;font-weight:900;padding:12px 20px;border-radius:12px">
    💬 TIEN SOCIAL — MODERACIÓN
  </a>
</div>

<section id="ordersTab">'''
    if original not in s:
        raise SystemExit("No encontré el lugar del menú administrativo. No se modificó admin.html.")
    shutil.copy2(p, "admin.html.backup-social-menu")
    p.write_text(s.replace(original, nuevo, 1), encoding="utf-8")
    print("OK: botón de moderación agregado a la administración.")
else:
    print("La administración ya tiene el acceso a Social.")

print("\nActualización terminada.")
