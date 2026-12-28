#!/usr/bin/env python3
"""Gera as páginas de SEO do catálogo Huit Parfums a partir do index.html.

Rodar na raiz do repositório:  python3 tools/gerar_paginas.py
Precisa do Node.js (para ler os dados dos perfumes que estão no JavaScript do index).

O que faz (pode rodar de novo sempre que mudar perfumes no index.html):
  1. Se o index.html ainda tiver fotos embutidas (base64), salva cada uma em /img
     e troca pelo caminho do arquivo.
  2. Garante que estoque, preços e promoções fiquem no dados.js.
  3. Gera /perfumes/<slug>/index.html, as páginas de categoria, sitemap.xml e robots.txt.
"""
import base64, datetime, html, json, os, re, subprocess, unicodedata

SITE = "https://catalogohuitparfums.shop"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = os.path.join(ROOT, "index.html")
TODAY = datetime.date.today().isoformat()


def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = t.replace("'", "").replace("&", " e ")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def esc(t):
    return html.escape(str(t), quote=True)


def nome_bonito(n):
    return re.sub(r" Fem$", " Feminino", re.sub(r" Masc$", " Masculino", n))


def page_slug(name, brand):
    a, b = slug(name), slug(brand)
    return "inspirado-em-" + (a if b in a else a + "-" + b)


import subprocess, sys
# fotos leves (WebP) antes de ler o index: novas fotos .jpg ganham versão .webp
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "otimizar_imagens.py")], check=True)

s = open(IDX, encoding="utf-8").read()

# ---------- 1. fotos embutidas -> /img ----------
os.makedirs(os.path.join(ROOT, "img"), exist_ok=True)


def salvar(b64, nome):
    path = "/img/" + nome + ".jpg"
    with open(os.path.join(ROOT, path.lstrip("/")), "wb") as f:
        f.write(base64.b64decode(b64))
    return path


DU = r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)"
if re.search(DU, s):
    # hero
    s = re.sub(r"url\('" + DU + r"'\)", lambda m: "url('" + salvar(m.group(1), "hero-huit") + "')", s, count=1)

    # fotos dos cards fixos (a foto vem antes do data-product do mesmo card)
    def card_img(m):
        resto = s_ref[m.end():m.end() + 900]
        key = html.unescape(re.search(r'data-product="([^"]*)"', resto).group(1))
        return 'src="' + salvar(m.group(1), slug(key)) + '"'

    s_ref = s
    s = re.sub(r'src="' + DU + '"', card_img, s)

    # mapa IMGS
    def imgs_item(m):
        key = json.loads('"' + m.group(1) + '"')
        return '"' + m.group(1) + '": "' + salvar(m.group(2), slug(key)) + '"'

    s = re.sub(r'"((?:[^"\\]|\\.)+)": "' + DU + '"', imgs_item, s)

# ---------- dados dos perfumes (via Node) ----------
d_txt = re.search(r"const D=(\{.*?\n\});\nM\.forEach", s, re.S).group(1)
m_txt = re.search(r"const M=(\[.*?\n\]);\nconst PH=", s, re.S).group(1)
imgs_txt = re.search(r"const IMGS=(\{.*?\});", s, re.S).group(1)
ph_svg = re.search(r"const PH='data:image/svg\+xml;charset=UTF-8,'\+encodeURIComponent\('(.*?)'\);", s).group(1)
js = "const D=%s;const M=%s;const IMGS=%s;console.log(JSON.stringify({D,M,IMGS}))" % (d_txt, m_txt, imgs_txt)
data = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)

ART = re.compile(
    r'<article class="product own" data-g="(\w)" data-tags="([^"]*)" data-search="([^"]*)"'
    r'(?: data-brand="([^"]*)")?(?: data-slug="([^"]*)")?>\s*'
    r'<div class="photo"><img loading="lazy" src="([^"]+)" alt="([^"]*)"></div>'
    r'<div class="info"><div class="brand">([^<]*)</div><div class="name">([^<]*)</div>'
    r'(?:<div class="orig">[^<]*</div>)?<div class="type">([^<]*)</div>'
    r'<a class="ask" href="[^"]*" data-product="([^"]*)">')

