// DADOS DA LOJA HUIT PARFUMS
// Edite aqui o estoque, os preços e as promoções. Vale para o catálogo e para as páginas de cada perfume.

// ESTOQUE: altere os números. Com 0, o perfume aparece esmaecido com a tarja "Sem estoque".
var STOCK={
 // Masculinos
 "212 Heroes":5,"Acqua di Giò":2,"Acqua di Giò Parfum":1,"Armani Code":1,"Black XS":3,"Boss Bottled":2,"Boss in Motion":3,"K":3,
 "Ferrari Black":2,"Invictus Elixir":6,"Invictus Absolu":6,"Le Male Elixir":8,"Man in Black":1,"L'Eau d'Issey Masc":3,"MySelf":3,
 "Prada L'Homme":2,"Pure XS":4,"Sauvage":4,"Scandal Absolu":4,"Eros":1,"Vibrato":3,
 "Vip Black":4,"212 Men":0,"Polo Blue Gold Blend":0,"Born in Roma Uomo":1,"Bleu de Chanel":0,"Stronger With You Absolutely":0,"Pure Malt":0,"One Million":4,
 // Femininos
 "212 VIP":1,"Amo Ferragamo":6,"Atheeri Lattafa":5,"Baccarat 540 Extrait":4,"Chloé":3,"Euphoria CK":1,"J'adore Dior":4,"Light Blue Fem":2,
 "L'Eau d'Issey Fem":3,"Narciso For Her":4,"Libre":1,
 "Acqua di Gioia":1,"Lily O Boticário":4,"Fame Rabanne":0,"212 Heroes Fem":0,"Good Girl":4,"Scandal Le Parfum":0,"212 VIP Rosé I Love NY":4,
 "La Vie Est Belle":0,"Paradoxe":0,"Her Code":8
};

// Em falta, mas já em produção (tarja diferente)
var PRODUCING=new Set(["212 Men"]);

// PREÇOS: valor padrão, valor riscado e promoções
var PRICE=85, ORIGINAL=95;
var PROMO={"Ferrari Black":75,"Armani Code":75,"Pure XS":75,"Black XS":75,"Boss in Motion":75,"Acqua di Giò Parfum":75,"212 Heroes Fem":75};

// ---- gerado automaticamente por tools/gerar_paginas.py (não editar abaixo) ----
var SLUGS={"Atheeri Lattafa": "inspirado-em-atheeri-lattafa", "Light Blue Fem": "inspirado-em-light-blue-fem-dolce-e-gabbana", "212 VIP": "inspirado-em-212-vip-carolina-herrera", "L'Eau d'Issey Fem": "inspirado-em-leau-dissey-fem-issey-miyake", "Lily O Boticário": "inspirado-em-lily-o-boticario", "212 Heroes Fem": "inspirado-em-212-heroes-fem-carolina-herrera", "Baccarat 540 Extrait": "inspirado-em-baccarat-540-extrait-maison-francis-kurkdjian", "Amo Ferragamo": "inspirado-em-amo-ferragamo-salvatore-ferragamo", "Narciso For Her": "inspirado-em-narciso-for-her-narciso-rodriguez", "Euphoria CK": "inspirado-em-euphoria-ck-calvin-klein", "Good Girl": "inspirado-em-good-girl-carolina-herrera", "Acqua di Gioia": "inspirado-em-acqua-di-gioia-giorgio-armani", "Fame Rabanne": "inspirado-em-fame-rabanne", "J'adore Dior": "inspirado-em-jadore-dior", "Boss in Motion": "inspirado-em-boss-in-motion-hugo-boss", "Invictus Elixir": "inspirado-em-invictus-elixir-rabanne", "K": "inspirado-em-k-dolce-e-gabbana", "Scandal Absolu": "inspirado-em-scandal-absolu-jean-paul-gaultier", "Invictus Absolu": "inspirado-em-invictus-absolu-rabanne", "Boss Bottled": "inspirado-em-boss-bottled-hugo-boss", "212 Heroes": "inspirado-em-212-heroes-carolina-herrera", "Vip Black": "inspirado-em-vip-black-carolina-herrera", "Le Male Elixir": "inspirado-em-le-male-elixir-jean-paul-gaultier", "212 Men": "inspirado-em-212-men-carolina-herrera", "Eros": "inspirado-em-eros-versace", "L'Eau d'Issey Masc": "inspirado-em-leau-dissey-masc-issey-miyake", "MySelf": "inspirado-em-myself-yves-saint-laurent", "Man in Black": "inspirado-em-man-in-black-bvlgari", "Prada L'Homme": "inspirado-em-prada-lhomme", "Black XS": "inspirado-em-black-xs-rabanne", "Acqua di Giò": "inspirado-em-acqua-di-gio-giorgio-armani", "Armani Code": "inspirado-em-armani-code-giorgio-armani", "Ferrari Black": "inspirado-em-ferrari-black", "Pure XS": "inspirado-em-pure-xs-rabanne", "Acqua di Giò Parfum": "inspirado-em-acqua-di-gio-parfum-giorgio-armani", "Sauvage": "inspirado-em-sauvage-dior", "Polo Blue Gold Blend": "inspirado-em-polo-blue-gold-blend-ralph-lauren", "Born in Roma Uomo": "inspirado-em-born-in-roma-uomo-valentino", "Vibrato": "inspirado-em-vibrato-sospiro", "Stronger With You Absolutely": "inspirado-em-stronger-with-you-absolutely-emporio-armani", "Bleu de Chanel": "inspirado-em-bleu-de-chanel", "Pure Malt": "inspirado-em-pure-malt-mugler", "One Million": "inspirado-em-one-million-rabanne", "Scandal Le Parfum": "inspirado-em-scandal-le-parfum-jean-paul-gaultier", "212 VIP Rosé I Love NY": "inspirado-em-212-vip-rose-i-love-ny-carolina-herrera", "La Vie Est Belle": "inspirado-em-la-vie-est-belle-lancome", "Paradoxe": "inspirado-em-paradoxe-prada", "Her Code": "inspirado-em-her-code-o-boticario", "Chloé": "inspirado-em-chloe", "Libre": "inspirado-em-libre-yves-saint-laurent"};
