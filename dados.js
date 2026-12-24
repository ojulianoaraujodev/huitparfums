// DADOS DA LOJA HUIT PARFUMS
// Edite aqui o estoque, os preços e as promoções. Vale para o catálogo e para as páginas de cada perfume.

// ESTOQUE: altere os números. Com 0, o perfume aparece esmaecido com a tarja "Sem estoque".
var STOCK={"212 Heroes":4,"Acqua di Giò":2,"Acqua di Giò Parfum":1,"Armani Code":0,"Black XS":3,"Boss Bottled":2,"Boss in Motion":2,"K":1,"Ferrari Black":2,"Invictus Elixir":3,"Invictus Absolu":7,"Le Male Elixir":6,"Man in Black":0,"L'Eau d'Issey Masc":4,"MySelf":1,"Prada L'Homme":2,"Pure XS":4,"Sauvage":2,"Scandal Absolu":0,"Eros":1,"Vibrato":2,"Vip Black":1,"212 Men":3,"Polo Blue Gold Blend":2,"Born in Roma Uomo":4,"Bleu de Chanel":0,"Stronger With You Absolutely":0,"Pure Malt":2,"Light Blue Masc":4,"One Million":0,"Torino 21":0,"212 VIP":1,"Amo Ferragamo":4,"Atheeri Lattafa":2,"Baccarat 540 Extrait":4,"Chloé":1,"Euphoria CK":1,"J'adore Dior":2,"Light Blue Fem":5,"L'Eau d'Issey Fem":7,"Narciso For Her":1,"Libre":2,"Acqua di Gioia":1,"Lily O Boticário":5,"Fame Rabanne":4,"212 Heroes Fem":0,"Good Girl":5,"Scandal Le Parfum":2,"212 VIP Rosé I Love NY":2,"La Vie Est Belle":0,"Paradoxe":0,"Her Code":2,"Olympea":1,"Malbec Gold":3,"The One Masc":4,"The One Fem":4,"La Bomba":4,"Idôle":4,"Le Male":4};

// Em falta, mas já em produção (tarja diferente)
var PRODUCING=new Set([]);

// PREÇOS: PRICE é o valor no Pix pelo WhatsApp, ORIGINAL é o valor riscado e PRECO_LOJA é o valor na loja online.
var PRICE=85, ORIGINAL=129.90, PRECO_LOJA=99.90;
// AVISO_PRECO aparece no detalhe e na página de cada perfume. Deixe "" para esconder.
var AVISO_PRECO="Últimos frascos no preço antigo. Em breve R$ 95,00.";
var PROMO={};

// LOJA ONLINE (LOJA): os botões "Loja online" do catálogo levam para este endereço.
// LOJA_LINKS: endereço de cada perfume dentro da loja (ainda os da loja antiga).
// MOSTRAR_LOJA: true usa LOJA_LINKS no botão de cada perfume e mostra o preço da loja; false leva sempre para a página inicial da loja.
var MOSTRAR_LOJA=false;
var LOJA="https://www.lojahuitparfums.shop/";
var LOJA_LINKS={
 "Eros":"huit-parfums-insp-eros-50ml",
 "Man in Black":"huit-parfums-insp-man-in-black-50ml",
 "Armani Code":"huit-parfums-insp-arman-code-edt-50ml",
 "Acqua di Giò Parfum":"huit-parfums-insp-aqua-di-gio-parfum-50ml",
 "Ferrari Black":"huit-parfums-insp-ferrar-black-50ml",
 "Prada L'Homme":"huit-parfums-insp-prad-lhomme-50ml",
 "Acqua di Giò":"huit-parfums-insp-acqua-di-gio-50ml",
 "Black XS":"huit-parfums-insp-black-xs-50ml",
 "L'Eau d'Issey Masc":"huit-parfums-insp-leau-dissey-masc-50ml",
 "Pure XS":"huit-parfums-insp-pure-xs-50ml",
 "J'adore Dior":"huit-parfums-insp-jadore-50ml",
 "Euphoria CK":"huit-parfums-insp-euphoria-50ml",
 "212 VIP":"huit-parfums-insp-212-vip-fem-50ml",
 "Light Blue Fem":"huit-parfums-insp-light-blue-fem-50ml",
 "212 Heroes":"huit-parfums-insp-212-heroes-men-50ml",
 "Boss Bottled":"huit-parfums-insp-boss-bottled-50ml",
 "Boss in Motion":"huit-parfums-insp-boss-in-motion-50ml",
 "Atheeri Lattafa":"huit-parfums-insp-atheeri-50ml",
 "Vibrato":"huit-parfums-insp-sospiro-vibrato-50ml",
 "Narciso For Her":"huit-parfums-insp-narciso-for-her-50ml",
 "K":"huit-parfums-insp-k-by-dolce-gabb-50ml",
 "Invictus Absolu":"huit-parfums-insp-invictus-victory-absolu-50ml",
 "Le Male Elixir":"huit-parfums-insp-le-male-elixir-50ml",
 "Baccarat 540 Extrait":"huit-parfums-insp-baccarat-rouge-540-extrait-de-parfum-50ml",
 "Invictus Elixir":"huit-parfums-insp-invictus-elixir-50ml",
 "Scandal Absolu":"huit-parfums-insp-scandal-absolu-50ml",
 "Amo Ferragamo":"huit-parfums-insp-amo-ferragamo-50ml",
 "L'Eau d'Issey Fem":"huit-parfums-insp-leau-dissey-fem-50ml",
 "MySelf":"huit-parfums-insp-myslf-edp-50ml"
};