prods = []
for m in ART.finditer(s):
    g, tags, _, dbrand, _, src, _, brand, name, typ, key = m.groups()
    key, name = html.unescape(key), html.unescape(name)
    brand = html.unescape(dbrand if dbrand else brand)
    d = data["D"].get(key, {})
    prods.append(dict(key=key, name=name, brand=brand, type=html.unescape(typ), g=g, tags=tags,
                      img=src, **{k: d.get(k) for k in "d t c b doce int clima oc".split()}))
for m in data["M"]:
    prods.append(dict(key=m["n"], name=m["n"], brand=m["br"], type=m["ty"], g=m.get("g", "m"), tags=m["tg"],
                      img=data["IMGS"].get(m["n"]), **{k: m.get(k) for k in "d t c b doce int clima oc".split()}))
for p in prods:
    p["slug"] = page_slug(p["name"], p["brand"])
    p["url"] = "/perfumes/" + p["slug"] + "/"
    p["nome"] = nome_bonito(p["name"])
assert len({p["slug"] for p in prods}) == len(prods), "slugs repetidos"

with open(os.path.join(ROOT, "img", "huit-sem-foto.svg"), "w", encoding="utf-8") as f:
    f.write(ph_svg)

# ---------- 2. dados.js (estoque, preços, promoções) ----------
DADOS = os.path.join(ROOT, "dados.js")
BLOCO = re.compile(
    r"// ESTOQUE: altere os números aqui.*?\nconst STOCK=(\{.*?\n\});\n.*?"
    r"const PRODUCING=(new Set\(\[.*?\]\));\n.*?const PRICE=(\d+), ORIGINAL=(\d+);\nconst PROMO=(\{.*?\});", re.S)
mb = BLOCO.search(s)
if mb:
    stock, producing, price, original, promo = mb.groups()
    head = ("// DADOS DA LOJA HUIT PARFUMS\n"
            "// Edite aqui o estoque, os preços e as promoções. Vale para o catálogo e para as páginas de cada perfume.\n\n"
            "// ESTOQUE: altere os números. Com 0, o perfume aparece esmaecido com a tarja \"Sem estoque\".\n"
            "var STOCK=" + stock + ";\n\n"
            "// Em falta, mas já em produção (tarja diferente)\n"
            "var PRODUCING=" + producing + ";\n\n"
            "// PREÇOS: valor padrão, valor riscado e promoções\n"
            "var PRICE=" + price + ", ORIGINAL=" + original + ";\n"
            "var PROMO=" + promo + ";\n")
    s = s.replace(mb.group(0), "// Estoque, preços e promoções ficam no arquivo dados.js\n"
                  "const isOut=k=>STOCK[k]===0;\n"
                  "const bandHTML=k=>PRODUCING.has(k)?'Em produção<small>Disponível em breve</small>':'Sem estoque<small>Em breve de volta</small>';", 1)
else:
    head = open(DADOS, encoding="utf-8").read().split("\n// ---- gerado automaticamente")[0]
slugs = {p["key"]: p["slug"] for p in prods}
with open(DADOS, "w", encoding="utf-8") as f:
    f.write(head.rstrip("\n") + "\n\n// ---- gerado automaticamente por tools/gerar_paginas.py (não editar abaixo) ----\n"
            "var SLUGS=" + json.dumps(slugs, ensure_ascii=False) + ";\n")

# ---------- 3. ajustes no index.html ----------
if '<script src="/dados.js"></script>' not in s:
    s = s.replace("</footer>\n<script>", "</footer>\n<script src=\"/dados.js\"></script>\n<script>", 1)


def fix_card(m):
    g, tags, search, dbrand, dslug, src, alt, brand, name, typ, key = m.groups()
    real = dbrand or brand
    sl = slugs[html.unescape(key)]
    nm = html.unescape(name)
    return ('<article class="product own" data-g="%s" data-tags="%s" data-search="%s" data-brand="%s" data-slug="%s">\n'
            '      <div class="photo"><img loading="lazy" src="%s" alt="Huit Parfums inspirado em %s (%s)"></div>'
            '<div class="info"><div class="brand">Inspirado em</div><div class="name">%s</div><div class="orig">%s</div>'
            '<div class="type">%s</div><a class="ask" href="/perfumes/%s/" data-product="%s">'
            ) % (g, tags, search, real, sl, src, esc(nm), real, name, real, typ, sl, key)


