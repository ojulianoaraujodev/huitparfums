/* Huit Parfums · Monte seu kit (sacola enviada pelo WhatsApp) */
(function(){
  var WA='555191128040', KEY='huitKit', FREE=3;
  function track(n,p){try{if(typeof gtag==='function')gtag('event',n,p);}catch(e){}}
  function stock(k){return (typeof STOCK!=='undefined'&&k in STOCK)?STOCK[k]:99;}
  var items=[];
  try{items=JSON.parse(localStorage.getItem(KEY)||'[]').filter(function(i){return i&&i.k&&stock(i.k)>0;});}catch(e){items=[];}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(items));}catch(e){}render();document.dispatchEvent(new CustomEvent('kitchange'));}
  function find(k){for(var i=0;i<items.length;i++)if(items[i].k===k)return items[i];return null;}
  function total(){return items.reduce(function(s,i){return s+i.q;},0);}
  function unit(k){return (typeof PROMO!=='undefined'&&PROMO[k])||(typeof PRICE!=='undefined'?PRICE:0);}
  function valor(){return items.reduce(function(s,i){return s+i.q*unit(i.k);},0);}
  function brl(v){return 'R$ '+v.toFixed(2).replace('.',',');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  var css=`
.kit-fab{position:fixed;right:18px;bottom:18px;z-index:60;width:62px;height:62px;border-radius:50%;border:0;background:#14100e;color:#e8cf9c;box-shadow:0 10px 30px rgba(20,16,14,.35);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:scale(0);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.kit-fab.show{transform:scale(1)}.kit-fab svg{width:26px;height:26px}
.kit-fab .n{position:absolute;top:-2px;right:-2px;min-width:24px;height:24px;border-radius:12px;background:#b18b5e;color:#fff;font:700 12px/24px Montserrat;padding:0 6px;text-align:center;border:2px solid #fffaf4}
.kit-fab.bump{animation:kitBump .5s}
@keyframes kitBump{40%{transform:scale(1.18)}}
.kit-ov{position:fixed;inset:0;z-index:70;background:rgba(20,16,14,.5);opacity:0;pointer-events:none;transition:opacity .35s;backdrop-filter:blur(2px)}
.kit-ov.open{opacity:1;pointer-events:auto}
.kit-pn{position:fixed;top:0;right:0;bottom:0;z-index:71;width:min(420px,100%);background:#fffaf4;display:flex;flex-direction:column;transform:translateX(105%);transition:transform .5s cubic-bezier(.19,1,.22,1);box-shadow:-20px 0 50px rgba(20,16,14,.25)}
.kit-pn.open{transform:none}
.kit-hd{display:flex;align-items:center;justify-content:space-between;padding:22px 22px 16px;border-bottom:1px solid #eadfd2}
.kit-hd h3{font:700 28px 'Cormorant Garamond',serif;color:#14100e;margin:0}
.kit-hd small{display:block;font:600 9px Montserrat;letter-spacing:2px;text-transform:uppercase;color:#b18b5e;margin-bottom:2px}
.kit-x{border:0;background:none;font:300 30px/1 Montserrat;color:#14100e;cursor:pointer;width:40px;height:40px}
.kit-pg{padding:16px 22px;background:#14100e;color:#e8cf9c;font:500 12px/1.4 Montserrat;letter-spacing:.5px}
.kit-pg b{color:#fff}.kit-bar{height:4px;background:#3a302a;margin-top:10px;overflow:hidden}
.kit-bar i{display:block;height:100%;background:linear-gradient(90deg,#9a7444,#e8cf9c);transition:width .6s cubic-bezier(.19,1,.22,1)}
.kit-cup{display:inline-block;margin-top:6px;border:1px dashed #e8cf9c;padding:2px 8px;font-weight:700;letter-spacing:1.5px;color:#fff}
.kit-ls{flex:1;overflow:auto;padding:8px 22px}
.kit-it{display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid #eee3d7;animation:kitIn .45s cubic-bezier(.19,1,.22,1)}
@keyframes kitIn{from{opacity:0;transform:translateX(30px)}}
.kit-it img{width:62px;height:62px;object-fit:cover;background:#211b18;flex:none}
.kit-it .t{flex:1;min-width:0}.kit-it .t small{font:600 8.5px Montserrat;letter-spacing:1.8px;text-transform:uppercase;color:#b18b5e}
.kit-it .t div{font:700 19px/1.15 'Cormorant Garamond',serif;color:#14100e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kit-q{display:flex;align-items:center;border:1px solid #d9cbbb;margin-top:6px;width:max-content}
.kit-q button{width:30px;height:28px;border:0;background:none;font:500 16px Montserrat;color:#14100e;cursor:pointer}
.kit-q button:disabled{opacity:.3;cursor:default}.kit-q span{min-width:24px;text-align:center;font:600 12px Montserrat}
.kit-rm{border:0;background:none;color:#8b7f76;font:500 10px Montserrat;letter-spacing:1px;text-transform:uppercase;cursor:pointer;text-decoration:underline;align-self:flex-start;margin-top:4px}
.kit-empty{text-align:center;padding:50px 10px;color:#6b5f56;font:400 13px/1.6 Montserrat}
.kit-empty b{display:block;font:700 24px 'Cormorant Garamond',serif;color:#14100e;margin-bottom:6px}
.kit-ft{padding:16px 22px 22px;border-top:1px solid #eadfd2}
.kit-tot{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}.kit-tot span{font:600 10px Montserrat;letter-spacing:1.8px;text-transform:uppercase;color:#6b5f56}.kit-tot b{font:700 30px/1 'Cormorant Garamond',serif;color:#14100e}
.kit-it .t .pv{font:600 11px Montserrat;color:#6b5f56;margin-top:2px}
.kit-send{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:52px;border:0;background:#1f8f4e;color:#fff;font:700 11px Montserrat;letter-spacing:1.8px;text-transform:uppercase;cursor:pointer;text-decoration:none}
.kit-send:hover{background:#18763f}.kit-send svg{width:18px;height:18px}
.kit-send[aria-disabled=true]{background:#b9b0a6;pointer-events:none}
.kit-note{font:400 10.5px/1.5 Montserrat;color:#8b7f76;text-align:center;margin-top:10px}
.kit-add{position:absolute;right:10px;bottom:10px;z-index:3;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,250,244,.95);color:#14100e;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(20,16,14,.25);transition:transform .3s cubic-bezier(.34,1.56,.64,1),background .25s,color .25s}
.kit-add:hover{transform:scale(1.1)}.kit-add svg{width:20px;height:20px}
.kit-add.on{background:#b18b5e;color:#fff}
.kit-add .ck{display:none}.kit-add.on .ck{display:block}.kit-add.on .pl{display:none}
.kit-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:50px;margin-top:10px;border:1px solid #14100e;background:transparent;color:#14100e;font:700 11px Montserrat;letter-spacing:1.8px;text-transform:uppercase;cursor:pointer;transition:background .25s,color .25s}
.kit-btn:hover,.kit-btn.on{background:#14100e;color:#e8cf9c}.kit-btn svg{width:17px;height:17px}
.kit-toast{position:fixed;left:50%;bottom:96px;z-index:80;transform:translate(-50%,20px);opacity:0;background:#14100e;color:#fff;font:500 12px Montserrat;padding:12px 18px;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:all .4s cubic-bezier(.19,1,.22,1);pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
.kit-toast.show{opacity:1;transform:translate(-50%,0)}.kit-toast b{color:#e8cf9c}
@media(max-width:700px){.kit-fab{right:14px;bottom:14px;width:56px;height:56px}.kit-add{width:38px;height:38px;right:8px;bottom:8px}.kit-add svg{width:18px;height:18px}}
@media(prefers-reduced-motion:reduce){.kit-fab,.kit-pn,.kit-it,.kit-toast{transition:none;animation:none}}
`;
  var BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';
  var PLUS='<svg class="pl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M12 11.5v6M9 14.5h6"/></svg><svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var WAI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2m4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3"/></svg>';

  var fab,ov,pn,toastEl,tt;
  function build(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    fab=document.createElement('button');fab.className='kit-fab';fab.type='button';fab.setAttribute('aria-label','Abrir meu kit');fab.innerHTML=BAG+'<span class="n">0</span>';
    ov=document.createElement('div');ov.className='kit-ov';
    pn=document.createElement('aside');pn.className='kit-pn';pn.setAttribute('aria-label','Meu kit');pn.setAttribute('role','dialog');
    toastEl=document.createElement('div');toastEl.className='kit-toast';toastEl.setAttribute('role','status');
    document.body.append(fab,ov,pn,toastEl);
    fab.addEventListener('click',open);ov.addEventListener('click',close);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pn.classList.contains('open'))close();});
    pn.addEventListener('click',function(e){
      var b=e.target.closest('button,a');if(!b)return;
      var k=b.dataset.k;
      if(b.classList.contains('kit-x'))close();
      else if(b.dataset.a==='+'){var i=find(k);if(i&&i.q<stock(k)){i.q++;save();}}
      else if(b.dataset.a==='-'){var j=find(k);if(j){j.q--;if(j.q<1)items.splice(items.indexOf(j),1);save();}}
      else if(b.dataset.a==='rm'){items=items.filter(function(i){return i.k!==k;});save();}
      else if(b.classList.contains('kit-send')){track('kit_whatsapp',{itens:total()});}
      else if(b.dataset.a==='ver'){close();}
    });
    render();
  }
  function msg(){
    var l=items.map(function(i){return '• '+i.q+'x Inspirado em '+i.n;}).join('\n'),t=total();
    return 'Olá! Montei meu kit no catálogo da Huit Parfums:\n\n'+l+'\n\nTotal: '+t+(t>1?' frascos':' frasco')+' = '+brl(valor())+' no Pix'+(t>=FREE?' + frete grátis (cupom FRETE)':'')+'.\nPode me ajudar a finalizar o pedido?';
  }
  function render(){
    if(!pn)return;
    var t=total(),falta=Math.max(0,FREE-t);
    fab.querySelector('.n').textContent=t;fab.classList.toggle('show',t>0);
    var head='<div class="kit-hd"><div><small>Huit Parfums</small><h3>Meu kit</h3></div><button class="kit-x" type="button" aria-label="Fechar">×</button></div>';
    var pg='<div class="kit-pg">'+(falta>0?'Falta <b>'+falta+(falta>1?' frascos':' frasco')+'</b> para você ganhar <b>frete grátis</b> para todo o Brasil.':'<b>Frete grátis liberado!</b> Use o cupom <span class="kit-cup">FRETE</span>')+'<div class="kit-bar"><i style="width:'+Math.min(100,t/FREE*100)+'%"></i></div></div>';
    var ls=items.length?items.map(function(i){var mx=stock(i.k);return '<div class="kit-it"><img src="'+esc(i.img||'/img/huit-sem-foto.svg')+'" alt=""><div class="t"><small>Inspirado em</small><div>'+esc(i.n)+'</div><div class="pv">'+brl(unit(i.k))+' no Pix</div><div class="kit-q"><button type="button" data-a="-" data-k="'+esc(i.k)+'" aria-label="Diminuir">−</button><span>'+i.q+'</span><button type="button" data-a="+" data-k="'+esc(i.k)+'" aria-label="Aumentar"'+(i.q>=mx?' disabled':'')+'>+</button></div></div><button class="kit-rm" type="button" data-a="rm" data-k="'+esc(i.k)+'">Remover</button></div>';}).join(''):'<div class="kit-empty"><b>Seu kit está vazio</b>Toque na sacolinha das fotos para adicionar perfumes. A partir de 3 frascos o frete é grátis.</div>';
    var ft='<div class="kit-ft">'+(t?'<div class="kit-tot"><span>Total no Pix</span><b>'+brl(valor())+'</b></div>':'')+'<a class="kit-send" target="_blank" rel="noopener" aria-disabled="'+(t?'false':'true')+'" href="https://wa.me/'+WA+'?text='+encodeURIComponent(msg())+'">'+WAI+'Enviar pedido pelo WhatsApp</a><div class="kit-note">Pagamento no Pix. Você confirma a entrega direto com a gente.</div></div>';
    pn.innerHTML=head+pg+'<div class="kit-ls">'+ls+'</div>'+ft;
    document.querySelectorAll('[data-kit]').forEach(function(b){var on=!!find(b.dataset.kit);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
      if(b.classList.contains('kit-btn'))b.lastChild.textContent=on?'No seu kit':'Adicionar ao kit';});
  }
  function open(){pn.classList.add('open');ov.classList.add('open');track('kit_aberto',{itens:total()});}
  function close(){pn.classList.remove('open');ov.classList.remove('open');}
  function toast(h){toastEl.innerHTML=h;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('show');},2600);}
  function toggle(k,n,img){
    if(stock(k)<=0)return;
    var i=find(k);
    if(i){items.splice(items.indexOf(i),1);save();toast('Removido do kit');return;}
    items.push({k:k,n:n,img:img,q:1});save();
    fab.classList.remove('bump');void fab.offsetWidth;fab.classList.add('bump');
    var t=total();
    toast(t>=FREE?'<b>Frete grátis liberado!</b> Cupom FRETE':'Adicionado! Falta <b>'+(FREE-t)+(FREE-t>1?' frascos':' frasco')+'</b> para o frete grátis');
    track('add_to_cart',{item_name:k,itens:t});
  }
  // botão de sacolinha sobre uma foto (catálogo)
  function addButton(photo,k,n,img){
    if(stock(k)<=0||photo.querySelector('.kit-add'))return;
    var b=document.createElement('button');b.type='button';b.className='kit-add';b.dataset.kit=k;b.setAttribute('aria-label','Adicionar '+n+' ao kit');b.innerHTML=PLUS;
    b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();toggle(k,n,img);});
    photo.appendChild(b);render();
  }
  // botão largo (modal e página do perfume)
  function wideButton(k,n,img){
    var b=document.createElement('button');b.type='button';b.className='kit-btn';b.dataset.kit=k;b.innerHTML=BAG+'<span>Adicionar ao kit</span>';
    b.addEventListener('click',function(){toggle(b.dataset.kit,b.dataset.n,b.dataset.img);});
    b.dataset.n=n;b.dataset.img=img||'';return b;
  }
  window.HuitKit={toggle:toggle,addButton:addButton,wideButton:wideButton,render:render,open:open,has:function(k){return !!find(k);},inStock:function(k){return stock(k)>0;}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
