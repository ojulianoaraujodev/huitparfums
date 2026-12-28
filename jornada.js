/* Huit Parfums · Jornada na pele
   Mostra como cada fragrância evolui na pele (saída, coração e fundo), montada a partir da pirâmide olfativa.
   Uso: HuitJornada.open({nome, marca, img, t, c, b, int, doce, wa}) */
(function(){
  if(window.HuitJornada)return;
  function track(n,p){try{if(typeof gtag==='function')gtag('event',n,p);}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}

  // Famílias olfativas: a ordem importa (a primeira que bater vence)
  var FAM=[
    ['Especiado','#c9733f','quente e picante, com especiarias que chamam atenção',['pimenta','canela','cardamomo','noz-moscada','noz moscada','gengibre','cravo','acafrao','cominho','especiaria','zimbro','coentro']],
    ['Frutado','#d9576b','suculenta e alegre, com cara de fruta madura',['maca','pera','cassis','groselha','framboesa','morango','amora','ameixa','maracuja','melao','melancia','manga',' roma','caqui','abacaxi','pessego','fruta','cereja','lichia','coco','figo','damasco','ruibarbo','frutas']],
    ['Floral','#e9a6c0','floral e envolvente, como um buquê aberto',['flor','jasmim','rosa','lirio','tuberosa','gardenia','peonia','iris','violeta','magnolia','orquidea','lotus','fresia','ciclamen','osmanthus','geranio','mimosa','heliotropio','ylang','neroli','narciso','camelia','gerbera','petala']],
    ['Cítrico','#e8c547','fresca e luminosa, com aquele brilho de casca cítrica',['limao','laranja','bergamota','toranja','tangerina','lima','yuzu','mandarina','calamansi','grapefruit','cidra','petitgrain','citric']],
    ['Aromático','#8fb07a','herbal e limpa, com ervas frescas',['lavanda','lavandin','alecrim','salvia','manjericao','menta','hortela','tomilho','absinto','anis','erva','estragao','artemisia','mate','cha ','cha-','folha','verde','galbano','bambu','eucalipto','capim']],
    ['Doce','#b07a45','doce e confortável, com um toque gourmand',['baunilha','tonka','caramelo','praline','mel','cacau','chocolate','cafe','amendoa','acucar','rum','licor','avela','marshmallow','algodao','castanha','gourmand','leite','biscoito','cookie','merengue','conhaque']],
    ['Resinoso','#d4a24c','quente e sensual, com âmbar e resinas',['ambar','ambrox','incenso','olibano','benjoim','labdano','labdanum','mirra','resina','ambreta','balsamo','opoponax','styrax']],
    ['Amadeirado','#8a6a4a','seca e elegante, com madeiras nobres',['cedro','sandalo','vetiver','patchouli','patchuli','madeira','oud','guaiaco','cashmeran','ebano','cipreste','akigalawood','musgo','pinho','teca','papiro','cashmere']],
    ['Couro','#6b4a35','intensa, com couro e um ar de mistério',['couro','camurca','tabaco','defumad']],
    ['Almiscarado','#e8dfd0','macia, com efeito de pele limpa',['almiscar','musk','almiscarad']],
    ['Aquático','#7fb6d1','fresca e aquosa, com sensação de brisa',['aquat','marinh','ocean','ozon','orvalho','agua','calone','brisa','sal marinho','salino','acorde de mar']]
  ];
  function famOf(note){var n=' '+norm(note)+' ';for(var i=0;i<FAM.length;i++){for(var j=0;j<FAM[i][3].length;j++){if(n.indexOf(FAM[i][3][j])>=0)return i;}}return -1;}
  function split(s){return String(s||'').split(/,| e /).map(function(x){return x.trim();}).filter(Boolean);}
  function joinPt(a){a=a.map(function(x){return x.toLowerCase();});return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function duracao(int){var s=norm(int||'');if(s.indexOf('muito alta')>=0)return 720;if(s.indexOf('moderada a alta')>=0)return 540;if(s.indexOf('alta')>=0)return 600;if(s.indexOf('baixa')>=0||s.indexOf('suave')>=0||s.indexOf('leve')>=0)return 300;return 420;}
  function fmt(m){m=Math.floor(m);if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'');}

  function build(p){
    var total=duracao(p.int);
    var PH=[{k:'Notas de saída',s:'Saída',from:0,to:15,r:'0 a 15 min'},{k:'Notas de coração',s:'Coração',from:15,to:120,r:'15 min a 2 h'},{k:'Notas de fundo',s:'Fundo',from:120,to:total,r:'2 h a '+Math.round(total/60)+' h ou mais'}];
    var notes=[];
    [p.t,p.c,p.b].forEach(function(list,ph){
      split(list).forEach(function(n,i){
        var f=famOf(n),j=i*2;
        var w=ph===0?[0,2+j*.5,14+j*2,25]:ph===1?[6+j,28+j*2,105+j*4,80]:[55+j*5,140+j*5,total,9999];
        notes.push({n:cap(n),ph:ph,f:f,c:f<0?'#c9a45c':FAM[f][1],w:w});
      });
    });
    function sentence(ph){
      var cnt={};notes.forEach(function(x){if(x.ph===ph&&x.f>=0)cnt[x.f]=(cnt[x.f]||0)+1;});
      var fs=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];});
      var names=joinPt(notes.filter(function(x){return x.ph===ph;}).map(function(x){return x.n;}));
      var a=fs.length?FAM[fs[0]][2]:'marcante e cheia de personalidade';
      var b=fs.length>1?FAM[fs[1]][0].toLowerCase():'';
      var extra=b?' Tem também um lado '+b+'.':'';
      if(ph===0)return 'É o primeiro impacto, logo depois do borrifo: '+names+'. A abertura é '+a+'.'+extra;
      if(ph===1)return 'Quando a saída evapora, surge o coração, que é a alma do perfume: '+names+'. A fragrância fica '+a+'.'+extra;
      return 'É o que fica na pele por horas e as pessoas sentem quando você passa: '+names+'. A secagem é '+a+'.'+extra;
    }
    // famílias que aparecem no perfume (para o perfil de acordes)
    var tot={};notes.forEach(function(x){if(x.f>=0)tot[x.f]=(tot[x.f]||0)+1;});
    var doceIdx=5;if((p.doce||0)>=3)tot[doceIdx]=(tot[doceIdx]||0)+.5;
    var acc=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a];}).slice(0,6).map(Number);
    return {total:total,PH:PH,notes:notes,acc:acc,txt:[sentence(0),sentence(1),sentence(2)]};
  }
  function inten(x,m){var w=x.w;if(m<w[0])return 0;if(m<w[1])return (m-w[0])/Math.max(w[1]-w[0],1);if(m<=w[2])return 1;return Math.max(0,1-(m-w[2])/w[3]);}

  var CSS='.hj{position:fixed;inset:0;z-index:90;background:#0c0a08;color:#f4ede1;font:15px/1.55 Montserrat,Arial,sans-serif;overflow-y:auto;overscroll-behavior:contain;opacity:0;transition:opacity .35s;-webkit-overflow-scrolling:touch}'+
  '.hj.on{opacity:1}.hj *{box-sizing:border-box;min-width:0}.hj button{font:inherit;color:inherit;cursor:pointer}'+
  '.hj button:focus-visible,.hj a:focus-visible{outline:2px solid #e9d29a;outline-offset:3px}'+
  '.hj-w{max-width:1180px;margin:0 auto;padding:0 max(4vw,16px)}'+
  '.hj-top{position:sticky;top:0;z-index:5;background:linear-gradient(#0c0a08 70%,#0c0a0800);padding:14px 0 18px}'+
  '.hj-top .hj-w{display:flex;justify-content:space-between;align-items:center;gap:12px}'+
  '.hj-k{font-size:12px;color:#c9a45c;font-weight:500;letter-spacing:.04em}'+
  '.hj-x{background:#1d1813;border:1px solid #3a3026;border-radius:999px;padding:9px 16px;min-height:44px;font-size:14px}'+
  '.hj h2{font:600 clamp(32px,5vw,46px)/1.05 "Cormorant Garamond",Georgia,serif;margin:4px 0 0;color:#efe4cf;text-wrap:balance}'+
  '.hj-o{color:#b3a68f;font-size:13px;margin:6px 0 0}'+
  '.hj-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(16px,3vw,34px);padding:18px 0 34px;align-items:start}'+
  '.hj-st{position:relative;aspect-ratio:1/1;width:100%;max-width:540px;margin:0 auto;border-radius:24px;background:radial-gradient(60% 55% at 50% 50%,#2b2117,#14100c 62%,#0c0a08);border:1px solid #2e271f;overflow:hidden}'+
  '.hj-ph{position:absolute;left:50%;top:50%;width:52%;aspect-ratio:1/1;transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;border:2px solid #c9a45c;box-shadow:0 0 0 8px #c9a45c1f,0 26px 40px #000c;cursor:pointer;padding:0;background:#1a140e;z-index:2;transition:transform .15s}'+
  '.hj-ph:active{transform:translate(-50%,-50%) scale(.97)}.hj-ph img{width:100%;height:100%;object-fit:cover;display:block}'+
  '.hj-st canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}'+
  '.hj-hint{position:absolute;z-index:5;left:50%;bottom:7%;transform:translateX(-50%);font-size:13px;background:#0c0a08d9;border:1px solid #c9a45c;color:#e9d29a;padding:7px 14px;border-radius:999px;white-space:nowrap;animation:hjb 1.8s ease-in-out infinite}'+
  '@keyframes hjb{50%{transform:translate(-50%,-4px)}}'+
  '.hj-n{position:absolute;z-index:3;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;color:#b3a68f;opacity:.32;transition:opacity .5s;width:84px;text-align:center;line-height:1.2}'+
  '.hj-n i{width:26px;height:26px;border-radius:50%;display:block;border:1px solid #ffffff30;transition:box-shadow .5s,transform .5s;animation:hjf 5s ease-in-out infinite}'+
  '.hj-n.on{opacity:1;color:#f4ede1}.hj-n.on i{transform:scale(1.3);box-shadow:0 0 20px 4px var(--c)}'+
  '@keyframes hjf{50%{translate:0 -5px}}'+
  '.hj-p{background:#16120e;border:1px solid #2e271f;border-radius:20px;padding:clamp(16px,2.4vw,24px);display:grid;gap:20px}'+
  '.hj-cl{display:flex;justify-content:space-between;gap:12px;align-items:end;flex-wrap:wrap}'+
  '.hj-l{font-size:12.5px;color:#b3a68f}'+
  '.hj-t{font:600 clamp(40px,6vw,50px)/1 "Cormorant Garamond",serif;color:#e9d29a;white-space:nowrap}'+
  '.hj-bd{font-size:12.5px;border:1px solid #c9a45c;color:#e9d29a;border-radius:999px;padding:5px 12px;white-space:nowrap}'+
  '.hj-p h3{font:600 30px/1.1 "Cormorant Garamond",serif;margin:0;color:#efe4cf}'+
  '.hj-p h4{font:600 21px/1.1 "Cormorant Garamond",serif;margin:0 0 10px;color:#efe4cf}'+
  '.hj-p p{margin:8px 0 0;color:#ddd3c2}'+
  '.hj-bars{display:grid;gap:8px}.hj-bar{display:grid;grid-template-columns:8.5em minmax(0,1fr) 2.8em;gap:10px;align-items:center;font-size:13.5px}'+
  '.hj-tr{height:8px;border-radius:9px;background:#2a231b;overflow:hidden}.hj-tr i{display:block;height:100%;border-radius:9px;transition:width .5s ease}'+
  '.hj-bar em{font-style:normal;color:#b3a68f;text-align:right;font-size:12.5px}'+
  '.hj-tl{display:grid;gap:6px}.hj-tl button{display:grid;grid-template-columns:7.5em minmax(0,1fr);gap:12px;text-align:left;background:transparent;border:1px solid transparent;border-radius:12px;padding:10px 12px;min-height:44px;opacity:.55;transition:all .3s}'+
  '.hj-tl button.on{opacity:1;background:#1d1813;border-color:#c9a45c}.hj-tl b{font-weight:600;display:block}.hj-tl small{color:#b3a68f;font-size:12px}.hj-tl span.ns{font-size:13.5px;color:#d6ccba}'+
  '.hj-c{display:flex;flex-wrap:wrap;gap:10px;align-items:center}'+
  '.hj-b{background:#1d1813;border:1px solid #3a3026;border-radius:999px;padding:10px 16px;min-height:44px;font-size:14px;text-decoration:none;color:#f4ede1;display:inline-flex;align-items:center}'+
  '.hj-b.g{background:#c9a45c;border-color:#c9a45c;color:#16110b;font-weight:600}'+
  '.hj-sg{display:flex;border:1px solid #3a3026;border-radius:999px;overflow:hidden}.hj-sg button{background:transparent;border:0;padding:10px 13px;min-height:44px;font-size:13px;color:#b3a68f}'+
  '.hj-sg button[aria-pressed=true]{background:#c9a45c;color:#16110b;font-weight:600}'+
  '.hj-f{font-size:12px;color:#9c917e;line-height:1.5}'+
  '@media(max-width:820px){.hj-g{grid-template-columns:minmax(0,1fr)}}'+
  '@media(max-width:480px){.hj-n{width:66px;font-size:10.5px}.hj-n i{width:20px;height:20px}.hj-bar{grid-template-columns:7em minmax(0,1fr) 2.6em}}'+
  '@media (prefers-reduced-motion:reduce){.hj *,.hj{animation:none!important;transition:none!important}}';

  var el,S={},raf=0,mist=[],mraf=0,lastFocus=null;
  function $(id){return el.querySelector('[data-j="'+id+'"]');}
  function mount(){
    if(el)return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    el=document.createElement('div');el.className='hj';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Jornada na pele');
    el.innerHTML='<div class="hj-top"><div class="hj-w"><span class="hj-k">Huit Parfums · Jornada na pele</span><button class="hj-x" data-j="x" type="button">Voltar</button></div></div>'+
    '<div class="hj-w"><div class="hj-l" data-j="kick">Inspirado em</div><h2 data-j="nome"></h2><p class="hj-o" data-j="orig"></p>'+
    '<div class="hj-g"><section class="hj-st" data-j="st"><div data-j="notes"></div><button class="hj-ph" data-j="ph" type="button" aria-label="Borrifar"><img data-j="img" alt=""></button><canvas data-j="cv"></canvas><div class="hj-hint" data-j="hint">Toque no frasco para borrifar</div></section>'+
    '<section class="hj-p" aria-live="polite"><div class="hj-cl"><div><div class="hj-l">Tempo na pele</div><div class="hj-t" data-j="time">0 min</div></div><span class="hj-bd" data-j="badge">Aguardando o borrifo</span></div>'+
    '<div><div class="hj-l" data-j="range"></div><h3 data-j="phn"></h3><p data-j="pht"></p></div>'+
    '<div><h4>Notas no ar agora</h4><div class="hj-bars" data-j="now"></div></div>'+
    '<div><h4>Como evolui</h4><div class="hj-tl" data-j="tl"></div></div>'+
    '<div><h4>Perfil de acordes</h4><div class="hj-bars" data-j="acc"></div></div>'+
    '<div class="hj-c"><button class="hj-b g" data-j="again" type="button">Borrifar de novo</button><button class="hj-b" data-j="pause" type="button">Pausar</button>'+
    '<div class="hj-sg" role="group" aria-label="Velocidade" data-j="sp"><button type="button" data-s="1.5">Lento</button><button type="button" data-s="4" aria-pressed="true">Normal</button><button type="button" data-s="12">Rápido</button></div></div>'+
    '<a class="hj-b g" data-j="wa" href="#" target="_blank" rel="noopener" hidden>Comprar pelo WhatsApp</a>'+
    '<div class="hj-f">O tempo é acelerado para a demonstração. As notas são as do perfume original, usadas como referência para a fragrância Huit Parfums. Na pele, a evolução varia conforme o clima, o tipo de pele e a quantidade aplicada.</div></section></div></div>';
    document.body.appendChild(el);
    $('x').addEventListener('click',close);
    $('ph').addEventListener('click',start);$('again').addEventListener('click',start);
    $('pause').addEventListener('click',function(){if(!S.started||S.t>=S.j.total){start();return;}S.run=!S.run;$('pause').textContent=S.run?'Pausar':'Continuar';render(true);});
    $('sp').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.speed=+b.dataset.s;[].forEach.call($('sp').children,function(x){x.setAttribute('aria-pressed',x===b);});});
    $('tl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(!S.started){S.started=true;$('hint').hidden=true;}S.t=S.j.PH[+b.dataset.p].from+.5;S.run=true;$('pause').textContent='Pausar';render(true);});
    $('wa').addEventListener('click',function(){track('generate_lead',{item_name:S.p&&S.p.key,origem:'jornada'});});
    window.addEventListener('keydown',function(e){if(e.key==='Escape'&&el&&!el.hidden){e.stopPropagation();e.preventDefault();close();}},true);
  }
  function phaseOf(m){return m<15?0:m<120?1:2;}
  function render(force){
    var j=S.j,t=S.t,i=phaseOf(t);
    $('time').textContent=fmt(t);
    var nodes=$('notes').children,live=[],sum={},all=0;
    j.notes.forEach(function(x,k){var v=S.started?inten(x,t):(x.ph===0?.7:0);nodes[k].classList.toggle('on',v>.35);if(v>.04)live.push([x,v]);if(x.f>=0){sum[x.f]=(sum[x.f]||0)+v;all+=v;}});
    if((S.p.doce||0)>=3&&i===2){sum[5]=(sum[5]||0)+S.p.doce*.25;all+=S.p.doce*.25;}
    live.sort(function(a,b){return b[1]-a[1];});
    var now=live.map(function(a){var pc=Math.round(a[1]*100);return '<div class="hj-bar"><span>'+esc(a[0].n)+'</span><span class="hj-tr"><i style="width:'+pc+'%;background:'+a[0].c+'"></i></span><em>'+pc+'%</em></div>';}).join('');
    if(now!==S.nowH){$('now').innerHTML=now||'<div class="hj-l">O perfume já se despediu da pele.</div>';S.nowH=now;}
    var mx=0;j.acc.forEach(function(f){mx=Math.max(mx,sum[f]||0);});
    [].forEach.call($('acc').children,function(row,k){var v=mx?Math.round(95*(sum[j.acc[k]]||0)/mx):0;row.querySelector('i').style.width=v+'%';row.querySelector('em').textContent=v;});
    if(i!==S.phI||force){S.phI=i;var P=j.PH[i];$('range').textContent=P.r;$('phn').textContent=P.k;$('pht').textContent=j.txt[i];
      [].forEach.call($('tl').children,function(b,k){b.classList.toggle('on',k===i);});}
    if(S.started)$('badge').textContent=t>=j.total?'Fim da jornada':S.run?j.PH[i].s:'Pausado';
  }
  function tick(ts){
    var dt=S.last?(ts-S.last)/1000:0;S.last=ts;
    if(S.run){S.t=Math.min(S.j.total,S.t+dt*S.speed);if(S.t>=S.j.total){S.run=false;$('pause').textContent='Recomeçar';}S.acc=(S.acc||0)+dt;if(S.acc>.12||!S.run){S.acc=0;render();}}
    raf=requestAnimationFrame(tick);
  }
  function spray(){
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var cv=$('cv'),stR=$('st').getBoundingClientRect(),phR=$('ph').getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),g=cv.getContext('2d');
    cv.width=stR.width*dpr;cv.height=stR.height*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    var ox=phR.left-stR.left+phR.width*.5,oy=phR.top-stR.top+phR.height*.2;
    for(var k=0;k<170;k++){var a=-Math.PI/2+(Math.random()-.5)*2.2,s=1+Math.random()*3.6;mist.push({x:ox,y:oy,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8,l:1,r:1+Math.random()*2.4});}
    if(!mraf)mraf=requestAnimationFrame(function draw(){
      g.clearRect(0,0,cv.width,cv.height);
      mist=mist.filter(function(q){return q.l>0;});
      mist.forEach(function(q){q.x+=q.vx;q.y+=q.vy;q.vx*=.97;q.vy=q.vy*.97+.012;q.l-=.011;g.fillStyle='rgba(233,210,154,'+(q.l*.55)+')';g.beginPath();g.arc(q.x,q.y,q.r*(2.2-q.l),0,6.283);g.fill();});
      mraf=mist.length?requestAnimationFrame(draw):0;
    });
  }
  function start(){spray();S.t=0;S.started=true;S.run=true;S.phI=-1;$('hint').hidden=true;$('pause').textContent='Pausar';render(true);track('jornada_borrifar',{item_name:S.p.key});}
  function open(p){
    mount();
    var j=build(p);S={p:p,j:j,t:0,run:false,started:false,speed:4,phI:-1,last:0,nowH:null};
    [].forEach.call($('sp').children,function(x){x.setAttribute('aria-pressed',x.dataset.s==='4');});
    $('nome').textContent=p.nome;$('orig').textContent='Inspirado em '+p.nome+(p.marca?', de '+p.marca:'')+' · Eau de Parfum 50ml';
    $('img').src=p.img||'';$('img').alt='Huit Parfums inspirado em '+p.nome;
    var n=j.notes.length;
    $('notes').innerHTML=j.notes.map(function(x,i){var a=-Math.PI/2+(i+.5)*2*Math.PI/n,r=n>10?41:39;
      return '<div class="hj-n" style="left:'+(50+r*Math.cos(a)).toFixed(2)+'%;top:'+(50+r*Math.sin(a)).toFixed(2)+'%;--c:'+x.c+'88"><i style="background:radial-gradient(circle at 35% 30%,#fff9,'+x.c+' 62%);animation-delay:'+(-i*.6)+'s"></i>'+esc(x.n)+'</div>';}).join('');
    $('tl').innerHTML=j.PH.map(function(P,i){return '<button type="button" data-p="'+i+'"><span><b>'+P.s+'</b><small>'+P.r+'</small></span><span class="ns">'+esc(j.notes.filter(function(x){return x.ph===i;}).map(function(x){return x.n;}).join(', '))+'</span></button>';}).join('');
    $('acc').innerHTML=j.acc.map(function(f){return '<div class="hj-bar"><span>'+FAM[f][0]+'</span><span class="hj-tr"><i style="width:0;background:linear-gradient(90deg,#c9a45c,#e9d29a)"></i></span><em></em></div>';}).join('');
    var wa=$('wa');wa.hidden=!p.wa;if(p.wa)wa.href=p.wa;
    $('hint').hidden=false;$('badge').textContent='Aguardando o borrifo';$('pause').textContent='Pausar';
    lastFocus=document.activeElement;
    el.hidden=false;el.scrollTop=0;document.documentElement.style.overflow='hidden';
    requestAnimationFrame(function(){el.classList.add('on');});
    render(true);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
    $('x').focus({preventScroll:true});
    track('ver_jornada',{item_name:p.key||p.nome});
  }
  function close(){
    if(!el||el.hidden)return;
    cancelAnimationFrame(raf);raf=0;S.run=false;
    el.classList.remove('on');el.hidden=true;document.documentElement.style.overflow='';
    if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
  }
  window.HuitJornada={open:open,close:close};
})();
