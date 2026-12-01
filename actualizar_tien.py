from pathlib import Path
import re
import shutil

archivos = {
    "free-fire.html": ("free-fire", "FREE FIRE", "DIAMANTES", "#d94cff", "#210d35"),
    "blood-strike.html": ("blood-strike", "BLOOD STRIKE", "OROS", "#ff4545", "#350d17"),
    "pubg-mobile.html": ("pubg-mobile", "PUBG MOBILE", "UNKNOWN CASH", "#ffd51e", "#30220a"),
    "roblox.html": ("roblox", "ROBLOX", "ROBUX Y TARJETAS DIGITALES", "#19cfff", "#092b3b"),
}

catalog_css = """
<style id="tg-catalog-v2">
:root{color-scheme:dark}
body{overflow-x:hidden;background:
radial-gradient(ellipse at 50% 0%,var(--game-glow),transparent 48%),
linear-gradient(145deg,#050711,#090d1b 55%,#050711)}
header{background:#070a14ed;border-bottom:1px solid var(--game-accent)}
.brand{letter-spacing:2px;text-shadow:0 0 18px var(--game-accent)}
.navlinks a{transition:color .2s ease}
.navlinks a:hover,.back:hover,footer a:hover{color:var(--game-accent)}
main{max-width:1050px}
.back{padding:10px 0;transition:color .2s}
.catalog-banner{
 position:relative;overflow:hidden;margin:12px 0 22px;padding:25px;
 border:1px solid var(--game-accent);border-radius:22px;
 background:linear-gradient(115deg,var(--game-dark),#101426 75%);
 box-shadow:0 12px 45px #0007,0 0 24px color-mix(in srgb,var(--game-accent),transparent 82%);
}
.catalog-banner:after{
 content:"";position:absolute;width:180px;height:180px;right:-55px;top:-75px;
 border:1px solid var(--game-accent);border-radius:50%;
 box-shadow:0 0 0 18px color-mix(in srgb,var(--game-accent),transparent 88%),
 0 0 0 38px color-mix(in srgb,var(--game-accent),transparent 93%);
}
.catalog-banner small{display:block;color:var(--game-accent);font-weight:900;letter-spacing:3px}
.catalog-banner strong{display:block;margin-top:7px;font-size:clamp(1.5rem,5vw,2.5rem);font-weight:1000}
.catalog-banner span{display:block;margin-top:6px;color:#b9c5dc;font-size:.9rem}
section.card{
 position:relative;overflow:hidden;margin:0;padding:clamp(20px,4vw,34px);
 border:1px solid color-mix(in srgb,var(--game-accent),transparent 45%);
 border-radius:23px;background:linear-gradient(145deg,#151a2d,#0b1020 75%);
 box-shadow:0 18px 55px #0006;
}
section.card:before{
 content:"";position:absolute;left:0;top:0;width:100%;height:3px;
 background:linear-gradient(90deg,transparent,var(--game-accent),transparent);
}
section.card h1{letter-spacing:-2px;text-shadow:0 0 25px color-mix(in srgb,var(--game-accent),transparent 65%)}
section.card>p:first-of-type{color:var(--game-accent);font-weight:900;letter-spacing:1px}
.pack{
 position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto auto;
 align-items:center;gap:13px;margin:10px 0;padding:15px;
 border:1px solid #ffffff16;border-radius:13px;
 background:linear-gradient(100deg,var(--game-dark),#111729);
 transition:transform .22s,border-color .22s,box-shadow .22s;
 animation:tg-package-in .5s both;
}
.pack:nth-of-type(2){animation-delay:.04s}
.pack:nth-of-type(3){animation-delay:.08s}
.pack:nth-of-type(4){animation-delay:.12s}
.pack:nth-of-type(5){animation-delay:.16s}
.pack:nth-of-type(6){animation-delay:.20s}
.pack:nth-of-type(7){animation-delay:.24s}
.pack:nth-of-type(8){animation-delay:.28s}
.pack:nth-of-type(9){animation-delay:.32s}
.pack:nth-of-type(10){animation-delay:.36s}
.pack:hover{transform:translateY(-3px);border-color:var(--game-accent);box-shadow:0 8px 25px #0005}
.pack span{font-weight:800;color:#f1f5ff}
.pack b{color:var(--game-accent);font-size:1rem;white-space:nowrap}
.pack a{
 display:inline-block;min-width:65px;text-align:center;padding:9px 13px;
 border-radius:9px;background:var(--game-accent);color:#080b14;
 font-weight:1000;text-decoration:none;transition:transform .2s,filter .2s;
}
.pack a:hover{transform:scale(1.05);filter:brightness(1.15)}
section.card>p:last-child{padding:13px;margin-top:18px;border-left:3px solid var(--game-accent);background:#ffffff08}
.dev-card{border-color:color-mix(in srgb,var(--game-accent),transparent 55%)}
.float-wa{border:1px solid #ffffff55}
footer{margin-top:35px}
@keyframes tg-package-in{from{opacity:0;transform:translateY(13px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:560px){
 .catalog-banner{padding:20px}
 .pack{grid-template-columns:minmax(0,1fr) auto;gap:9px;padding:13px}
 .pack a{grid-column:1/-1;width:100%;padding:10px}
 .pack b{font-size:.92rem}
}
@media(prefers-reduced-motion:reduce){.pack{animation:none!important}}
</style>
"""

