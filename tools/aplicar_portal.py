#!/usr/bin/env python3
"""Aplica no catálogo as configurações salvas no Portal ADM e exporta o estado atual.

Uso:
  python3 tools/aplicar_portal.py config.json estado.json

config.json: {"ORIGINAL": 129.9, "PRECO_LOJA": 99.9, "AVISO_PRECO": "...",
              "MOSTRAR_LOJA": false, "LOJA": "https://..."}
Qualquer campo ausente fica como está. Estoque, preço Pix, promoções e
"em produção" NÃO são alterados aqui: vêm do sistema de gestão.

estado.json recebe os valores atuais de dados.js (depois de aplicar).
Imprime "MUDOU" (seguido do resumo) ou "SEM MUDANCAS".
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "dados.js"


def num(v):
    v = round(float(v), 2)
    return str(int(v)) if v == int(v) else f"{v:.2f}"


def main(cfg_path, estado_path):
    cfg = json.loads(Path(cfg_path).read_text(encoding="utf-8")) if cfg_path != "-" else {}
    dados = DADOS.read_text(encoding="utf-8")
    original = dados
    resumo = []

    for chave in ("ORIGINAL", "PRECO_LOJA"):
        if chave in cfg and cfg[chave] not in (None, ""):
            v = float(cfg[chave])
            if not (0 < v < 10000):
                raise SystemExit(f"{chave} fora do intervalo: {v}")
            m = re.search(rf"\b{chave}=([\d.]+)", dados)
            if m and float(m.group(1)) != v:
                dados = dados[:m.start(1)] + num(v) + dados[m.end(1):]
                resumo.append(f"{chave}: {m.group(1)} -> {num(v)}")

    if "AVISO_PRECO" in cfg:
        txt = str(cfg["AVISO_PRECO"] or "").replace("\n", " ").strip()[:200]
        m = re.search(r'var AVISO_PRECO=("(?:[^"\\]|\\.)*");', dados)
        if m and json.loads(m.group(1)) != txt:
            dados = dados[:m.start(1)] + json.dumps(txt, ensure_ascii=False) + dados[m.end(1):]
            resumo.append(f"Aviso de preço: {txt or '(oculto)'}")

    if "MOSTRAR_LOJA" in cfg:
        v = "true" if cfg["MOSTRAR_LOJA"] else "false"
        m = re.search(r"var MOSTRAR_LOJA=(true|false);", dados)
        if m and m.group(1) != v:
            dados = dados[:m.start(1)] + v + dados[m.end(1):]
            resumo.append(f"Mostrar preços/links da loja: {v}")

    if cfg.get("LOJA"):
        url = str(cfg["LOJA"]).strip()
        if not re.fullmatch(r"https://[\w.-]+(/[\w./?=&%-]*)?", url):
            raise SystemExit(f"Endereço da loja inválido: {url}")
        m = re.search(r'var LOJA=("(?:[^"\\]|\\.)*");', dados)
        if m and json.loads(m.group(1)) != url:
            dados = dados[:m.start(1)] + json.dumps(url) + dados[m.end(1):]
            resumo.append(f"Loja online: {url}")

    if dados != original:
        DADOS.write_text(dados, encoding="utf-8")
        print("MUDOU")
        for r in resumo:
            print("-", r)
    else:
        print("SEM MUDANCAS")

    # estado atual para o portal
    def pega(rx, conv=lambda x: x):
        m = re.search(rx, dados, re.S)
        return conv(m.group(1)) if m else None

    stock = json.loads(pega(r"var STOCK=(\{.*?\});"))
    producing = re.findall(r'"((?:[^"\\]|\\.)*)"', pega(r"var PRODUCING=new Set\(\[(.*?)\]\)") or "")
    promo_txt = pega(r"var PROMO=(\{.*?\});") or "{}"
    promo = json.loads(re.sub(r"([{,])\s*([A-Za-z_]\w*)\s*:", r'\1"\2":', promo_txt)) if promo_txt.strip() != "{}" else {}
    generos = {}
    idx = (RAIZ / "index.html").read_text(encoding="utf-8")
    for m in re.finditer(r'\{n:"((?:[^"\\]|\\.)*)",br:"((?:[^"\\]|\\.)*)"([^\n]*)', idx):
        generos[m.group(1)] = {"marca": m.group(2), "g": "f" if 'g:"f"' in m.group(3) else "m"}
    slugs = json.loads(pega(r"var SLUGS=(\{.*?\});") or "{}")
    por_slug = {v: k for k, v in slugs.items()}
    for m in re.finditer(r'<article class="product[^"]*" data-g="(\w)"[^>]*data-brand="([^"]*)" data-slug="([^"]+)"', idx):
        nome = por_slug.get(m.group(3))
        if nome:
            generos.setdefault(nome, {"marca": m.group(2).replace("&amp;", "&"), "g": m.group(1)})
    estado = {
        "PRICE": float(pega(r"var PRICE=([\d.]+)")),
        "ORIGINAL": float(pega(r"ORIGINAL=([\d.]+)")),
        "PRECO_LOJA": float(pega(r"PRECO_LOJA=([\d.]+)")),
        "AVISO_PRECO": json.loads(pega(r'var AVISO_PRECO=("(?:[^"\\]|\\.)*");') or '""'),
        "MOSTRAR_LOJA": pega(r"var MOSTRAR_LOJA=(true|false);") == "true",
        "LOJA": json.loads(pega(r'var LOJA=("(?:[^"\\]|\\.)*");') or '""'),
        "PROMO": promo,
        "perfumes": [
            {"n": k, "estoque": int(v), "producao": k in producing,
             "marca": generos.get(k, {}).get("marca", ""), "g": generos.get(k, {}).get("g", "m")}
            for k, v in stock.items()
        ],
    }
    Path(estado_path).write_text(json.dumps(estado, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