s = ART.sub(fix_card, s)

# link "ver página" no modal
if 'id="mPage"' not in s:
    s = s.replace('<a class="mwa" id="mWa" href="#">Pedir pelo WhatsApp</a>',
                  '<a class="mwa" id="mWa" href="#">Pedir pelo WhatsApp</a>\n'
                  '        <a class="mpage" id="mPage" href="/">Ver página do perfume</a>', 1)
    s = s.replace("  lastFocus=document.activeElement;\n  modal.classList.add('open');",
                  "  if(window.SLUGS&&SLUGS[key])$('mPage').href='/perfumes/'+SLUGS[key]+'/';\n"
                  "  lastFocus=document.activeElement;\n  modal.classList.add('open');", 1)
    s = s.replace(".mclose{background:transparent;color:var(--ink)}",
                  ".mclose{background:transparent;color:var(--ink)}.mpage{flex-basis:100%!important;background:transparent;color:var(--ink)}.mpage:hover{background:var(--cream)}", 1)
# links dos cards criados por JS também apontam para a página
s = s.replace("a.querySelector('.ask').dataset.product=m.n;",
              "a.querySelector('.ask').dataset.product=m.n;if(window.SLUGS&&SLUGS[m.n])a.querySelector('.ask').href='/perfumes/'+SLUGS[m.n]+'/';", 1)

# canonical + Open Graph + dados estruturados
if 'rel="canonical"' not in s:
    s = s.replace("<title>Huit Parfums | Seu perfume, sua primeira impressão</title>",
                  "<title>Huit Parfums | Seu perfume, sua primeira impressão</title>\n"
                  '<link rel="canonical" href="%s/">\n'
                  '<meta property="og:type" content="website">\n<meta property="og:site_name" content="Huit Parfums">\n'
                  '<meta property="og:title" content="Huit Parfums | Perfumes inspirados Eau de Parfum 50ml">\n'
                  '<meta property="og:description" content="Fragrâncias próprias inspiradas em grandes clássicos da perfumaria. Eau de Parfum 50ml.">\n'
                  '<meta property="og:url" content="%s/">\n<meta property="og:image" content="%s/img/hero-huit.jpg">\n'
                  '<script type="application/ld+json">%s</script>' % (SITE, SITE, SITE, json.dumps({
                      "@context": "https://schema.org", "@type": "Organization", "name": "Huit Parfums", "url": SITE + "/",
                      "sameAs": ["https://www.instagram.com/perfumeshuitparfums/"],
                      "contactPoint": {"@type": "ContactPoint", "telephone": "+55-51-9112-8040", "contactType": "sales"}},
                      ensure_ascii=False)), 1)


# lista de todos os perfumes (links que o Google segue)
def lista_links():
    out = []
    for g, tit, cat in (("f", "Perfumes inspirados femininos", "/perfumes-inspirados-femininos/"),
                        ("m", "Perfumes inspirados masculinos", "/perfumes-inspirados-masculinos/")):
        items = "".join('<li><a href="%s">Inspirado em %s</a></li>' % (p["url"], esc(p["nome"]))
                        for p in sorted(prods, key=lambda x: x["nome"].lower()) if p["g"] == g)
        out.append('<div><h3><a href="%s">%s</a></h3><ul>%s</ul></div>' % (cat, tit, items))
    return ('<section class="todos" id="todos-perfumes"><h2>Todos os perfumes</h2><div class="todos-cols">%s</div></section>'
            % "".join(out))


