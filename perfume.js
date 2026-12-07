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
