/* Efeito da estação do ano (hemisfério sul), em duas partes:
   1. Abertura (uma vez por visita, ~4 s): o momento "grandioso" da estação.
      Verão: o sol se abre no canto com raios e uma chuva de faíscas douradas.
      Outono: uma rajada de vento atravessa a tela trazendo folhas.
      Inverno: uma nevasca rápida e geada surgindo nas bordas.
      Primavera: um redemoinho de pétalas sobe do canto.
   2. Ambiente (contínuo): partículas em camadas de profundidade; no verão os raios
      de sol ficam sempre ligados e giram com a rolagem; neve, folhas e pétalas
      se acumulam no rodapé da tela (rajadas levantam folhas/pétalas do chão);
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
  cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:40';
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var mobile = innerWidth < 700, F = mobile ? 0.55 : 1;

  var CORES = {
    outono: ['#c8742c', '#a8502a', '#d9a441', '#8c3b1f', '#b9862f', '#e0b04f'],
    primavera: ['#f3c1cf', '#eab0c2', '#f7d9e1', '#e9a3b8', '#fbe7ec', '#f9d77e', '#c9b3ec', '#f4a38c', '#b9dcf2', '#fbf7f0', '#f58fb1', '#d6efb8'],
    inverno: ['#ffffff', '#eef4fa', '#dbe6f1'],
    verao: ['#fff1c9', '#f6dfa6', '#e8c27a', '#ffd98a']
  };
  var cores = CORES[est];
  var QTD = Math.round({ outono: 30, primavera: 34, inverno: 100, verao: 38 }[est] * F);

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
      else if (est === 'outono') { p.bordo = Math.random() < 0.5; if (p.bordo) p.c = ['#c0392b', '#d35400', '#e67e22', '#b03a2e', '#e0a030', '#a93226'][(Math.random() * 6) | 0]; p.s = (p.bordo ? rnd(8, 14) : rnd(7, 13)) * p.z; p.vy = rnd(0.6, 1.3) * p.z; p.vx = rnd(-0.3, 0.4); }
      else { p.flor = Math.random() < 0.2; p.s = (p.flor ? rnd(7, 11) : rnd(5, 9)) * p.z; p.vy = rnd(0.5, 1.1) * p.z; p.vx = rnd(-0.2, 0.5); p.miolo = Math.random() < 0.75 ? '#f2c230' : '#f0a23a'; p.cf = ['#ffffff', '#ffffff', '#fff3f7', '#f8e9ff', '#fff8dc'][(Math.random() * 5) | 0]; }
    }
    return p;
  }

  /* ---------- desenhos ---------- */
  /* folha de bordo (maple), como a da bandeira do Canadá */
  var BORDO = (function () {
    var d = [[0, -1], [0.13, -0.7], [0.3, -0.79], [0.25, -0.38], [0.52, -0.62], [0.58, -0.47], [0.85, -0.53], [0.74, -0.29], [0.93, -0.2], [0.53, 0.1], [0.61, 0.29], [0.08, 0.21], [0.045, 0.24], [0.045, 0.78]];
    var pts = d.concat(d.slice().reverse().map(function (q) { return [-q[0], q[1]]; }));
    return pts;
  })();
  function bordo(p, a) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.scale(0.55 + 0.45 * Math.abs(Math.sin(p.fase)), 1);
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    ctx.beginPath();
    for (var i = 0; i < BORDO.length; i++) { var q = BORDO[i]; if (i) ctx.lineTo(q[0] * p.s, q[1] * p.s); else ctx.moveTo(q[0] * p.s, q[1] * p.s); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,25,10,.35)'; ctx.lineWidth = 0.7; ctx.beginPath();
    ctx.moveTo(0, p.s * 0.7); ctx.lineTo(0, -p.s * 0.85);
    ctx.moveTo(0, p.s * 0.05); ctx.lineTo(p.s * 0.65, -p.s * 0.45); ctx.moveTo(0, p.s * 0.05); ctx.lineTo(-p.s * 0.65, -p.s * 0.45);
    ctx.moveTo(0, p.s * 0.12); ctx.lineTo(p.s * 0.48, p.s * 0.18); ctx.moveTo(0, p.s * 0.12); ctx.lineTo(-p.s * 0.48, p.s * 0.18);
    ctx.stroke(); ctx.restore();
  }
  function folha(p, a) {
    if (p.bordo) return bordo(p, a);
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
  function margarida(p, a) {         // florzinha tipo margarida
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    var e = 0.55 + 0.45 * Math.abs(Math.sin(p.fase)); ctx.scale(1, e);
    ctx.globalAlpha = a; ctx.fillStyle = p.cf || '#fff';
    ctx.shadowColor = 'rgba(90,60,40,.3)'; ctx.shadowBlur = 2;
    for (var k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.beginPath(); ctx.ellipse(0, -p.s * 0.55, p.s * 0.17, p.s * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0; ctx.fillStyle = p.miolo || '#f2c230';
    ctx.beginPath(); ctx.arc(0, 0, p.s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160,100,20,.35)'; ctx.beginPath(); ctx.arc(p.s * 0.06, p.s * 0.06, p.s * 0.13, 0, Math.PI * 2); ctx.fill();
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
    else if (est === 'primavera') { if (p.flor) margarida(p, a); else petala(p, a); }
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
      for (i = 0; i < n * 1.7; i++) { p = novo(null, true); p.s *= rnd(1, 1.5); p.x = rnd(-W * 1.2, -20); p.y = rnd(-H * 0.2, H * 0.85); p.vx = rnd(8, 16); p.vy = rnd(-0.5, 1.5); p.vr = rnd(-0.12, 0.12); p.extra = 1; X.push(p); }
      ventoAlvo = 4.5;
    } else if (est === 'inverno') {
      for (i = 0; i < n * 3.2; i++) { p = novo(null, true); p.x = rnd(-W * 0.8, W); p.y = rnd(-H * 1.4, 0); p.s *= rnd(1.1, 1.8); p.vx = rnd(3.5, 7.5); p.vy = rnd(5, 10); p.extra = 1; X.push(p); }
    } else {
      var cx = W * 0.08, cy = H * 1.02;
      for (i = 0; i < n * 1.9; i++) { p = novo(null, true); p.s *= rnd(1, 1.4); var dir = i % 2 ? 1 : -1, a2 = rnd(-Math.PI * 0.5, -Math.PI * 0.12), v2 = rnd(6, 16); p.x = dir > 0 ? cx : W - cx; p.y = cy; a2 = dir > 0 ? a2 : -Math.PI - a2; p.vx = Math.cos(a2) * v2; p.vy = Math.sin(a2) * v2; p.vr = rnd(-0.15, 0.15); p.extra = 1; p.gira = rnd(0.02, 0.05); X.push(p); }
    }
  }

  /* ---------- acúmulo no chão (neve, folhas, pétalas) ---------- */
  var CHAO = est !== 'verao', MAXH = mobile ? 18 : 30, COLW = 6, NEVE = [], LH = [], REST = [], MAXREST = mobile ? 45 : 95;
  function tamChao() {
    var n = Math.ceil(W / COLW) + 2, o = NEVE, o2 = LH; NEVE = []; LH = [];
    for (var i = 0; i < n; i++) { NEVE.push(o[i] || 0); LH.push(o2[i] || 0); }
  }
  function col(x) { return Math.max(0, Math.min(NEVE.length - 1, (x / COLW) | 0)); }
  function pousar(p) {
    var c = col(p.x);
    if (est === 'inverno') {
      if (p.y < H - NEVE[c] - 1) return false;
      var add = p.s * (p.extra ? 1.6 : 2.2);
      for (var k = -3; k <= 3; k++) { var ci = c + k; if (ci >= 0 && ci < NEVE.length) NEVE[ci] = Math.min(MAXH * (0.8 + 0.2 * Math.sin(ci * 0.21)), NEVE[ci] + add * (1 - Math.abs(k) * 0.22)); }
      return true;
    }
    if (p.y < H - LH[c] - p.s * 0.3) return false;
    REST.push({ x: p.x, y: H - LH[c] - rnd(0, p.s * 0.35), s: p.s, c: p.c, bordo: p.bordo, flor: p.flor, cf: p.cf, miolo: p.miolo, r: Math.PI / 2 + rnd(-0.55, 0.55) + (Math.random() < 0.5 ? Math.PI : 0), fase: rnd(1.2, 1.5), a: 0.95 });
    for (var k2 = -2; k2 <= 2; k2++) { var cj = c + k2; if (cj >= 0 && cj < LH.length) LH[cj] = Math.min(MAXH * 0.7, LH[cj] + p.s * 0.08 * (1 - Math.abs(k2) * 0.3)); }
    if (REST.length > MAXREST) REST[REST.length - MAXREST - 1].sumindo = 1;
    return true;
  }
  var suav = 0;
  function chao(dt) {
    if (est === 'inverno') {
      if (++suav % 8 === 0) for (var i = 1; i < NEVE.length - 1; i++) NEVE[i] = (NEVE[i - 1] + NEVE[i] * 2 + NEVE[i + 1]) / 4;
      var g = ctx.createLinearGradient(0, H - MAXH, 0, H);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe9f3');
      ctx.globalAlpha = 1; ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(60,85,120,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = -2;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var j = 0; j < NEVE.length; j++) ctx.lineTo(j * COLW, H - NEVE[j]);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.strokeStyle = 'rgba(150,180,210,.7)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (var j2 = 0; j2 < NEVE.length; j2++) { var yy = H - NEVE[j2] + 0.5; if (j2) ctx.lineTo(j2 * COLW, yy); else ctx.moveTo(0, yy); }
      ctx.stroke();
      return;
    }
    for (var r = REST.length - 1; r >= 0; r--) {
      var q = REST[r];
      if (q.sumindo) { q.a -= 0.02 * dt; if (q.a <= 0) { REST.splice(r, 1); continue; } }
      if (est === 'outono') folha(q, q.a); else if (q.flor) margarida(q, q.a); else petala(q, q.a);
    }
    // rajada forte levanta algumas folhas/pétalas do chão
    if (Math.abs(vento) > 1.3 && REST.length && Math.random() < 0.25 * dt) {
      var ix = (Math.random() * REST.length) | 0, l = REST.splice(ix, 1)[0], p = novo(null, true);
      p.x = l.x; p.y = l.y - 4; p.s = l.s; p.c = l.c; p.bordo = l.bordo; p.flor = l.flor; p.cf = l.cf; p.miolo = l.miolo; p.z = 1; p.vx = vento * rnd(0.8, 1.6); p.vy = -rnd(1.5, 3.5); p.temp = 1;
      var cl = col(l.x); LH[cl] = Math.max(0, LH[cl] - l.s * 0.08);
      P.push(p);
    }
  }

  /* ---------- laço ---------- */
  var impulso = 0, rodando = true, ult = 0, esperando = function () { return false; };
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

    tam();
    ctx.clearRect(0, 0, W, H);
    if (est === 'verao') { impulso *= Math.pow(0.96, dt); sol(t + scrollY * 25, Math.max(forca, 0.34 + 0.3 * impulso)); }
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
      else {
        if (p.y > H + 30 || p.x < -60 || p.x > W + 60 || (p.vy > 0 && pousar(p))) { if (p.temp) { P.splice(i, 1); i--; continue; } novo(p); }
        if (p.temp) p.vy += 0.04 * dt;
        desenhar(p, (est === 'inverno' ? 0.95 : 0.88) * amb * Math.min(1, 0.55 + p.z * 0.4));
      }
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
        if (e.vy > 0 && e.x > 0 && e.x < W && pousar(e)) { X.splice(j, 1); continue; }
        var sai = e.y > H + 40 || e.x > W + 60 || e.y < -H * 1.2;
        var desv = (t - T0) > DUR + 1500 ? Math.max(0, 1 - (t - T0 - DUR - 1500) / 1500) : 1;
        if (sai || desv <= 0) { X.splice(j, 1); continue; }
        desenhar(e, 0.92 * desv);
      }
    }
    if (CHAO) chao(dt);
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  }

  /* No celular a barra do navegador some e volta durante a rolagem e a altura visível muda.
     O canvas acompanha a área visível em pixels exatos (sem esticar), e o que está no chão
     desce/sobe junto, para o acúmulo ficar sempre colado na borda de baixo da tela. */
  function tam() {
    var vv = window.visualViewport, nW = Math.round(vv ? vv.width : innerWidth), nH = Math.round(vv ? vv.height : innerHeight);
    if (nW === W && nH === H) return;
    var dH = H ? nH - H : 0;
    W = nW; H = nH;
    for (var r = 0; r < REST.length; r++) REST[r].y += dH;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (CHAO) tamChao();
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
    if (window.visualViewport) visualViewport.addEventListener('resize', tam);
    addEventListener('scroll', function () { impulso = Math.min(1, impulso + 0.08); }, { passive: true });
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
