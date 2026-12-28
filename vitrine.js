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
  var ING=[['lavanda',['lavanda','lavandin']],['anis',['anis']],['baunilha',['baunilha']],['tonka',['tonka','couro']],['cardamomo',['cardamomo']],
    ['pimenta',['pimenta','noz-moscada','cravo','gengibre']],['canela',['canela']],
    ['cassis',['cassis','framboesa','amora','ameixa','cereja','groselha','frutas vermelhas','morango','roma','lichia']],['maca',['maca']],['pera',['pera','pessego','damasco']],
    ['maracuja',['maracuja','passiflora','manga','abacaxi','coco','melao','caqui']],
    ['jasmim',['jasmim','flor de laranjeira','tuberosa','gardenia','lirio','magnolia','fresia','osmanthus','flores brancas']],
    ['laranja',['laranja','tangerina','mandarina','neroli','petitgrain']],['limao',['limao','bergamota','toranja','yuzu','lima','calamansi','grapefruit']],
    ['rosa',['orquidea','rosa','peonia','iris','violeta','lotus','flor','geranio','heliotropio']],
    ['cafe',['cafe','cacau','chocolate','praline','caramelo','avela','amendoa']],['mel',['mel']],
    ['ambar',['ambar','ambrox','benjoim','labdano','resina','incenso','olibano','mirra','defumad']],['gota',['aquat','marinh','orvalho','agua','ozon','ciclamen']],
    ['madeira',['oud','cedro','sandalo','vetiver','patchouli','madeira','guaiaco','cashmeran','ebano','cipreste']],
    ['alecrim',['alecrim','salvia','tomilho']],['menta',['folha','menta','hortela','absinto','erva','verde','bambu','cha','mate','galbano','manjericao']]];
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
  var INSP_OK=["olympea", "torino-21", "212-heroes", "212-heroes-fem", "212-men", "212-vip", "212-vip-rose-i-love-ny", "acqua-di-gio", "acqua-di-gio-parfum", "acqua-di-gioia", "amo-ferragamo", "armani-code", "atheeri-lattafa", "baccarat-540-extrait", "black-xs", "bleu-de-chanel", "born-in-roma-uomo", "boss-bottled", "boss-in-motion", "chloe", "eros", "euphoria-ck", "fame-rabanne", "ferrari-black", "good-girl", "her-code", "invictus-absolu", "invictus-elixir", "j-adore-dior", "k", "l-eau-d-issey-fem", "l-eau-d-issey-masc", "la-vie-est-belle", "le-male-elixir", "libre", "light-blue-fem", "light-blue-masc", "lily-o-boticario", "man-in-black", "myself", "narciso-for-her", "one-million", "paradoxe", "polo-blue-gold-blend", "prada-l-homme", "pure-malt", "pure-xs", "sauvage", "scandal-absolu", "scandal-le-parfum", "stronger-with-you-absolutely", "vibrato", "vip-black"];
  function slug(k){return norm(k).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
  var P=pick.map(info);

  var $=function(s){return root.querySelector(s);};
  $('.vt-btls').innerHTML=P.map(function(p,n){return '<div class="vt-btl" data-n="'+n+'"><img src="/img/vitrine/frasco-'+p.bt+'.webp" alt="Huit Parfums inspirado em '+esc(p.nome)+'" draggable="false" width="333" height="679"'+(n?' decoding="async"':' fetchpriority="high"')+'></div>';}).join('');
  $('.vt-tot').textContent=String(P.length).padStart(2,'0');
  var btls=[].slice.call(root.querySelectorAll('.vt-btl')),i=0,timer=0,DUR=6500,word=$('.vt-word span');

  function fit(){word.style.fontSize='100px';var r=word.getBoundingClientRect().width||1;word.style.fontSize=Math.min(100*root.clientWidth*.94/r,root.clientHeight*.32,340)+'px';}
  // Profundidade: fundo (pequeno e desfocado), meio e frente (grande, desfocado, passa por cima de tudo)
  var FAR=[[6,44,46,30],[33,58,40,-25],[52,20,38,40],[66,64,44,-15],[22,8,36,10],[97,36,40,25],[47,46,34,-35],[12,80,42,15],[76,8,36,-30],[86,74,40,20]];
  var NEAR=[[-2,10,230,-18],[103,44,210,22],[-4,38,170,30],[100,93,240,-12],[60,-6,170,15]],NEARM=[[-6,8,230,-18],[106,22,210,22],[-8,44,170,30],[104,52,190,-12]];
  function item(id,s,w,d,cls,n){return '<div class="vt-ing '+cls+' hide" style="left:'+s[0]+'%;top:'+s[1]+'%;width:'+w+'px;height:'+w+'px;rotate:'+s[3]+'deg" data-d="'+d+'"><img src="/img/notas/'+id+'.webp" alt="" draggable="false" loading="lazy" decoding="async" style="animation-delay:'+(-n*.8)+'s;animation-duration:'+(5+n%4)+'s"></div>';}
  var pmx=0,pmy=0;
  function applyPar(){var sc=Math.min(1,Math.max(0,-root.getBoundingClientRect().top/root.clientHeight));
    [].forEach.call(root.querySelectorAll('.vt-ing:not(.hide)'),function(el){var d=+el.dataset.d;el.style.translate=(-pmx*40*d)+'px '+(-pmy*30*d-sc*90*d)+'px';});}
  function ingHTML(p){var sm=innerWidth<700?.6:1,L=p.ing.length,o={back:'',front:''};
    FAR.forEach(function(s,n){o.back+=item(p.ing[(n+1)%L],s,Math.round(s[2]*sm*1.3),.3,'far',n);});
    SLOTS.forEach(function(s,n){o.back+=item(p.ing[n%L],s,Math.round(Math.min(s[2],110)*sm*1.4),(n%3+1)*.6,'mid',n);});
    (innerWidth<700?NEARM:NEAR).forEach(function(s,n){o.front+=item(p.ing[(n+2)%L],s,Math.round(s[2]*(innerWidth<700?.75:1)),3.2,'near',n);});
    return o;}
  function brl(v){return 'R$ '+v.toFixed(2).replace('.',',');}

  function show(n){
    i=(n+P.length)%P.length;var p=P[i];
    root.style.setProperty('--vt-a',p.a);root.style.setProperty('--vt-b',p.b);root.style.setProperty('--vt-c',p.c);
    btls.forEach(function(b,k){var d=k-i;if(d>P.length/2)d-=P.length;if(d<-P.length/2)d+=P.length;d=Math.max(-2,Math.min(2,d));
      var o=b.dataset.pos===undefined?d:+b.dataset.pos;clearTimeout(b._t);
      if(o*d<0&&Math.abs(d-o)>=3){/* troca de lado: sai por um lado e reaparece pelo outro, sem atravessar a tela */
        if(Math.abs(o)===2){b.style.transition='none';b.dataset.pos=Math.sign(d)*2;void b.offsetWidth;b.style.transition='';b.dataset.pos=d;}
        else{b.dataset.pos=Math.sign(o)*2;b._t=setTimeout(function(){b.style.transition='none';b.dataset.pos=d;void b.offsetWidth;b.style.transition='';},900);}
      }else b.dataset.pos=d;});
    if(word.textContent){word.classList.add('out');setTimeout(function(){word.textContent=p.word;fit();word.classList.remove('out');word.classList.add('in');void word.offsetWidth;word.classList.remove('in');},380);}
    else{word.textContent=p.word;fit();}
    var fx=$('.vt-fx'),ff=$('.vt-fxf'),H=ingHTML(p),nu=[];
    [fx,ff].forEach(function(box){[].slice.call(box.children).forEach(function(e){e.classList.add('hide');setTimeout(function(){e.remove();},900);});});
    [[fx,H.back],[ff,H.front]].forEach(function(z){var t=document.createElement('div');t.innerHTML=z[1];[].slice.call(t.children).forEach(function(e){z[0].appendChild(e);nu.push(e);});});
    applyPar();
    requestAnimationFrame(function(){requestAnimationFrame(function(){nu.forEach(function(e,k){setTimeout(function(){e.classList.remove('hide');},120+k*60);});});});
    var c=$('.vt-copy'),s=$('.vt-side');c.classList.add('swap');s.classList.add('swap');
    setTimeout(function(){
      $('.vt-name').textContent=p.nome;$('.vt-orig').textContent='Inspirado em '+p.nome+', de '+p.br+' · '+(p.g==='f'?'Feminino':'Masculino')+' · Eau de Parfum 50ml';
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
      im.onload=go;im.alt=p.nome+' ('+p.br+'), perfume que inspirou a fragrância Huit';im.src='/img/vitrine/insp/'+sl+'.webp?v=2';if(im.complete&&im.naturalWidth)go();},850);
    clearTimeout(timer);if(!reduce&&visible)timer=setTimeout(function(){show(i+1);},DUR);
  }
  function openCard(){var p=P[i];if(typeof openModal==='function'){openModal(p.card);track('vitrine_ver',{item_name:p.k});}}

  var visible=true;
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;clearTimeout(timer);if(visible&&!reduce)timer=setTimeout(function(){show(i+1);},DUR);}).observe(root);
  root.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||reduce)return;var r=root.getBoundingClientRect();pmx=(e.clientX-r.left)/r.width-.5;pmy=(e.clientY-r.top)/r.height-.5;applyPar();});
  addEventListener('scroll',function(){if(!reduce&&visible)requestAnimationFrame(applyPar);},{passive:true});
  if(!reduce&&window.DeviceOrientationEvent&&matchMedia('(pointer:coarse)').matches)addEventListener('deviceorientation',function(e){if(e.gamma==null)return;pmx=Math.max(-.5,Math.min(.5,e.gamma/60));pmy=Math.max(-.5,Math.min(.5,((e.beta||45)-45)/60));requestAnimationFrame(applyPar);});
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
