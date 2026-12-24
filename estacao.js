/* Efeito da estação do ano (hemisfério sul).
   Verão: partículas douradas de luz | Outono: folhas caindo
   Inverno: flocos de frio | Primavera: pétalas.
   Teste: adicione ?estacao=verao|outono|inverno|primavera|off ao endereço. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function estacaoDe(d) {
    var m = d.getMonth() + 1, dia = d.getDate(), md = m * 100 + dia;
    if (md >= 1221 || md < 320) return 'verao';
    if (md < 621) return 'outono';
    if (md < 922) return 'inverno';
    return 'primavera';
  }
  var q = (location.search.match(/[?&]estacao=([a-z]+)/) || [])[1];
  var est = q || estacaoDe(new Date());
  if (est === 'off' || !/^(verao|outono|inverno|primavera)$/.test(est)) return;
  document.documentElement.setAttribute('data-estacao', est);

  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var mobile = innerWidth < 700;

  var CORES = {
    outono: ['#c8742c', '#a8502a', '#d9a441', '#8c3b1f', '#b9862f'],
    primavera: ['#f3c1cf', '#eab0c2', '#f7d9e1', '#e9a3b8'],
    inverno: ['#ffffff', '#e3ecf5', '#cfdce9'],
    verao: ['#f6dfa6', '#e8c27a', '#fff1c9', '#d9a95a']
  };
  var QTD = { outono: 16, primavera: 18, inverno: 52, verao: 30 }[est];
  if (mobile) QTD = Math.round(QTD * 0.55);
  var cores = CORES[est], P = [];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function novo(p, inicio) {
    p = p || {};
    p.x = rnd(0, W);
    p.c = cores[(Math.random() * cores.length) | 0];
    p.r = rnd(0, Math.PI * 2);
    p.vr = rnd(-0.02, 0.02);
    p.fase = rnd(0, Math.PI * 2);
    if (est === 'verao') {
      p.y = inicio ? rnd(0, H) : H + 10;
      p.s = rnd(1.2, 3.2); p.vy = rnd(-0.35, -0.12); p.vx = rnd(-0.15, 0.15);
    } else {
      p.y = inicio ? rnd(-H, H) : rnd(-60, -10);
      if (est === 'inverno') { p.cristal = Math.random() < 0.25; p.s = p.cristal ? rnd(5, 9) : rnd(2, 4.4); p.vy = rnd(0.35, 0.9); p.vx = rnd(-0.2, 0.2); }
      else if (est === 'outono') { p.s = rnd(7, 13); p.vy = rnd(0.6, 1.3); p.vx = rnd(-0.3, 0.4); }
      else { p.s = rnd(5, 9); p.vy = rnd(0.5, 1.1); p.vx = rnd(-0.2, 0.5); }
    }
    return p;
  }
  function tam() {
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function folha(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.fase)));
    ctx.fillStyle = p.c; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -p.s);
    ctx.quadraticCurveTo(p.s * 0.9, 0, 0, p.s);
    ctx.quadraticCurveTo(-p.s * 0.9, 0, 0, -p.s); ctx.fill();
    ctx.strokeStyle = 'rgba(70,30,10,.45)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(0, p.s * 1.25); ctx.stroke();
    ctx.restore();
  }
  function petala(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(p.fase)));
    ctx.fillStyle = p.c; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function floco(p) {
    if (p.cristal) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = 0.95; ctx.strokeStyle = '#a9bfd6'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(60,85,115,.45)'; ctx.shadowBlur = 3;
      for (var k = 0; k < 6; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -p.s);
        ctx.moveTo(0, -p.s * 0.55); ctx.lineTo(p.s * 0.28, -p.s * 0.8);
        ctx.moveTo(0, -p.s * 0.55); ctx.lineTo(-p.s * 0.28, -p.s * 0.8); ctx.stroke();
      }
      ctx.restore(); ctx.shadowBlur = 0; return;
    }
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = p.c;
    ctx.shadowColor = 'rgba(60,85,115,.7)'; ctx.shadowBlur = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  function luz(p, t) {
    var a = 0.45 + 0.45 * Math.sin(t * 0.002 + p.fase);
    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4);
    g.addColorStop(0, p.c); g.addColorStop(1, 'rgba(232,194,122,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 4, 0, Math.PI * 2); ctx.fill();
  }

  var rodando = true, ult = 0;
  function quadro(t) {
    if (!rodando) return;
    var dt = Math.min((t - ult) / 16.7 || 1, 3); ult = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.fase += 0.03 * dt;
      p.x += (p.vx + Math.sin(p.fase) * (est === 'verao' ? 0.15 : 0.6)) * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      if (est === 'verao') { if (p.y < -20) novo(p); luz(p, t); }
      else {
        if (p.y > H + 30 || p.x < -40 || p.x > W + 40) novo(p);
        if (est === 'outono') folha(p); else if (est === 'primavera') petala(p); else floco(p);
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  }

  function iniciar() {
    document.body.appendChild(cv);
    tam();
    for (var i = 0; i < QTD; i++) P.push(novo(null, true));
    requestAnimationFrame(quadro);
    addEventListener('resize', tam);
    document.addEventListener('visibilitychange', function () {
      rodando = !document.hidden;
      if (rodando) { ult = performance.now(); requestAnimationFrame(quadro); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