s = re.sub(r'<section class="todos" id="todos-perfumes">.*?</section>\n?', "", s, flags=re.S)
s = s.replace('<div class="legal">', lista_links() + "\n<div class=\"legal\">", 1)
if ".todos{" not in s:
    s = s.replace("</style>\n</head>",
                  ".todos{padding:56px 7% 48px;background:var(--paper);border-top:1px solid #eee7df}"
                  ".todos h2{font:600 34px 'Cormorant Garamond',serif;margin:0 0 20px;text-align:center}"
                  ".todos-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 40px;max-width:980px;margin:0 auto}"
                  ".todos h3{font:700 11px Montserrat;letter-spacing:2px;text-transform:uppercase;margin:0 0 10px}"
                  ".todos h3 a{color:#9a7444;text-decoration:none}"
                  ".todos ul{list-style:none;margin:0;padding:0;columns:2;column-gap:24px}"
                  ".todos li{font-size:12.5px;line-height:2;break-inside:avoid}.todos li a{color:#3a302a;text-decoration:none}"
                  ".todos li a:hover{color:#9a7444;text-decoration:underline}"
                  "@media(max-width:700px){.todos-cols{grid-template-columns:1fr}}\n</style>\n</head>", 1)

open(IDX, "w", encoding="utf-8").write(s)

# ---------- 4. páginas ----------
CSS_LINK = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">'
            '<link rel="stylesheet" href="/paginas.css">')
GA = ('<script async src="https://www.googletagmanager.com/gtag/js?id=G-9NMB0LWTQM"></script>'
      "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-9NMB0LWTQM');</script>")
HEADER = ('<div class="topo"><div class="promo-bar frete"><svg class="fg-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h11v3h3.6L21 11.6V17h-2a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H3zm11 5v4.2c.4-.2.9-.2 1.5-.2 1 0 1.8.4 2.3 1H19v-2.6L16.8 10zM6.5 16a1 1 0 1 0 0 2 1 1 0 0 0 0-2m10 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"/></svg><span><b>Frete grátis</b><span class="fg-br"> para todo o Brasil</span> a partir de <b>3 frascos</b> <span class="fg-cup">cupom <b>FRETE</b></span></span></div>'
          '<header><a class="logo" href="/" aria-label="Huit Parfums, página inicial"><img src=\"/img/logo-huit.png\" alt=\"Huit Parfums\" width=\"400\" height=\"232\"></a>'
          '<nav><a href="/perfumes-inspirados-femininos/">Femininos</a><a href="/perfumes-inspirados-masculinos/">Masculinos</a><a class=\"navloja\" href=\"https://www.lojahuitparfums.shop/\" target=\"_blank\" rel=\"noopener\">Loja<span class=\"nlx\"> online</span></a></nav></header></div>')
LEGAL = ('<div class="legal">Os perfumes Huit Parfums são fragrâncias próprias, inspiradas nos perfumes citados. Os nomes e marcas mencionados '
         'pertencem aos seus respectivos titulares e são usados apenas como referência olfativa. A Huit Parfums não tem vínculo com essas marcas.</div>'
         '<footer><a class="footlogo" href="/" aria-label="Huit Parfums, página inicial"><img src=\"/img/logo-huit.png\" alt=\"Huit Parfums\" loading=\"lazy\" width=\"400\" height=\"232\"></a><div class="footnote">SEU PERFUME, SUA PRIMEIRA IMPRESSÃO.</div>'
         '<div class="footnote">© 2026 Huit Parfums</div></footer>')
GEN = {"f": ("Feminino", "Femininos", "/perfumes-inspirados-femininos/"),
       "m": ("Masculino", "Masculinos", "/perfumes-inspirados-masculinos/")}
DOCE = ["", "Pouco doce", "Levemente doce", "Doce na medida", "Bem doce", "Muito doce"]


def img_of(p):
    return p["img"] or "/img/huit-sem-foto.svg"


def og_img_of(img):
    """Prévias de link (WhatsApp, Facebook) usam a foto .jpg, que todo app lê."""
    jpg = re.sub(r"\.webp$", ".jpg", img)
    return jpg if os.path.exists(os.path.join(ROOT, jpg.lstrip("/"))) else img


def card(p):
    return ('<a class="card" href="%s"><div class="ph"><img loading="lazy" src="%s" alt="Huit Parfums inspirado em %s (%s)"></div>'
            '<div class="ci"><span class="ins">Inspirado em</span><strong>%s</strong><span class="br">%s</span><span class="ty">%s</span></div></a>'
            ) % (p["url"], img_of(p), esc(p["nome"]), esc(p["brand"]), esc(p["nome"]), esc(p["brand"]), esc(p["type"]))


