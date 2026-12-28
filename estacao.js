/* Efeito da estação do ano (hemisfério sul), em duas partes:
   1. Abertura (uma vez por visita, ~4 s): o momento "grandioso" da estação.
      Verão: o sol se abre no canto com raios e uma chuva de faíscas douradas.
      Outono: uma rajada de vento atravessa a tela trazendo folhas.
      Inverno: uma nevasca rápida e geada surgindo nas bordas.
      Primavera: um redemoinho de pétalas sobe do canto.
   2. Ambiente (contínuo, discreto): partículas em camadas de profundidade,
      rajadas de vento de tempos em tempos e reação ao toque/mouse.
   Teste: ?estacao=verao|outono|inverno|primavera|off  e  ?intro=1 para rever a abertura. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function estacaoDe(d) {
    var md = (d.getMonth() + 1) * 100 + d.getDate();
    if (md >= 1221 || md < 320) return 'verao';
    if (md < 621) return 'outono';
    if (md < 922) return 'inverno';
    return 'primavera';
  }
  var q = (location.search.match(/[?&]estacao=([a-z]+)/) || [])[1];
  var est = q || estacaoDe(new Date());
  if (est === 'off' || !/^(verao|outono|inverno|primavera)$/.test(est)) return;
  document.documentElement.setAttribute('data-estacao', est);

  var forcarIntro = /[?&]intro=1/.test(location.search), introJaVista = false;
  try { introJaVista = sessionStorage.getItem('huit-intro-' + est) === '1'; } catch (e) {}
  var comIntro = forcarIntro || !introJaVista;
  try { sessionStorage.setItem('huit-intro-' + est, '1'); } catch (e) {}

  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var mobile = innerWidth < 700, F = mobile ? 0.55 : 1;

  var CORES = {
    outono: ['#c8742c', '#a8502a', '#d9a441', '#8c3b1f', '#b9862f', '#e0b04f'],
    primavera: ['#f3c1cf', '#eab0c2', '#f7d9e1', '#e9a3b8', '#fbe7ec'],
    inverno: ['#ffffff', '#eef4fa', '#dbe6f1'],
    verao: ['#fff1c9', '#f6dfa6', '#e8c27a', '#ffd98a']
  };
  var cores = CORES[est];
  var QTD = Math.round({ outono: 20, primavera: 24, inverno: 100, verao: 38 }[est] * F);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cor() { return cores[(Math.random() * cores.length) | 0]; }

  /* sprite de brilho pré-desenhado (bem mais leve que gradiente por partícula) */
  var brilho = document.createElement('canvas'); brilho.width = brilho.height = 64;
  (function () {
    var g = brilho.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,246,214,1)'); r.addColorStop(0.25, 'rgba(246,214,140,.75)');
    r.addColorStop(1, 'rgba(232,194,122,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  })();

  var P = [], X = [], T0 = 0, vento = 0, ventoAlvo = 0, proxRajada = 0, mx = -999, my = -999;

  /* ---------- partículas de ambiente ---------- */
  function novo(p, inicio) {
    p = p || {};
    p.z = rnd(0.45, 1.35);                 // profundidade: tamanho, velocidade e brilho
    p.x = rnd(0, W); p.c = cor();
    p.r = rnd(0, Math.PI * 2); p.vr = rnd(-0.02, 0.02); p.fase = rnd(0, 6.3);
    p.ox = 0; p.oy = 0;
    if (est === 'verao') {
      p.y = inicio ? rnd(0, H) : H + 20;
      p.s = rnd(1.6, 3.6) * p.z; p.vy = -rnd(0.12, 0.4) * p.z; p.vx = rnd(-0.12, 0.12);
    } else {
      p.y = inicio ? rnd(-H, H) : rnd(-60, -10);
      if (est === 'inverno') { p.cristal = Math.random() < 0.22; p.s = (p.cristal ? rnd(6, 11) : rnd(2.2, 4.8)) * p.z; p.vy = rnd(0.4, 1) * p.z; p.vx = rnd(-0.2, 0.2); }
      else if (est === 'outono') { p.s = rnd(7, 13) * p.z; p.vy = rnd(0.6, 1.3) * p.z; p.vx = rnd(-0.3, 0.4); }
      else { p.s = rnd(5, 9) * p.z; p.vy = rnd(0.5, 1.1) * p.z; p.vx = rnd(-0.2, 0.5); }
    }
    return p;
  }

  /* ---------- desenhos ---------- */
  function folha(p, a) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.fase)));
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.moveTo(0, -p.s);
    ctx.quadraticCurveTo(p.s * 0.9, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * 0.9, 0, 0, -p.s); ctx.fill();
    ctx.strokeStyle = 'rgba(70,30,10,.45)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(0, p.s * 1.25); ctx.stroke();
    ctx.restore();
  }
  function petala(p, a) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(p.fase)));
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
    ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s, -p.s * 0.6, 0, -p.s); ctx.fill();
    ctx.restore();
  }
  function floco(p, a) {
    if (p.cristal) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = a; ctx.strokeStyle = '#a9bfd6'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      for (var k = 0; k < 6; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -p.s);
        ctx.moveTo(0, -p.s * 0.55); ctx.lineTo(p.s * 0.28, -p.s * 0.8);
        ctx.moveTo(0, -p.s * 0.55); ctx.lineTo(-p.s * 0.28, -p.s * 0.8); ctx.stroke();
      }
      ctx.restore(); return;
    }
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    ctx.shadowColor = 'rgba(60,85,115,.6)'; ctx.shadowBlur = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  function luz(x, y, s, a) {
    ctx.globalAlpha = a; var d = s * 8; ctx.drawImage(brilho, x - d / 2, y - d / 2, d, d);
  }
  function estrela(x, y, s, a) {           // faísca de 4 pontas
    ctx.globalAlpha = a; ctx.fillStyle = '#fff4d6';
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    luz(x, y, s * 0.5, a * 0.8);
  }
  function desenhar(p, a) {
    if (est === 'verao') luz(p.x, p.y, p.s, a);
    else if (est === 'outono') folha(p, a);
    else if (est === 'primavera') petala(p, a);
    else floco(p, a);
  }

  /* ---------- sol (verão) e geada (inverno) ---------- */
  function sol(t, forca) {
    var sx = W * 0.88, sy = -H * 0.04, R = Math.max(W, H) * (0.55 + 0.35 * forca);
    var g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
    g.addColorStop(0, 'rgba(255,238,185,' + (0.8 * forca + 0.12) + ')');
    g.addColorStop(0.35, 'rgba(246,206,120,' + (0.35 * forca + 0.04) + ')');
    g.addColorStop(1, 'rgba(232,194,122,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.00004 + 0.4);
    var n = 18, L = R * (1.15 + 0.35 * forca), lg = 0.07 + 0.05 * forca;
    for (var i = 0; i < n; i++) {
      ctx.rotate(Math.PI * 2 / n);
      var a = (0.05 + 0.42 * forca) * (0.6 + 0.4 * Math.sin(t * 0.0008 + i * 1.7));
      var gr = ctx.createLinearGradient(0, 0, 0, L);
      gr.addColorStop(0, 'rgba(255,232,170,' + a + ')'); gr.addColorStop(1, 'rgba(255,232,170,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(-L * lg, L); ctx.lineTo(L * lg, L); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function geada(forca) {
    var R = Math.max(W, H) * (0.75 - 0.12 * forca);
    var g = ctx.createRadialGradient(W / 2, H / 2, R * 0.45, W / 2, H / 2, R);
    g.addColorStop(0, 'rgba(225,236,248,0)'); g.addColorStop(1, 'rgba(232,241,250,' + (0.85 * forca + 0.14) + ')');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  /* ---------- abertura ---------- */
  var DUR = 4200;
  function abertura() {
    var n = Math.round(150 * F), i, p;
    if (est === 'verao') {
      var sx = W * 0.88, sy = H * 0.02;
      for (i = 0; i < n; i++) {
        var ang = rnd(Math.PI * 0.45, Math.PI * 1.05), v = rnd(3, 13);
        X.push({ x: sx, y: sy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, s: rnd(1.5, 4.5), vida: rnd(1800, 3600), t: 0, estrela: Math.random() < 0.35 });
      }
    } else if (est === 'outono') {
      for (i = 0; i < n * 0.6; i++) { p = novo(null, true); p.x = rnd(-W * 0.9, -20); p.y = rnd(-H * 0.1, H * 0.9); p.vx = rnd(7, 13); p.vy = rnd(-0.5, 1.5); p.vr = rnd(-0.12, 0.12); p.extra = 1; X.push(p); }
      ventoAlvo = 3.2;
    } else if (est === 'inverno') {
      for (i = 0; i < n * 3.2; i++) { p = novo(null, true); p.x = rnd(-W * 0.8, W); p.y = rnd(-H * 1.4, 0); p.s *= rnd(1.1, 1.8); p.vx = rnd(3.5, 7.5); p.vy = rnd(5, 10); p.extra = 1; X.push(p); }
    } else {
      var cx = W * 0.08, cy = H * 1.02;
      for (i = 0; i < n * 0.7; i++) { p = novo(null, true); var a2 = rnd(-Math.PI * 0.5, -Math.PI * 0.12), v2 = rnd(5, 14); p.x = cx; p.y = cy; p.vx = Math.cos(a2) * v2; p.vy = Math.sin(a2) * v2; p.vr = rnd(-0.15, 0.15); p.extra = 1; p.gira = rnd(0.02, 0.05); X.push(p); }
    }
  }

  /* ---------- laço ---------- */
  var rodando = true, ult = 0, esperando = function () { return false; };
  function quadro(t) {
    if (!rodando) return;
    if (esperando()) { ult = t; requestAnimationFrame(quadro); return; }
    if (!T0) T0 = t;
    var dt = Math.min((t - ult) / 16.7 || 1, 3); ult = t;
    var k = comIntro ? Math.min((t - T0) / DUR, 1) : 1;           // 0 → 1 durante a abertura
    var forca = comIntro ? Math.pow(Math.max(0, 1 - k), 0.6) * Math.min(1, (t - T0) / 500) : 0;  // pico da abertura
    var amb = comIntro ? Math.min(1, 0.25 + k) : 1;                // ambiente entra aos poucos

    // rajadas de vento de tempos em tempos (outono e primavera)
    if ((est === 'outono' || est === 'primavera') && t > proxRajada) {
      proxRajada = t + rnd(9000, 16000);
      if (t - T0 > DUR) ventoAlvo = rnd(1.6, 2.8) * (Math.random() < 0.8 ? 1 : -1);
    }
    vento += (ventoAlvo - vento) * 0.02 * dt;
    ventoAlvo *= Math.pow(0.985, dt);

    ctx.clearRect(0, 0, W, H);
    if (est === 'verao') sol(t, forca);
    if (est === 'inverno') geada(forca);

    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.fase += 0.03 * dt;
      // reação ao mouse/toque: as partículas desviam
      var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 14400) { var f = (1 - d2 / 14400) * 2.2; var d = Math.sqrt(d2) || 1; p.ox += dx / d * f; p.oy += dy / d * f; }
      p.ox *= 0.92; p.oy *= 0.92;
      p.x += (p.vx + vento * p.z + p.ox * 0.15 + Math.sin(p.fase) * (est === 'verao' ? 0.15 : 0.6)) * dt;
      p.y += (p.vy + p.oy * 0.15) * dt;
      p.r += (p.vr + vento * 0.004) * dt;
      if (est === 'verao') { if (p.y < -30 || p.x < -40 || p.x > W + 40) novo(p); var tw = 0.45 + 0.45 * Math.sin(t * 0.002 + p.fase); desenhar(p, tw * amb * Math.min(1, p.z)); }
      else { if (p.y > H + 30 || p.x < -60 || p.x > W + 60) novo(p); desenhar(p, (est === 'inverno' ? 0.95 : 0.88) * amb * Math.min(1, 0.55 + p.z * 0.4)); }
    }

    // partículas da abertura
    for (var j = X.length - 1; j >= 0; j--) {
      var e = X[j];
      if (est === 'verao') {
        e.t += 16.7 * dt; var vida = 1 - e.t / e.vida;
        if (vida <= 0) { X.splice(j, 1); continue; }
        e.vx *= Math.pow(0.965, dt); e.vy = e.vy * Math.pow(0.965, dt) + 0.035 * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.estrela) estrela(e.x, e.y, e.s * 2.2, vida); else luz(e.x, e.y, e.s, vida);
      } else {
        e.fase += 0.05 * dt;
        if (e.gira) { var vx = e.vx; e.vx = vx * Math.cos(e.gira * dt) - e.vy * Math.sin(e.gira * dt) * 0.25; }
        e.vx += ((e.extra && est === 'outono' ? 1.5 : 0.3) - e.vx) * 0.012 * dt;
        e.vy += ((est === 'inverno' ? 1.2 : 0.9) - e.vy) * 0.02 * dt;
        e.x += (e.vx + Math.sin(e.fase) * 0.8) * dt; e.y += e.vy * dt; e.r += e.vr * dt * 2;
        var sai = e.y > H + 40 || e.x > W + 60 || e.y < -H * 1.2;
        var desv = (t - T0) > DUR + 1500 ? Math.max(0, 1 - (t - T0 - DUR - 1500) / 1500) : 1;
        if (sai || desv <= 0) { X.splice(j, 1); continue; }
        desenhar(e, 0.92 * desv);
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  }

  function tam() {
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function iniciar() {
    document.body.appendChild(cv);
    tam();
    for (var i = 0; i < QTD; i++) P.push(novo(null, true));
    var html = document.documentElement;
    if (comIntro && html.classList.contains('loading')) {
      // espera a tela de abertura do site sair para o efeito aparecer por inteiro
      var adiada = true, ini = function () { if (!adiada) return; adiada = false; T0 = 0; abertura(); };
      new MutationObserver(function (m, o) { if (!html.classList.contains('loading')) { o.disconnect(); setTimeout(ini, 150); } }).observe(html, { attributes: true, attributeFilter: ['class'] });
      setTimeout(ini, 4000);
      esperando = function () { return adiada; };
    } else if (comIntro) abertura();
    requestAnimationFrame(quadro);
    addEventListener('resize', tam);
    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener('pointerdown', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener('pointerleave', function () { mx = my = -999; });
    document.addEventListener('visibilitychange', function () {
      rodando = !document.hidden;
      if (rodando) { ult = performance.now(); requestAnimationFrame(quadro); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
