/* Huit Parfums: pausa animações CSS fora da tela e com a aba oculta (sem remover nenhum efeito) */
(function(){
  if(!('IntersectionObserver' in window))return;
  var css=document.createElement('style');
  css.textContent='.pz,.pz *,.pz *::before,.pz *::after,html.pzh *,html.pzh *::before,html.pzh *::after{animation-play-state:paused!important}';
  document.head.appendChild(css);
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){e.target.classList.toggle('pz',!e.isIntersecting)});
  },{rootMargin:'120px 0px'});
  var seen=new WeakSet();
  function watch(){
    document.querySelectorAll('#vitrine,.promo-bar,.marquee,.qz-cta,.product,.hero,footer,[class*="jn"],.jornada').forEach(function(el){
      if(!seen.has(el)){seen.add(el);io.observe(el)}
    });
  }
  watch();
  var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(watch,300)}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',function(){document.documentElement.classList.toggle('pzh',document.hidden)});
})();
