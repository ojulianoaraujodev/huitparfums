/* Lista rápida do catálogo: visualização simples dos perfumes (com e sem estoque).
   O catálogo abre sempre na vitrine completa; a lista é uma opção (botão no topo ou link /?lista). */
(function(){
  var grid=document.getElementById('grid'),colecao=document.getElementById('colecao'),search=document.getElementById('search');
  if(!grid||!colecao||!search||typeof STOCK==='undefined')return;
  var tabs=colecao.querySelector('.tabs'),filters=document.getElementById('filters'),
      cards=[].slice.call(document.querySelectorAll('.product')),mode='full',showOut=true;
  var css=document.createElement('style');
  css.textContent='.vm{display:inline-flex;border:1px solid #d9cbb8;border-radius:999px;padding:3px;margin:0 0 18px;background:#fffdfa;gap:2px}'
  +'.vm button{border:0;background:transparent;color:#211b18;font:600 10px Montserrat,sans-serif;letter-spacing:1.2px;text-transform:uppercase;padding:10px 16px;border-radius:999px;cursor:pointer;min-height:38px}'
  +'.vm button.on{background:#211b18;color:#fff}.vm button:focus-visible,.lite button:focus-visible,.lite a:focus-visible{outline:2px solid #b18b5e;outline-offset:2px}'
  +'.lite{max-width:860px;margin:0 auto 30px}.lite[hidden]{display:none}'
  +'.lt{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:4px 0 6px;font-size:12px;color:#756b64}'
  +'.lt label{display:inline-flex;align-items:center;gap:7px;cursor:pointer;color:#211b18;font-weight:500}.lt input{width:auto}'
  +'.lt .cp{border:1px solid #d9cbb8;background:transparent;color:#211b18;font:600 10px Montserrat,sans-serif;letter-spacing:1px;text-transform:uppercase;padding:8px 12px;border-radius:999px;cursor:pointer}'
  +'.lite h3{font:500 24px "Cormorant Garamond",serif;margin:22px 0 4px;padding-bottom:6px;border-bottom:2px solid #b18b5e;color:#211b18}.lite h3 small{font:500 11px Montserrat,sans-serif;color:#756b64;letter-spacing:.5px;margin-left:8px}'
  +'.lr{display:grid;grid-template-columns:46px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid #eadfd2}'
  +'.lr img{width:46px;height:46px;object-fit:cover;border-radius:8px;background:#f1e9df;display:block}'
  +'.lr .ln{min-width:0;text-decoration:none;color:inherit;display:block}.lr .ln b{display:block;font:600 14px Montserrat,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lr .ln small{display:block;font-size:11px;color:#756b64;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.lr .lp{text-align:right;font-size:11px;color:#756b64;line-height:1.3}.lr .lp b{display:block;font:600 14px Montserrat,sans-serif;color:#211b18}.lr .lp em{font-style:normal;color:#2f7a4a;font-weight:600}'
  +'.lr .lw{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 14px;background:#211b18;color:#fff;text-decoration:none;font:600 10px Montserrat,sans-serif;letter-spacing:1.2px;text-transform:uppercase;border-radius:999px}.lr .lw:hover{background:#b18b5e}'
  +'.lr.out img{filter:grayscale(.7);opacity:.7}.lr.out .ln b{color:#756b64}.lr.out .lp em{color:#a23b2e}.lr.out .lw{background:transparent;color:#211b18;border:1px solid #b9ab9b}.lr.out .lw:hover{background:#f1e9df}'
  +'.lite .vz{padding:28px 10px;text-align:center;color:#756b64}'
  +'@media(max-width:520px){.lr{grid-template-columns:40px minmax(0,1fr) auto auto;gap:7px}.lr img{width:40px;height:40px}.lr .lw{min-height:34px;padding:0 11px;font-size:9.5px}.lr .ln b{font-size:13px}.lr .lp b{font-size:13px}}';
  document.head.appendChild(css);

  var vm=document.createElement('div');vm.className='vm';vm.setAttribute('role','group');vm.setAttribute('aria-label','Modo de visualização');
  vm.innerHTML='<button type="button" data-m="full" class="on" aria-pressed="true">Vitrine completa</button><button type="button" data-m="lite" aria-pressed="false">Lista rápida</button>';
  tabs.parentNode.insertBefore(vm,tabs);

  var lite=document.createElement('section');lite.className='lite';lite.id='lista-rapida';lite.hidden=true;lite.setAttribute('aria-label','Lista rápida de perfumes');
  lite.innerHTML='<div class="lt"><label><input type="checkbox" id="liteOut" checked> Mostrar também os sem estoque</label><button type="button" class="cp" id="liteCp">Copiar link da lista</button></div><div id="liteBody"></div>';
  grid.parentNode.insertBefore(lite,grid);
  var body=lite.querySelector('#liteBody');

  var brl=function(v){return 'R$ '+v.toFixed(2).replace('.',',')};
  var price=function(k){return (window.PROMO&&PROMO[k])||PRICE};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var wa=function(k,out){var m=out?'Olá! Quero ser avisado(a) quando o perfume Huit Parfums inspirado em '+k+' voltar ao estoque.':'Olá! Quero o perfume Huit Parfums inspirado em '+k+' ('+brl(price(k))+' no Pix). Pode me ajudar com o pedido?';
    return 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(m)};
  var items=cards.map(function(c){var a=c.querySelector('.ask'),k=a.dataset.product,im=c.querySelector('.photo img');
    return{k:k,orig:c.dataset.brand||'',g:c.dataset.g,href:a.getAttribute('href'),img:im?(im.getAttribute('src')||''):'',out:STOCK[k]===0,q:STOCK[k]||0,s:c.dataset.search||''}});

  function row(i){var st=i.out?((window.PRODUCING&&PRODUCING.has&&PRODUCING.has(i.k))?'Em produção':'Sem estoque'):'<em>'+i.q+' disponíve'+(i.q===1?'l':'is')+'</em>';
    return '<div class="lr'+(i.out?' out':'')+'"><a class="ln" href="'+esc(i.href)+'"><img loading="lazy" alt="" src="'+esc(i.img)+'"></a>'
      +'<a class="ln" href="'+esc(i.href)+'"><b>'+esc(i.k)+'</b><small>Inspirado em '+esc(i.orig)+'</small></a>'
      +'<span class="lp"><b>'+brl(price(i.k))+'</b>'+(i.out?'<em>'+st+'</em>':st)+'</span>'
      +'<a class="lw" target="_blank" rel="noopener" data-k="'+esc(i.k)+'" data-o="'+(i.out?1:0)+'" href="'+wa(i.k,i.out)+'">'+(i.out?'Avisar':'Pedir')+'</a></div>'}

  function render(){var q=search.value.toLocaleLowerCase('pt-BR').trim(),h='',total=0;
    [['f','Femininos'],['m','Masculinos']].forEach(function(G){
      var L=items.filter(function(i){return i.g===G[0]&&(showOut||!i.out)&&i.s.indexOf(q)>-1}).sort(function(a,b){return (a.out-b.out)||a.k.localeCompare(b.k,'pt-BR')});
      if(!L.length)return;total+=L.length;var d=L.filter(function(i){return !i.out}).length;
      h+='<h3>'+G[1]+'<small>'+d+' disponíve'+(d===1?'l':'is')+' · '+L.length+' na lista</small></h3>'+L.map(row).join('')});
    body.innerHTML=h||'<p class="vz">Nenhum perfume encontrado.</p>'}

  function setMode(m,scroll){mode=m;var l=m==='lite';
    grid.style.display=l?'none':'';tabs.style.display=l?'none':'';if(filters)filters.style.display=l?'none':'';lite.hidden=!l;
    [].forEach.call(vm.querySelectorAll('button'),function(b){var on=b.dataset.m===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    if(l){render();if(typeof track==='function')track('ver_lista_rapida',{});}
    if(scroll)colecao.scrollIntoView({behavior:'smooth'})}

  vm.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.m==='lite'){location.href='/lista/';return}setMode(b.dataset.m,false);
    try{history.replaceState(null,'',b.dataset.m==='lite'?'?lista':location.pathname+location.hash)}catch(x){}});
  search.addEventListener('input',function(){if(mode==='lite')render()});
  lite.querySelector('#liteOut').addEventListener('change',function(e){showOut=e.target.checked;render()});
  lite.querySelector('#liteCp').addEventListener('click',function(e){var u=location.origin+'/lista/',b=e.target;
    var ok=function(){b.textContent='Link copiado';setTimeout(function(){b.textContent='Copiar link da lista'},2200)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,function(){window.prompt('Copie o link:',u)});else window.prompt('Copie o link:',u)});
  body.addEventListener('click',function(e){var a=e.target.closest('a.lw');if(a&&typeof track==='function')track('generate_lead',{item_name:a.dataset.k,origem:a.dataset.o==='1'?'lista_aviso':'lista'})});
  document.querySelectorAll('a[href="#masculinos"],a[href="#femininos"]').forEach(function(a){a.addEventListener('click',function(){if(mode==='lite')setMode('full',false)},true)});
  window.addEventListener('hashchange',function(){if(mode==='lite'&&(location.hash==='#masculinos'||location.hash==='#femininos'))setMode('full',false)});
  if(/[?&]lista(=|&|$)/.test(location.search)||location.hash==='#lista')location.replace('/lista/');
})();
