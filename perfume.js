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

  if(temDados){
    if(out){
      $('pImgBox').classList.add('out');
      var b=$('pBand');b.hidden=false;
      b.innerHTML=producing?'Em produção<small>Disponível em breve</small>':'Sem estoque<small>Em breve de volta</small>';
      if(producing)b.classList.add('prod');
    }else{
      var q=STOCK[k];
      $('pPrice').innerHTML='<s>'+brl(ORIGINAL)+'</s><strong>'+brl(preco)+'</strong>'+
        (q>0?'<span class="qty">('+q+' em estoque)</span>':'')+(PROMO[k]?'<span class="off">Promoção</span>':'');
    }
  }

  var msg=out?'Olá! Quero ser avisado(a) quando o perfume Huit Parfums inspirado em '+k+' voltar ao estoque.'
    :'Olá! Tenho interesse no perfume Huit Parfums inspirado em '+k+(preco?' ('+brl(preco)+(PROMO[k]?', promoção':'')+')':'')+'. Pode me passar mais informações?';
  var wa=$('pWa');wa.href='https://wa.me/555191128040?text='+encodeURIComponent(msg);
  wa.textContent=out?'Avisar quando chegar':'Pedir pelo WhatsApp';

  function track(n,p){try{if(typeof gtag==='function')gtag('event',n,p);}catch(e){}}
  track('view_item',{item_name:k,item_category:H.genero,value:preco||0,currency:'BRL',pagina:'perfume'});
  wa.addEventListener('click',function(){track(out?'avisar_quando_chegar':'generate_lead',{item_name:k,value:preco||0,currency:'BRL'});});

  // Dados estruturados de produto (marca sempre Huit Parfums)
  if(preco){
    var ld={"@context":"https://schema.org","@type":"Product",
      "name":"Huit Parfums inspirado em "+H.nome,
      "description":H.desc+" Fragrância própria Huit Parfums inspirada em "+H.nome+" ("+H.marca+"). Eau de Parfum 50ml.",
      "image":[H.img],"brand":{"@type":"Brand","name":"Huit Parfums"},
      "category":"Perfume "+H.genero.toLowerCase(),
      "offers":{"@type":"Offer","url":H.url,"priceCurrency":"BRL","price":preco.toFixed(2),
        "availability":out?"https://schema.org/OutOfStock":"https://schema.org/InStock",
        "itemCondition":"https://schema.org/NewCondition"}};
    var s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(ld);
    document.head.appendChild(s);
  }
})();