def crumbs(items):
    vis = " › ".join('<a href="%s">%s</a>' % (u, esc(n)) if u else "<span>%s</span>" % esc(n) for n, u in items)
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, **({"item": SITE + u} if u else {})} for i, (n, u) in enumerate(items)]}
    return '<nav class="crumbs" aria-label="Você está em">%s</nav>' % vis, json.dumps(ld, ensure_ascii=False)


def doc(title, desc, canon, og_img, body, extra_head=""):
    return ('<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8">\n'
            '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="/img/icon-192.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><meta name="theme-color" content="#14100e">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            '<title>%s</title>\n<meta name="description" content="%s">\n<link rel="canonical" href="%s">\n'
            '<meta property="og:type" content="website"><meta property="og:site_name" content="Huit Parfums">'
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s">'
            '<meta property="og:url" content="%s"><meta property="og:image" content="%s">\n%s\n%s\n%s\n</head>\n<body>\n%s\n</body>\n</html>\n'
            ) % (esc(title), esc(desc), canon, esc(title), esc(desc), canon, SITE + og_img_of(og_img), GA, CSS_LINK, extra_head, body)


for p in prods:
    gen, gens, gurl = GEN[p["g"]]
    mesma = slug(p["brand"]) in slug(p["name"])
    title = "Perfume Inspirado em %s%s | Eau de Parfum 50ml | Huit Parfums" % (p["nome"], "" if mesma else " (%s)" % p["brand"])
    desc = ("Huit Parfums inspirado em %s%s. %s Eau de Parfum 50ml. Peça pelo WhatsApp."
            % (p["nome"], "" if mesma else ", de " + p["brand"], (p["d"] or "").strip()))
    cr_html, cr_ld = crumbs([("Início", "/"), ("Perfumes inspirados " + gens.lower(), gurl), ("Inspirado em " + p["nome"], None)])
    doce = p["doce"] or 0
    facts = [("Família", p["type"]), ("Doçura", "●" * doce + "○" * (5 - doce) + " " + DOCE[doce] if doce else "—"),
             ("Intensidade", p["int"] or "—"), ("Clima", p["clima"] or "—"), ("Ocasião", p["oc"] or "—"),
             ("Volume", "Eau de Parfum · 50ml")]
    tags = set(p["tags"].split())
    rel = sorted([q for q in prods if q is not p and q["g"] == p["g"]],
                 key=lambda q: (-len(tags & set(q["tags"].split())), q["nome"].lower()))[:4]
    body = (HEADER +
            '<main class="perf">' + cr_html +
            '<article class="pgrid">'
            '<div class="pimg" id="pImgBox"><img src="%s" alt="Huit Parfums inspirado em %s (%s)" width="600" height="700">'
            '<div class="band" id="pBand" hidden></div></div>'
            '<div class="pinfo">'
            '<p class="kick">Huit Parfums · Inspirado em</p>'
            '<h1>Perfume Inspirado em %s</h1>'
            '<p class="orig">Inspirado em %s, de %s · %s · Eau de Parfum 50ml</p>'
            '<div class="pprice" id="pPrice"></div>'
            '<p class="desc">%s</p>'
            '<h2 class="mh">Pirâmide olfativa</h2>'
            '<ul class="pyr"><li><b>Saída</b><span>%s</span></li><li><b>Coração</b><span>%s</span></li><li><b>Fundo</b><span>%s</span></li></ul>'
            '<div class="facts">%s</div>'
            '<a class="wa" id="pWa" href="https://wa.me/555191128040?text=%s" target="_blank" rel="noopener">Comprar pelo WhatsApp</a>'
            '<a class="loja" id="pLoja" href="#" target="_blank" rel="noopener" hidden>Comprar na loja online</a>'
            '<p class="note">As notas acima são as do perfume original, usadas como referência para a fragrância Huit Parfums.</p>'
            '</div></article>'
            '<section class="rel"><h2>Você também pode gostar</h2><div class="cards">%s</div>'
            '<p class="more"><a href="%s">Ver todos os perfumes inspirados %s</a></p></section>'
            '</main>' + LEGAL +
            '<script>window.HUIT={key:%s,nome:%s,marca:%s,genero:%s,desc:%s,img:%s,url:%s};</script>'
            '<script src="/dados.js"></script><script src="/kit.js"></script><script src="/perfume.js"></script><script src="/estacao.js" defer></script>'
            ) % (img_of(p), esc(p["nome"]), esc(p["brand"]), esc(p["nome"]), esc(p["nome"]), esc(p["brand"]), gen,
                 esc(p["d"] or ""), esc(p["t"] or "—"), esc(p["c"] or "—"), esc(p["b"] or "—"),
                 "".join('<div class="fact"><span>%s</span><strong>%s</strong></div>' % (a, esc(b)) for a, b in facts),
                 __import__("urllib.parse").parse.quote("Olá! Quero o perfume Huit Parfums inspirado em %s (R$ 85,00 no Pix). Pode me ajudar com o pedido?" % p["key"]),
                 "".join(card(q) for q in rel), gurl, gens.lower(),
                 *[json.dumps(v, ensure_ascii=False).replace("<", "\\u003c") for v in
                   (p["key"], p["nome"], p["brand"], gen, p["d"] or "", SITE + img_of(p), SITE + p["url"])])
    out = os.path.join(ROOT, "perfumes", p["slug"])
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(doc(title, desc, SITE + p["url"], img_of(p), body,
                    '<script type="application/ld+json">%s</script>' % cr_ld))

