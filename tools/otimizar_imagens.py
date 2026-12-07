"""Deixa as fotos do catálogo leves.

Para cada foto em img/*.jpg, cria uma versão .webp (no máximo 720px, qualidade 80)
ao lado dela, e troca os endereços relativos /img/<nome>.jpg por /img/<nome>.webp
no site. As fotos .jpg continuam no lugar: são as usadas nas prévias de link
(og:image), que alguns aplicativos ainda não leem em WebP.

Uso: python3 tools/otimizar_imagens.py   (o gerar_paginas.py já chama sozinho)
"""
import glob
import os
import re

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LADO_MAX = 720
QUALIDADE = 80
# Só endereços relativos: os absolutos (https://.../img/x.jpg) são das prévias de link.
REL_JPG = re.compile(r'(?<![\w.])/img/([\w.-]+)\.jpg')


def gerar_webp():
    """Cria ou atualiza o .webp de cada .jpg. Devolve os nomes que têm .webp."""
    nomes = set()
    for jpg in glob.glob(os.path.join(ROOT, "img", "*.jpg")):
        webp = jpg[:-4] + ".webp"
        if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(jpg):
            im = Image.open(jpg).convert("RGB")
            im.thumbnail((LADO_MAX, LADO_MAX))
            im.save(webp, "WEBP", quality=QUALIDADE, method=6)
        nomes.add(os.path.basename(jpg)[:-4])
    return nomes


def trocar_enderecos(caminho, nomes):
    with open(caminho, encoding="utf-8") as f:
        txt = f.read()
    novo = REL_JPG.sub(lambda m: "/img/%s.webp" % m.group(1) if m.group(1) in nomes else m.group(0), txt)
    if novo != txt:
        with open(caminho, "w", encoding="utf-8") as f:
            f.write(novo)
        return True
    return False


def main():
    nomes = gerar_webp()
    arquivos = [os.path.join(ROOT, a) for a in ("index.html", "kit.js", "perfume.js", "paginas.css")]
    arquivos += [a for a in glob.glob(os.path.join(ROOT, "**", "index.html"), recursive=True) if a not in arquivos]
    mudou = [a for a in arquivos if os.path.exists(a) and trocar_enderecos(a, nomes)]
    print("Fotos WebP: %d · arquivos atualizados: %d" % (len(nomes), len(mudou)))


if __name__ == "__main__":
    main()
