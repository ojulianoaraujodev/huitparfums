#!/usr/bin/env python3
"""Sincroniza o catálogo com o sistema de gestão da Huit.

Uso: python3 tools/sincronizar_gestao.py perfumes.json

perfumes.json é a lista de documentos da coleção "perfumes" do sistema de
gestão (cada item com os campos do perfume: chave, nome, marca, genero,
estoque, preco, emProducao, catalogo, ativo, tipo, nt, nc, nb, desc).

O script:
  - atualiza STOCK, PRODUCING e preços em dados.js;
  - adiciona ao catálogo perfumes novos (marcados como visíveis);
  - roda tools/gerar_paginas.py quando algo mudou.
Imprime um resumo do que mudou. Sai com código 0 mesmo sem mudanças.
"""
import json, re, subprocess, sys
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "dados.js"
INDEX = RAIZ / "index.html"


def carregar(caminho):
    bruto = json.loads(Path(caminho).read_text(encoding="utf-8"))
    if isinstance(bruto, dict):
        bruto = bruto.get("documents") or bruto.get("docs") or bruto.get("perfumes") or []
    out = []
    for d in bruto:
        if isinstance(d, dict) and "data" in d and isinstance(d["data"], dict):
            d = dict(d["data"], id=d.get("id", d["data"].get("id")))
        out.append(d)
    return out


def js(s):
    return json.dumps(s, ensure_ascii=False)


def tags_de(tipo):
    t = (tipo or "").lower()
    tg = []
    if "doce" in t or "gourmand" in t: tg.append("doce")
    if "floral" in t or "rosa" in t: tg.append("floral")
    if any(x in t for x in ("fresco", "cítrico", "citrico", "aquático", "aquatico", "verde")): tg.append("fresco")
    if any(x in t for x in ("amadeirado", "especiado", "âmbar", "ambar", "couro", "oriental")): tg.append("amadeirado")
    return " ".join(tg) or "marcante"


def main():
    perfumes = [p for p in carregar(sys.argv[1]) if p.get("ativo") is not False and p.get("catalogo") is not False]
    dados = DADOS.read_text(encoding="utf-8")
    m = re.search(r"var STOCK=\{(.*?)\};", dados, re.S)
    stock_txt = m.group(1)
    stock = dict((k, int(v)) for k, v in re.findall(r'"((?:[^"\\]|\\.)*)":(-?\d+)', stock_txt))
    mudou, resumo = False, []

    # preço padrão = o mais comum na gestão
    precos = [float(p.get("preco") or 0) for p in perfumes if p.get("preco")]
    preco_padrao = Counter(precos).most_common(1)[0][0] if precos else None

    novos = []
    novo_stock = dict(stock)
    producing = set(re.findall(r'"((?:[^"\\]|\\.)*)"', re.search(r"var PRODUCING=new Set\(\[(.*?)\]\)", dados, re.S).group(1)))
    novo_prod = set(producing)
    promo = {}
    for p in perfumes:
        k = p.get("chave") or p.get("nome")
        if not k:
            continue
        q = max(0, int(float(p.get("estoque") or 0)))
        if k not in stock:
            novos.append(p)
        if novo_stock.get(k) != q:
            if k in stock:
                resumo.append(f"Estoque {k}: {stock[k]} -> {q}")
            novo_stock[k] = q
        if p.get("emProducao") and q <= 0:
            novo_prod.add(k)
        else:
            novo_prod.discard(k)
        pr = float(p.get("preco") or 0)
        if preco_padrao and pr and pr < preco_padrao:
            promo[k] = pr

    if novo_stock != stock:
        corpo = ",".join(f"{js(k)}:{v}" for k, v in novo_stock.items())
        dados = dados.replace("var STOCK={" + stock_txt + "};", "var STOCK={" + corpo + "};", 1)
        mudou = True
    if novo_prod != producing:
        dados = re.sub(r"var PRODUCING=new Set\(\[.*?\]\)", "var PRODUCING=new Set([" + ",".join(js(x) for x in sorted(novo_prod)) + "])", dados, count=1, flags=re.S)
        resumo.append("Em produção: " + (", ".join(sorted(novo_prod)) or "nenhum"))
        mudou = True
    if preco_padrao:
        pv = int(preco_padrao) if preco_padrao == int(preco_padrao) else preco_padrao
        atual = re.search(r"var PRICE=([\d.]+)", dados).group(1)
        if float(atual) != float(preco_padrao):
            dados = re.sub(r"var PRICE=[\d.]+", f"var PRICE={pv}", dados, count=1)
            resumo.append(f"Preço padrão: {atual} -> {pv}")
            mudou = True
        promo_txt = "var PROMO={" + ",".join(f"{js(k)}:{(int(v) if v == int(v) else v)}" for k, v in promo.items()) + "};"
        atual_promo = re.search(r"var PROMO=\{.*?\};", dados, re.S).group(0)
        if atual_promo != promo_txt:
            dados = dados.replace(atual_promo, promo_txt, 1)
            resumo.append("Preços especiais: " + (", ".join(f"{k} R$ {v:g}" for k, v in promo.items()) or "nenhum"))
            mudou = True

    if novos:
        idx = INDEX.read_text(encoding="utf-8")
        ancora = re.search(r"const M=\[\n", idx)
        linhas = []
        for p in novos:
            item = {"n": p.get("chave") or p["nome"], "br": p.get("marca", ""), "ty": p.get("tipo", ""), "tg": tags_de(p.get("tipo")),
                    "d": p.get("desc", ""), "t": p.get("nt", ""), "c": p.get("nc", ""), "b": p.get("nb", ""),
                    "doce": 3 if "doce" in (p.get("tipo") or "").lower() else 1, "int": "Moderada",
                    "clima": "Todas as estações", "oc": "Dia a dia e ocasiões especiais"}
            if (p.get("genero") or "").lower().startswith("f"):
                item["g"] = "f"
            linhas.append("{" + ",".join(f"{k}:{js(v)}" for k, v in item.items()) + "},")
            resumo.append(f"Novo no catálogo: Inspirado em {item['n']} ({item['br']})")
        idx = idx[:ancora.end()] + "\n".join(linhas) + "\n" + idx[ancora.end():]
        INDEX.write_text(idx, encoding="utf-8")
        mudou = True

    if mudou:
        DADOS.write_text(dados, encoding="utf-8")
        subprocess.run([sys.executable, str(RAIZ / "tools" / "gerar_paginas.py")], check=True, cwd=RAIZ)
        print("MUDOU")
        for r in resumo:
            print("-", r)
    else:
        print("SEM MUDANCAS")


if __name__ == "__main__":
    main()
