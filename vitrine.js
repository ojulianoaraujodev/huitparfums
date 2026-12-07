/* Huit Parfums · Vitrine animada do topo do catálogo
   Mostra 4 perfumes por dia (2 masculinos + 2 femininos com estoque), trocando automaticamente a cada dia.
   Para fixar perfumes, preencha VITRINE_FIXOS no dados.js. */
(function(){
  var root=document.getElementById('vitrine');if(!root||typeof STOCK==='undefined')return;
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function track(n,p){try{if(typeof gtag==='function')gtag('event',n,p);}catch(e){}}
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cores por família (a = fundo escuro, b = luz, c = destaque) e frasco (1 a 6 rótulo preto; 5, 7, 8, 9 rótulo azul)
  var THEMES=[
    [['doce','ambar','oriental','gourmand','especiado','baunilha'],{a:'#140b05',b:'#6b3d12',c:'#f0c27a',m:1,f:9}],
    [['amadeirado','couro','iris','tabaco'],{a:'#1a0707',b:'#7a1c1c',c:'#ffb59a',m:6,f:5}],
    [['aquatico','citrico','fresco','marinho'],{a:'#05122a',b:'#1f4f9a',c:'#a9d0ff',m:4,f:7}],
    [['aromatico','fougere','verde','lavanda'],{a:'#06171a',b:'#1f5d5a',c:'#9fe3d2',m:2,f:8}],
    [['floral','frutado','rosa'],{a:'#3a0f1b',b:'#b44c66',c:'#ffd0da',m:3,f:5}]
  ];
  var FIX={'Vip Black':{a:'#0d0a08',b:'#3b2b16',c:'#d9b77c',bt:1},'Invictus Elixir':{a:'#060d22',b:'#1d3a7e',c:'#a9c4ff',bt:4},
    'Amo Ferragamo':{a:'#3a0f1b',b:'#b44c66',c:'#ffd0da',bt:5},'Atheeri Lattafa':{a:'#2a1704',b:'#b9781a',c:'#ffe2a3',bt:9}};
  // Nota -> desenho
  var ING=[['lav',['lavanda','lavandin']],['anis',['anis']],['van',['baunilha']],['tonka',['tonka','couro']],['card',['cardamomo']],['pep',['pimenta','noz-moscada','cravo']],
    ['cinn',['canela']],['berry',['cassis','framboesa','amora','ameixa','cereja','groselha','frutas vermelhas','morango','romã','roma','lichia']],['apple',['maca','pera','pessego','damasco']],
    ['passi',['maracuja','passiflora','manga','abacaxi','coco','melao','caqui']],['cit',['limao','laranja','bergamota','toranja','tangerina','yuzu','mandarina','lima','calamansi','grapefruit','neroli','petitgrain']],
    ['jas',['jasmim','flor de laranjeira','tuberosa','gardenia','lirio','magnolia','frésia','fresia','osmanthus','flores brancas']],['orq',['orquidea','rosa','peonia','iris','violeta','lotus','flor','gerânio','geranio','heliotropio']],
    ['bean',['cafe','cacau','chocolate','praline','caramelo','avela','amendoa']],['honey',['mel','ambar','ambrox','benjoim','labdano','resina']],['dew',['aquat','marinh','orvalho','agua','ozon','ciclamen']],
    ['smoke',['incenso','olibano','mirra','oud','defumad']],['wood',['cedro','sandalo','vetiver','patchouli','madeira','guaiaco','cashmeran','ebano','cipreste']],
    ['leaf',['folha','menta','hortela','absinto','erva','verde','bambu','cha','mate','galbano','manjericao','sálvia','salvia','tomilho']],['rose',['alecrim']]];
  var SLOTS=[[14,20,92,10],[88,16,80,-12],[80,84,210,-18],[40,8,64,-20],[70,34,58,30],[28,30,52,18],[94,58,70,-20],[60,12,56,24]];
  function ingOf(notes){var out=[];notes.forEach(function(n){var s=' '+norm(n)+' ';for(var i=0;i<ING.length;i++){if(ING[i][1].some(function(k){return s.indexOf(norm(k))>=0;})){if(out.indexOf(ING[i][0])<0)out.push(ING[i][0]);break;}}});
    if(out.indexOf('van')<0&&out.length<3)out.push('honey');return out.slice(0,5);}

  // Perfumes do dia
  var cards=[].slice.call(document.querySelectorAll('.product'));
  function info(card){var k=card.querySelector('.ask').dataset.product,d=(typeof D!=='undefined'&&D[k])||{};
    var fam=norm(card.querySelector('.type').textContent),g=card.dataset.g==='f'?'f':'m',th=null;
    if(FIX[k])th=FIX[k];else{for(var i=0;i<THEMES.length&&!th;i++){if(THEMES[i][0].some(function(w){return fam.split('·')[0].indexOf(w)>=0;}))th=THEMES[i][1];}
      if(!th){for(var j=0;j<THEMES.length&&!th;j++){if(THEMES[j][0].some(function(w){return fam.indexOf(w)>=0;}))th=THEMES[j][1];}}th=th||THEMES[0][1];}
    var notes=[d.t,d.c,d.b].join(',').split(',').map(function(x){return x.trim();}).filter(Boolean);
    var nome=card.querySelector('.name').textContent.trim(),w=nome.toUpperCase();
    if(w.length>12){var ws=w.split(' '),acc='';for(var q=0;q<ws.length;q++){if((acc+' '+ws[q]).trim().length>12&&acc)break;acc=(acc+' '+ws[q]).trim();}w=acc;}
    return {k:k,card:card,nome:nome,word:w,br:card.dataset.brand||'',g:g,d:d,a:th.a,b:th.b,c:th.c,bt:th.bt||(g==='f'?th.f:th.m),ing:ingOf(notes)};}
  var pick=[];
  var fixos=(typeof VITRINE_FIXOS!=='undefined'&&VITRINE_FIXOS.length)?VITRINE_FIXOS:null;
  function cardOf(k){for(var i=0;i<cards.length;i++)if(cards[i].querySelector('.ask').dataset.product===k)return cards[i];return null;}
  if(fixos){fixos.forEach(function(k){var c=cardOf(k);if(c)pick.push(c);});}
  else{
    var ok=function(c){var k=c.querySelector('.ask').dataset.product;return STOCK[k]>0;};
    var byName=function(x,y){return x.querySelector('.ask').dataset.product.localeCompare(y.querySelector('.ask').dataset.product);};
    var ms=cards.filter(function(c){return c.dataset.g!=='f'&&ok(c);}).sort(byName),fs=cards.filter(function(c){return c.dataset.g==='f'&&ok(c);}).sort(byName);
    var day=Math.floor((Date.now()-3*3600e3)/864e5);
    for(var j=0;j<2;j++){if(ms.length>j)pick.push(ms[(day*2+j)%ms.length]);if(fs.length>j)pick.push(fs[(day*2+j)%fs.length]);}
  }
  if(!pick.length){root.hidden=true;return;}
  // Frasco do perfume original (recortado das fotos do catálogo), aparece ao lado do Huit em destaque
  var INSP_OK=["212-heroes", "212-vip", "212-vip-rose-i-love-ny", "acqua-di-gio", "acqua-di-gio-parfum", "amo-ferragamo", "armani-code", "atheeri-lattafa", "baccarat-540-extrait", "black-xs", "boss-bottled", "boss-in-motion", "chloe", "euphoria-ck", "ferrari-black", "her-code", "invictus-absolu", "invictus-elixir", "j-adore-dior", "k", "l-eau-d-issey-fem", "l-eau-d-issey-masc", "le-male-elixir", "light-blue-fem", "lily-o-boticario", "man-in-black", "myself", "narciso-for-her", "one-million", "prada-l-homme", "pure-xs", "sauvage", "scandal-absolu", "vibrato", "vip-black"];
  function slug(k){return norm(k).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
  var P=pick.map(info);

  // Desenhos das notas
  var SVG='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
  '<radialGradient id="vgV" cx=".4" cy=".3"><stop offset="0" stop-color="#7a5a3a"/><stop offset="1" stop-color="#2a1a0e"/></radialGradient>'+
  '<radialGradient id="vgB" cx=".35" cy=".3"><stop offset="0" stop-color="#9b5a9e"/><stop offset=".5" stop-color="#4a1747"/><stop offset="1" stop-color="#22091f"/></radialGradient>'+
  '<radialGradient id="vgH" cx=".35" cy=".35"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".6" stop-color="#e5a127"/><stop offset="1" stop-color="#a6610b"/></radialGradient>'+
  '<radialGradient id="vgC" cx=".4" cy=".35"><stop offset="0" stop-color="#cfe2a0"/><stop offset="1" stop-color="#6f8a3a"/></radialGradient>'+
  '<radialGradient id="vgD" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#cfe6ff" stop-opacity=".8"/><stop offset="1" stop-color="#8fb6e0" stop-opacity=".6"/></radialGradient>'+
  '<radialGradient id="vgA" cx=".35" cy=".3"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".6" stop-color="#c62a2a"/><stop offset="1" stop-color="#7a1010"/></radialGradient></defs>'+
  '<symbol id="v-anis" viewBox="0 0 100 100"><g transform="translate(50 50)"><g id="v-ap"><path d="M0-6C8-18 10-34 0-46C-10-34-8-18 0-6Z" fill="#8a4a24"/><path d="M0-10C3-20 3-30 0-38" stroke="#c98a55" stroke-width="2" fill="none"/><ellipse cx="0" cy="-24" rx="3.2" ry="5" fill="#e3b27c"/></g><use href="#v-ap" transform="rotate(45)"/><use href="#v-ap" transform="rotate(90)"/><use href="#v-ap" transform="rotate(135)"/><use href="#v-ap" transform="rotate(180)"/><use href="#v-ap" transform="rotate(225)"/><use href="#v-ap" transform="rotate(270)"/><use href="#v-ap" transform="rotate(315)"/><circle r="7" fill="#5a2e14"/></g></symbol>'+
  '<symbol id="v-lav" viewBox="0 0 60 160"><path d="M30 158C30 110 31 70 33 20" stroke="#6f8a5a" stroke-width="3" fill="none"/><path d="M30 110C20 100 14 98 8 100" stroke="#6f8a5a" stroke-width="2.4" fill="none"/><g fill="#8b6fc6"><ellipse cx="33" cy="16" rx="6" ry="9"/><ellipse cx="26" cy="30" rx="6" ry="8"/><ellipse cx="39" cy="32" rx="6" ry="8"/><ellipse cx="27" cy="46" rx="6" ry="8"/><ellipse cx="38" cy="48" rx="6" ry="8"/><ellipse cx="28" cy="62" rx="5.5" ry="7.5"/><ellipse cx="37" cy="64" rx="5.5" ry="7.5"/><ellipse cx="31" cy="78" rx="5" ry="7"/></g><g fill="#b9a2ee"><ellipse cx="31" cy="13" rx="2.4" ry="4"/><ellipse cx="24" cy="28" rx="2.2" ry="3.5"/><ellipse cx="25" cy="44" rx="2.2" ry="3.5"/><ellipse cx="26" cy="60" rx="2" ry="3.2"/></g></symbol>'+
  '<symbol id="v-van" viewBox="0 0 200 60"><path d="M6 44C50 20 120 6 194 14C196 18 192 22 186 22C120 18 56 34 12 54C6 56 2 50 6 44Z" fill="url(#vgV)"/><path d="M20 44C60 26 120 14 180 16" stroke="#a37a52" stroke-width="2" fill="none" opacity=".7"/><path d="M190 14l8-6" stroke="#2a1a0e" stroke-width="3" stroke-linecap="round"/></symbol>'+
  '<symbol id="v-leaf" viewBox="0 0 100 140"><path d="M50 136V30" stroke="#6f8a5a" stroke-width="3"/><path d="M50 30C80 40 92 80 50 116C8 80 20 40 50 30Z" fill="#9fb98a"/><path d="M50 30C80 40 92 80 50 116" fill="#86a473"/><path d="M50 40V112M50 60l14-10M50 76l16-10M50 92l12-8M50 60l-14-10M50 76l-16-10" stroke="#e6efd9" stroke-width="1.6" opacity=".7" fill="none"/></symbol>'+
  '<symbol id="v-berry" viewBox="0 0 120 120"><path d="M60 8C58 30 50 40 40 52M60 8C64 30 72 42 84 50M60 8C60 30 60 50 62 64" stroke="#5a7a3a" stroke-width="2.5" fill="none"/><circle cx="38" cy="66" r="18" fill="url(#vgB)"/><circle cx="84" cy="64" r="17" fill="url(#vgB)"/><circle cx="62" cy="84" r="20" fill="url(#vgB)"/><circle cx="32" cy="60" r="4" fill="#fff" opacity=".55"/><circle cx="78" cy="58" r="4" fill="#fff" opacity=".55"/><circle cx="55" cy="77" r="4.5" fill="#fff" opacity=".55"/></symbol>'+
  '<symbol id="v-rose" viewBox="0 0 60 170"><path d="M30 168C28 120 32 60 30 6" stroke="#5e6f4a" stroke-width="3" fill="none"/><g stroke="#7c9a68" stroke-width="3.4" stroke-linecap="round"><path d="M30 20l-16-8M30 20l16-8M30 36l-18-8M30 36l18-8M30 52l-18-8M30 52l18-8M30 68l-18-8M30 68l18-8M30 84l-17-8M30 84l17-8M30 100l-16-8M30 100l16-8M30 116l-14-8M30 116l14-8"/></g></symbol>'+
  '<symbol id="v-jas" viewBox="0 0 100 100"><g transform="translate(50 50)"><g id="v-jp"><path d="M0-4C10-14 12-34 0-44C-12-34-10-14 0-4Z" fill="#fffaf0"/><path d="M0-8C4-18 4-30 0-38" stroke="#e8dcc0" stroke-width="1.5" fill="none"/></g><use href="#v-jp" transform="rotate(72)"/><use href="#v-jp" transform="rotate(144)"/><use href="#v-jp" transform="rotate(216)"/><use href="#v-jp" transform="rotate(288)"/><circle r="6" fill="#f2c94c"/></g></symbol>'+
  '<symbol id="v-orq" viewBox="0 0 100 100"><g transform="translate(50 52)"><path d="M0 0C-30-6-44-30-30-42C-18-50-6-30 0 0Z" fill="#f7dbe7"/><path d="M0 0C30-6 44-30 30-42C18-50 6-30 0 0Z" fill="#f7dbe7"/><path d="M0 0C-36 4-46 24-34 34C-22 40-8 20 0 0Z" fill="#f3c7d9"/><path d="M0 0C36 4 46 24 34 34C22 40 8 20 0 0Z" fill="#f3c7d9"/><path d="M0-4C-10 6-12 22 0 30C12 22 10 6 0-4Z" fill="#c2427a"/><circle cy="-2" r="5" fill="#ffe38a"/></g></symbol>'+
  '<symbol id="v-card" viewBox="0 0 100 60"><ellipse cx="50" cy="30" rx="44" ry="24" fill="url(#vgC)"/><path d="M10 30C30 20 70 20 90 30M12 36C34 28 66 28 88 36M14 24C34 16 66 16 86 24" stroke="#556b2b" stroke-width="1.4" fill="none" opacity=".7"/></symbol>'+
  '<symbol id="v-pep" viewBox="0 0 100 100"><g fill="#2a211c"><circle cx="30" cy="34" r="12"/><circle cx="62" cy="26" r="11"/><circle cx="70" cy="62" r="12"/><circle cx="38" cy="70" r="11"/></g><g fill="#7a6658" opacity=".8"><circle cx="26" cy="30" r="3"/><circle cx="58" cy="22" r="3"/><circle cx="66" cy="58" r="3"/><circle cx="34" cy="66" r="3"/></g></symbol>'+
  '<symbol id="v-tonka" viewBox="0 0 120 60"><path d="M8 32C14 10 70 2 108 18C118 24 116 40 104 46C70 58 20 56 8 32Z" fill="#3a2418"/><path d="M20 30C40 22 70 20 100 28M24 38C46 32 74 32 98 36M30 22C50 16 76 14 96 20" stroke="#6b4632" stroke-width="2" fill="none"/></symbol>'+
  '<symbol id="v-honey" viewBox="0 0 80 110"><path d="M40 4C52 30 74 52 74 74A34 34 0 0 1 6 74C6 52 28 30 40 4Z" fill="url(#vgH)"/><ellipse cx="26" cy="70" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(-20 26 70)"/></symbol>'+
  '<symbol id="v-dew" viewBox="0 0 80 110"><path d="M40 4C52 30 74 52 74 74A34 34 0 0 1 6 74C6 52 28 30 40 4Z" fill="url(#vgD)"/><ellipse cx="26" cy="70" rx="6" ry="11" fill="#fff" opacity=".8" transform="rotate(-20 26 70)"/></symbol>'+
  '<symbol id="v-passi" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#6b3a6e"/><circle cx="50" cy="50" r="40" fill="#f0c33c"/><g fill="#f9e28a" opacity=".8"><circle cx="40" cy="38" r="7"/><circle cx="58" cy="34" r="7"/><circle cx="64" cy="52" r="7"/><circle cx="52" cy="64" r="7"/><circle cx="36" cy="58" r="7"/><circle cx="48" cy="48" r="7"/></g><g fill="#3a2410"><circle cx="40" cy="38" r="3"/><circle cx="58" cy="34" r="3"/><circle cx="64" cy="52" r="3"/><circle cx="52" cy="64" r="3"/><circle cx="36" cy="58" r="3"/><circle cx="48" cy="48" r="3"/></g></symbol>'+
  '<symbol id="v-smoke" viewBox="0 0 100 160"><path d="M50 156C30 130 70 110 50 84C30 58 70 40 52 6" stroke="#e9dccb" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/><path d="M58 150C42 128 76 112 58 88" stroke="#e9dccb" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/></symbol>'+
  '<symbol id="v-cit" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#f3d34a"/><circle cx="50" cy="50" r="40" fill="#fff6c9"/><g fill="#f7dc5c"><path d="M50 50L50 14A36 36 0 0 1 75 24Z"/><path d="M50 50L79 28A36 36 0 0 1 86 52Z"/><path d="M50 50L85 58A36 36 0 0 1 72 80Z"/><path d="M50 50L66 84A36 36 0 0 1 40 85Z"/><path d="M50 50L34 82A36 36 0 0 1 16 62Z"/><path d="M50 50L15 54A36 36 0 0 1 20 30Z"/><path d="M50 50L24 25A36 36 0 0 1 45 14Z"/></g></symbol>'+
  '<symbol id="v-wood" viewBox="0 0 200 50"><rect x="6" y="12" width="188" height="26" rx="6" fill="#8a5a36"/><path d="M14 20H120M30 28H180M60 34H150" stroke="#b07a4c" stroke-width="2.4" stroke-linecap="round"/><rect x="6" y="12" width="188" height="26" rx="6" fill="none" stroke="#5e3a20" stroke-width="2"/></symbol>'+
  '<symbol id="v-bean" viewBox="0 0 80 100"><ellipse cx="40" cy="50" rx="30" ry="42" fill="#4a2a18"/><path d="M40 10C26 36 54 62 40 90" stroke="#24120a" stroke-width="5" fill="none"/><ellipse cx="28" cy="34" rx="5" ry="11" fill="#7a4a2c" opacity=".7"/></symbol>'+
  '<symbol id="v-cinn" viewBox="0 0 200 60"><rect x="6" y="14" width="188" height="32" rx="14" fill="#a0522d"/><path d="M14 22H186" stroke="#c47a4a" stroke-width="3"/><ellipse cx="190" cy="30" rx="8" ry="15" fill="#7a3a1c"/><path d="M190 18A10 12 0 1 1 186 34" stroke="#c47a4a" stroke-width="2" fill="none"/></symbol>'+
  '<symbol id="v-apple" viewBox="0 0 100 110"><path d="M50 26C30 14 6 24 8 54C10 84 30 106 50 96C70 106 90 84 92 54C94 24 70 14 50 26Z" fill="url(#vgA)"/><path d="M50 26C50 16 54 8 60 4" stroke="#5a3a1a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M56 14C66 4 80 6 84 12C76 20 64 20 56 14Z" fill="#7da45a"/><ellipse cx="30" cy="48" rx="7" ry="13" fill="#fff" opacity=".4"/></symbol>'+
  '</svg>';

  root.insertAdjacentHTML('afterbegin',SVG);
  var $=function(s){return root.querySelector(s);};
  $('.vt-btls').innerHTML=P.map(function(p,n){return '<div class="vt-btl" data-n="'+n+'"><img src="/img/vitrine/frasco-'+p.bt+'.webp" alt="Huit Parfums inspirado em '+esc(p.nome)+'" draggable="false" width="333" height="679"'+(n?' loading="lazy"':' fetchpriority="high"')+'></div>';}).join('');
  $('.vt-tot').textContent=String(P.length).padStart(2,'0');
  var btls=[].slice.call(root.querySelectorAll('.vt-btl')),i=0,timer=0,DUR=6500,word=$('.vt-word span');

  function fit(){word.style.fontSize='100px';var r=word.getBoundingClientRect().width||1;word.style.fontSize=Math.min(100*root.clientWidth*.94/r,root.clientHeight*.32,340)+'px';}
  function ingHTML(p){var sm=innerWidth<700?.6:1;return SLOTS.map(function(s,n){var id=p.ing[n%p.ing.length],vb=document.getElementById('v-'+id).getAttribute('viewBox');var w=s[2]*sm*((id==='van'||id==='wood'||id==='cinn')?2.2:1);
    return '<div class="vt-ing hide" style="left:'+s[0]+'%;top:'+s[1]+'%;width:'+w+'px;rotate:'+s[3]+'deg" data-d="'+((n%3+1)*.6)+'"><svg viewBox="'+vb+'" style="animation-delay:'+(-n*.8)+'s"><use href="#v-'+id+'"/></svg></div>';}).join('');}
  function brl(v){return 'R$ '+v.toFixed(2).replace('.',',');}

  function show(n){
    i=(n+P.length)%P.length;var p=P[i];
    root.style.setProperty('--vt-a',p.a);root.style.setProperty('--vt-b',p.b);root.style.setProperty('--vt-c',p.c);
    btls.forEach(function(b,k){var d=k-i;if(d>P.length/2)d-=P.length;if(d<-P.length/2)d+=P.length;b.dataset.pos=Math.max(-2,Math.min(2,d));});
    if(word.textContent){word.classList.add('out');setTimeout(function(){word.textContent=p.word;fit();word.classList.remove('out');word.classList.add('in');void word.offsetWidth;word.classList.remove('in');},380);}
    else{word.textContent=p.word;fit();}
    var fx=$('.vt-fx');[].slice.call(fx.children).forEach(function(e){e.classList.add('hide');setTimeout(function(){e.remove();},900);});
    var t=document.createElement('div');t.innerHTML=ingHTML(p);var nu=[].slice.call(t.children);nu.forEach(function(e){fx.appendChild(e);});
    requestAnimationFrame(function(){requestAnimationFrame(function(){nu.forEach(function(e,k){setTimeout(function(){e.classList.remove('hide');},120+k*60);});});});
    var c=$('.vt-copy'),s=$('.vt-side');c.classList.add('swap');s.classList.add('swap');
    setTimeout(function(){
      $('.vt-name').textContent=p.nome;$('.vt-orig').textContent='Fragrância original de '+p.br+' · '+(p.g==='f'?'Feminino':'Masculino')+' · Eau de Parfum 50ml';
      $('.vt-desc').textContent=p.d.d||'';
      var pr=(typeof priceOf==='function')?priceOf(p.k):PRICE;
      $('.vt-price').innerHTML='<s>'+brl(ORIGINAL)+'</s><b>'+brl(pr)+'</b><small>no Pix pelo WhatsApp</small>';
      var wa=$('.vt-buy'),okWa=(typeof waOk==='undefined'||waOk)&&typeof WHATSAPP_NUMBER!=='undefined';
      wa.hidden=!okWa;if(okWa)wa.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(typeof waMsg==='function'?waMsg(p.k):'Olá! Quero o perfume Huit Parfums inspirado em '+p.k+'.');
      s.innerHTML=[['Saída',p.d.t],['Coração',p.d.c],['Fundo',p.d.b]].filter(function(r){return r[1];}).map(function(r){return '<div><span>'+r[0]+'</span><p>'+esc(r[1])+'</p></div>';}).join('');
      c.classList.remove('swap');s.classList.remove('swap');
    },380);
    $('.vt-cur').textContent=String(i+1).padStart(2,'0');
    var pg=$('.vt-bar i');pg.classList.remove('run');void pg.offsetWidth;if(!reduce){pg.style.animationDuration=DUR+'ms';pg.classList.add('run');}
    var fg=$('.vt-insp'),sl=slug(p.k);fg.classList.remove('on');root.classList.remove('insp-on');clearTimeout(show.it);
    if(INSP_OK.indexOf(sl)>=0)show.it=setTimeout(function(){var im=fg.querySelector('img');
      var go=function(){fg.querySelector('b').textContent=p.nome;fg.querySelector('span').textContent=p.br;fg.classList.add('on');root.classList.add('insp-on');};
      im.onload=go;im.alt=p.nome+' ('+p.br+'), perfume que inspirou a fragrância Huit';im.src='/img/vitrine/insp/'+sl+'.webp';if(im.complete&&im.naturalWidth)go();},850);
    clearTimeout(timer);if(!reduce&&visible)timer=setTimeout(function(){show(i+1);},DUR);
  }
  function openCard(){var p=P[i];if(typeof openModal==='function'){openModal(p.card);track('vitrine_ver',{item_name:p.k});}}

  var visible=true;
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;clearTimeout(timer);if(visible&&!reduce)timer=setTimeout(function(){show(i+1);},DUR);}).observe(root);
  root.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||reduce)return;var r=root.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width-.5,my=(e.clientY-r.top)/r.height-.5;
    [].forEach.call(root.querySelectorAll('.vt-ing:not(.hide)'),function(el){var d=+el.dataset.d;el.style.translate=(-mx*40*d)+'px '+(-my*30*d)+'px';});});
  var sx=null,sy=0;
  root.addEventListener('pointerdown',function(e){if(e.target.closest('a,button'))return;sx=e.clientX;sy=e.clientY;});
  addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){show(i+(dx<0?1:-1));track('vitrine_arrastar',{});}});
  $('.vt-btls').addEventListener('click',function(e){var b=e.target.closest('.vt-btl');if(!b)return;var pos=+b.dataset.pos;if(pos)show(i+pos);else openCard();});
  $('.vt-prev').addEventListener('click',function(){show(i-1);});$('.vt-next').addEventListener('click',function(){show(i+1);});
  $('.vt-more').addEventListener('click',openCard);
  $('.vt-buy').addEventListener('click',function(){track('generate_lead',{item_name:P[i].k,origem:'vitrine'});});
  addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;var t=document.activeElement;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
    var m=document.getElementById('modal');if(m&&m.classList.contains('open'))return;var r=root.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight*.5)return;show(i+(e.key==='ArrowRight'?1:-1));});
  root.addEventListener('mouseenter',function(){clearTimeout(timer);$('.vt-bar i').style.animationPlayState='paused';});
  root.addEventListener('mouseleave',function(){$('.vt-bar i').style.animationPlayState='running';clearTimeout(timer);if(!reduce)timer=setTimeout(function(){show(i+1);},2500);});
  addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  show(0);
})();