# categorias
CAT_TXT = {
    "f": ("Perfumes Inspirados Femininos", "Perfumes inspirados femininos Eau de Parfum 50ml",
          "Fragrâncias femininas Huit Parfums inspiradas em grandes clássicos da perfumaria: florais delicados, frescos para o dia a dia "
          "e doces marcantes para a noite. Todos são Eau de Parfum 50ml, com a pirâmide olfativa de referência em cada página para você "
          "escolher com segurança. Peça pelo WhatsApp."),
    "m": ("Perfumes Inspirados Masculinos", "Perfumes inspirados masculinos Eau de Parfum 50ml",
          "Fragrâncias masculinas Huit Parfums inspiradas em grandes clássicos da perfumaria: do fresco e aquático para o dia a dia "
          "ao amadeirado e doce marcante para a noite. Todos são Eau de Parfum 50ml, com a pirâmide olfativa de referência em cada página. "
          "Peça pelo WhatsApp."),
}
for g in ("f", "m"):
    h1, sub, txt = CAT_TXT[g]
    url = GEN[g][2]
    lst = sorted([p for p in prods if p["g"] == g], key=lambda x: x["nome"].lower())
    cr_html, cr_ld = crumbs([("Início", "/"), (h1, None)])
    body = (HEADER + '<main class="cat">' + cr_html + '<h1>%s</h1><p class="lead">%s</p><div class="cards">%s</div>'
            '<p class="more"><a href="%s">%s</a></p></main>' % (
                esc(h1), esc(txt), "".join(card(p) for p in lst),
                GEN["m" if g == "f" else "f"][2], "Ver perfumes inspirados " + GEN["m" if g == "f" else "f"][1].lower())
            + LEGAL)
    out = os.path.join(ROOT, url.strip("/"))
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(doc("%s | Eau de Parfum 50ml | Huit Parfums" % h1, txt[:155].rsplit(" ", 1)[0] + "…",
                    SITE + url, "/img/hero-huit.jpg", body, '<script type="application/ld+json">%s</script>' % cr_ld))

# sitemap + robots
urls = ["/", "/perfumes-inspirados-femininos/", "/perfumes-inspirados-masculinos/"] + [p["url"] for p in prods]
with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            "".join("  <url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n" % (SITE, u, TODAY) for u in urls) + "</urlset>\n")
with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
    f.write("User-agent: *\nAllow: /\nDisallow: /index%20(1).html\nDisallow: /tools/\n\nSitemap: " + SITE + "/sitemap.xml\n")

print("perfumes:", len(prods), "| femininos:", sum(p["g"] == "f" for p in prods), "| masculinos:", sum(p["g"] == "m" for p in prods))