for filename, data in archivos.items():
    path = Path(filename)
    html = path.read_text(encoding="utf-8")
    shutil.copy2(path, filename + ".respaldo-v2")

    slug, nombre, tipo, color, oscuro = data

    html = re.sub(
        r'<style\s+id=["\']group-ln-style["\'][\s\S]*?</style>',
        '', html, flags=re.I
    )
    html = re.sub(
        r'<div class="group-ln-credit">[\s\S]*?</div>',
        '', html, flags=re.I
    )

    html = re.sub(
        r'<body(?![^>]*\bdata-game=)',
        f'<body data-game="{slug}"',
        html, count=1, flags=re.I
    )

    if 'class="catalog-banner"' not in html:
        banner = (
            f'<section class="catalog-banner">'
            f'<small>TIEN GAMES · CATÁLOGO OFICIAL</small>'
            f'<strong>{nombre}</strong>'
            f'<span>RECARGAS DIGITALES · {tipo}</span>'
            f'</section>'
        )
        html = re.sub(
            r'(<a class="back"[^>]*>[\s\S]*?</a>)',
            r'\1' + banner, html, count=1
        )

    css = catalog_css.replace(
        ":root{color-scheme:dark}",
        f':root{{color-scheme:dark;--game-accent:{color};'
        f'--game-dark:{oscuro};--game-glow:{color}30}}'
    )
    html = html.replace("</head>", css + "\n</head>", 1)
    path.write_text(html, encoding="utf-8")
    print("Actualizado:", filename)

# Actualización visual de la página principal
path = Path("index.html")
html = path.read_text(encoding="utf-8")
shutil.copy2(path, "index.html.respaldo-v2")

home_css = """
<style id="tg-home-v2">
body{background:
radial-gradient(ellipse at 50% -12%,#183b79 0%,transparent 48%),
linear-gradient(145deg,#050711,#090d1d 60%,#050711)}
header{border-bottom-color:#2455a0}
.brand{letter-spacing:2px}
.hero{min-height:390px;padding:24px 0}
.hero>div{animation:tg-home-in .8s both}
.hero .kicker{letter-spacing:4px}
.hero h1{text-shadow:0 8px 30px #0008}
.poster{transition:transform .45s,box-shadow .45s}
.poster:hover{transform:scale(1.015);box-shadow:0 0 45px #167cff80}
.games{gap:20px}
.game{position:relative;overflow:hidden;min-height:190px;padding:25px}
.game:after{content:"";position:absolute;right:-35px;bottom:-65px;width:150px;height:150px;border:1px solid var(--accent);border-radius:50%;opacity:.25;box-shadow:0 0 0 20px color-mix(in srgb,var(--accent),transparent 90%)}
.game h3{font-size:1.35rem;letter-spacing:1px}
.game .button{position:relative;z-index:1}
.dev-card{min-height:160px}
.card#contacto{background:linear-gradient(130deg,#14264b,#10152d);border-color:#2873d5}
.float-wa{border:1px solid #ffffff55}
.group-ln-mark{
 width:76px;height:76px;border-radius:20px;border:1px solid #19d9ff;
 background:linear-gradient(145deg,#142c55,#080d1d);
 box-shadow:0 0 22px #00cfff55,inset 0 0 22px #00cfff20;
 animation:tg-logo-pulse 1.8s ease-in-out infinite;
}
.group-ln-name{font-size:clamp(1.15rem,5vw,1.8rem);letter-spacing:2px}
.group-ln-loading{width:145px;height:3px}
@keyframes tg-logo-pulse{0%,100%{transform:scale(1);box-shadow:0 0 18px #00cfff55}50%{transform:scale(1.06);box-shadow:0 0 36px #00cfffaa}}
@keyframes tg-home-in{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:700px){.hero{padding:10px 0 25px}.game{min-height:0}}
</style>
"""

if 'id="tg-home-v2"' not in html:
    html = html.replace("</head>", home_css + "\n</head>", 1)

path.write_text(html, encoding="utf-8")
print("Actualizado: index.html")
print("Precios y enlaces originales conservados.")
