// Página de cada perfume: preço, estoque, WhatsApp e dados para o Google (lidos do dados.js)
(function(){
  var H=window.HUIT;if(!H)return;
  var k=H.key;
  var temDados=typeof STOCK!=='undefined';
  var out=temDados&&STOCK[k]===0;
  var producing=temDados&&PRODUCING.has(k);
  var preco=temDados?(PROMO[k]||PRICE):null;
  var brl=function(v){return 'R$ '+v.toFixed(2).replace('.',',');};
  var $=function(id){return document.getElementById(id);};
  function precoHTML(k){var pr=(typeof PROMO!=='undefined'&&PROMO[k])||PRICE;
    return '<span class="pr1"><s>'+brl(ORIGINAL)+'</s><strong>'+brl(pr)+'</strong></span><span class="pix">no Pix pelo WhatsApp</span>'+((typeof MOSTRAR_LOJA!=='undefined'&&MOSTRAR_LOJA&&typeof LOJA_LINKS!=='undefined'&&LOJA_LINKS[k])?'<span class="site">ou '+brl(PRECO_LOJA)+' no site em até 5x sem juros</span>':'');}
  function track(n,p){try{if(typeof gtag==='function')gtag('event',n,p);}catch(e){}}

  if(temDados){
    if(out){
      $('pImgBox').classList.add('out');
      var b=$('pBand');b.hidden=false;
      b.innerHTML=producing?'Em produção<small>Disponível em breve</small>':'Sem estoque<small>Em breve de volta</small>';
      if(producing)b.classList.add('prod');
    }else{
      var q=STOCK[k];
      $('pPrice').innerHTML=precoHTML(k)+(q>0?'<span class="qty">('+q+' em estoque)</span>':'')+(AVISO_PRECO?'<span class="aviso">'+AVISO_PRECO+'</span>':'');
      if(q>0&&q<=2)$('pPrice').insertAdjacentHTML('beforeend','<span class="lastt">'+(q===1?'Última unidade':'Últimas unidades')+'</span>');
      if(q>0&&window.HuitKit){var kb=HuitKit.wideButton(k,H.nome||k,H.img||'');var ref=$('pLoja')||$('pWa');ref.after(kb);HuitKit.render();}
      if(q>0&&typeof LOJA!=='undefined'){var dl=typeof MOSTRAR_LOJA!=='undefined'&&MOSTRAR_LOJA&&typeof LOJA_LINKS!=='undefined'&&LOJA_LINKS[k];var lj=$('pLoja');lj.href=dl?LOJA+LOJA_LINKS[k]:LOJA;lj.hidden=false;
        lj.addEventListener('click',function(){track('ir_para_loja',{item_name:k,origem:'pagina'});});}
    }
  }

  var msg=out?'Olá! Quero ser avisado(a) quando o perfume Huit Parfums inspirado em '+k+' voltar ao estoque.'
    :'Olá! Quero o perfume Huit Parfums inspirado em '+k+' ('+brl(preco||PRICE)+' no Pix). Pode me ajudar com o pedido?';
  var wa=$('pWa');wa.href='https://wa.me/555191128040?text='+encodeURIComponent(msg);
  wa.textContent=out?'Avisar quando chegar':'Comprar pelo WhatsApp';

  track('view_item',{item_name:k,item_category:H.genero,value:preco||0,currency:'BRL',pagina:'perfume'});
  wa.addEventListener('click',function(){track(out?'avisar_quando_chegar':'generate_lead',{item_name:k,value:preco||0,currency:'BRL'});});

  // dados estruturados de produto (preço visível na página)
  try{var ld={"@context":"https://schema.org","@type":"Product","name":"Perfume Inspirado em "+(H.nome||k),"brand":{"@type":"Brand","name":"Huit Parfums"},"category":"Perfume "+(H.genero||""),"description":"Perfume Huit Parfums inspirado em "+(H.nome||k)+". Eau de Parfum 50ml.","image":H.img?location.origin+H.img:undefined,
    "offers":{"@type":"Offer","price":String((typeof PROMO!=='undefined'&&PROMO[k])||PRICE),"priceCurrency":"BRL","availability":out?"https://schema.org/OutOfStock":"https://schema.org/InStock","url":location.href,"seller":{"@type":"Organization","name":"Huit Parfums"}}};
    var sc=document.createElement('script');sc.type='application/ld+json';sc.textContent=JSON.stringify(ld);document.head.appendChild(sc);}catch(e){}
})();

// Jornada na pele: botão logo abaixo do nome, abre a evolução da fragrância (jornada.js)
(function(){
  var H=window.HUIT,orig=document.querySelector('.pinfo .orig'),pyr=document.querySelectorAll('.pinfo .pyr li span');
  if(!H||!orig||pyr.length<3)return;
  var css=document.createElement('style');
  css.textContent='.pjor{display:inline-flex;align-items:center;gap:8px;margin:-6px 0 18px;padding:10px 18px;min-height:44px;border:1px solid #b18b5e;border-radius:999px;background:#211b18;color:#f3e3c3;font:700 11px/1 Montserrat,Arial,sans-serif;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;transition:background .2s,color .2s}.pjor svg{width:15px;height:15px;color:#d9b77c}.pjor:hover{background:#b18b5e;color:#fff}.pjor:hover svg{color:#fff}';
  document.head.appendChild(css);
  var b=document.createElement('button');b.type='button';b.className='pjor';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>Ver a evolução na pele';
  orig.after(b);
  function fact(label){var r='';document.querySelectorAll('.pinfo .fact').forEach(function(f){var s=f.querySelector('span');if(s&&s.textContent.trim()===label)r=f.querySelector('strong').textContent;});return r;}
  function abrir(){
    var img=document.querySelector('#pImgBox img'),wa=document.getElementById('pWa'),out=typeof STOCK!=='undefined'&&STOCK[H.key]===0;
    window.HuitJornada.open({key:H.key,nome:H.nome||H.key,marca:H.marca,img:img?img.src:H.img,t:pyr[0].textContent,c:pyr[1].textContent,b:pyr[2].textContent,
      int:fact('Intensidade'),doce:(fact('Doçura').match(/●/g)||[]).length,wa:(!out&&wa&&/^https:\/\/wa\.me\//.test(wa.href))?wa.href:''});
  }
  b.addEventListener('click',function(){
    if(window.HuitJornada){abrir();return;}
    var s=document.createElement('script');s.src='/jornada.js';s.onload=abrir;document.head.appendChild(s);
  });
})();