// ---- gerado automaticamente por tools/gerar_paginas.py (não editar abaixo) ----
var SLUGS={"Atheeri Lattafa": "inspirado-em-atheeri-lattafa", "Light Blue Fem": "inspirado-em-light-blue-fem-dolce-e-gabbana", "212 VIP": "inspirado-em-212-vip-carolina-herrera", "L'Eau d'Issey Fem": "inspirado-em-leau-dissey-fem-issey-miyake", "Lily O Boticário": "inspirado-em-lily-o-boticario", "212 Heroes Fem": "inspirado-em-212-heroes-fem-carolina-herrera", "Baccarat 540 Extrait": "inspirado-em-baccarat-540-extrait-maison-francis-kurkdjian", "Amo Ferragamo": "inspirado-em-amo-ferragamo-salvatore-ferragamo", "Narciso For Her": "inspirado-em-narciso-for-her-narciso-rodriguez", "Euphoria CK": "inspirado-em-euphoria-ck-calvin-klein", "Good Girl": "inspirado-em-good-girl-carolina-herrera", "Acqua di Gioia": "inspirado-em-acqua-di-gioia-giorgio-armani", "Fame Rabanne": "inspirado-em-fame-rabanne", "J'adore Dior": "inspirado-em-jadore-dior", "The One Masc": "inspirado-em-the-one-masc-dolce-e-gabbana", "The One Fem": "inspirado-em-the-one-fem-dolce-e-gabbana", "La Bomba": "inspirado-em-la-bomba-carolina-herrera", "Idôle": "inspirado-em-idole-lancome", "Le Male": "inspirado-em-le-male-jean-paul-gaultier", "Malbec Gold": "inspirado-em-malbec-gold-o-boticario", "Boss in Motion": "inspirado-em-boss-in-motion-hugo-boss", "Invictus Elixir": "inspirado-em-invictus-elixir-rabanne", "K": "inspirado-em-k-dolce-e-gabbana", "Scandal Absolu": "inspirado-em-scandal-absolu-jean-paul-gaultier", "Invictus Absolu": "inspirado-em-invictus-absolu-rabanne", "Boss Bottled": "inspirado-em-boss-bottled-hugo-boss", "212 Heroes": "inspirado-em-212-heroes-carolina-herrera", "Vip Black": "inspirado-em-vip-black-carolina-herrera", "Le Male Elixir": "inspirado-em-le-male-elixir-jean-paul-gaultier", "212 Men": "inspirado-em-212-men-carolina-herrera", "Eros": "inspirado-em-eros-versace", "L'Eau d'Issey Masc": "inspirado-em-leau-dissey-masc-issey-miyake", "MySelf": "inspirado-em-myself-yves-saint-laurent", "Man in Black": "inspirado-em-man-in-black-bvlgari", "Prada L'Homme": "inspirado-em-prada-lhomme", "Black XS": "inspirado-em-black-xs-rabanne", "Acqua di Giò": "inspirado-em-acqua-di-gio-giorgio-armani", "Armani Code": "inspirado-em-armani-code-giorgio-armani", "Ferrari Black": "inspirado-em-ferrari-black", "Pure XS": "inspirado-em-pure-xs-rabanne", "Acqua di Giò Parfum": "inspirado-em-acqua-di-gio-parfum-giorgio-armani", "Sauvage": "inspirado-em-sauvage-dior", "Light Blue Masc": "inspirado-em-light-blue-masc-dolce-e-gabbana", "Polo Blue Gold Blend": "inspirado-em-polo-blue-gold-blend-ralph-lauren", "Born in Roma Uomo": "inspirado-em-born-in-roma-uomo-valentino", "Vibrato": "inspirado-em-vibrato-sospiro", "Stronger With You Absolutely": "inspirado-em-stronger-with-you-absolutely-emporio-armani", "Bleu de Chanel": "inspirado-em-bleu-de-chanel", "Pure Malt": "inspirado-em-pure-malt-mugler", "One Million": "inspirado-em-one-million-rabanne", "Scandal Le Parfum": "inspirado-em-scandal-le-parfum-jean-paul-gaultier", "Torino 21": "inspirado-em-torino-21-xerjoff", "Olympea": "inspirado-em-olympea-rabanne", "212 VIP Rosé I Love NY": "inspirado-em-212-vip-rose-i-love-ny-carolina-herrera", "La Vie Est Belle": "inspirado-em-la-vie-est-belle-lancome", "Paradoxe": "inspirado-em-paradoxe-prada", "Her Code": "inspirado-em-her-code-o-boticario", "Chloé": "inspirado-em-chloe", "Libre": "inspirado-em-libre-yves-saint-laurent"};
