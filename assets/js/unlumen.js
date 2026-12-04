/* ==========================================================================
   PRANDIANO · CAMADA DE MOVIMENTO  ("unlumen layer")
   --------------------------------------------------------------------------
   Port em JavaScript puro dos padrões do Unlumen UI (ui.unlumen.com).
   Princípio central da biblioteca, mantido aqui: o movimento RESPONDE À
   PÁGINA (scroll e ponteiro) em vez de rodar em timer. Na prática:
     · reveals por IntersectionObserver, com o valor final já no DOM
     · indicador de navegação que anima posição e largura
     · contadores que preservam o número final no HTML (não re-disparam)
     · canvas que pausa quando sai da viewport
   Tudo escrito em custom properties (--u-rx, --u-ty, ...) para que reveal,
   tilt e parallax componham o mesmo transform sem se sobrescreverem.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* ------------------------------------------------------------------
     1. REVEAL LIGADO AO SCROLL
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = document.querySelectorAll('.u-reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('u-in'); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('u-in');
        // Revela uma única vez: nada de re-disparo ao rolar de volta.
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) { obs.observe(el); });
  }

  /* ------------------------------------------------------------------
     2. CONTADORES (Count Up)
     O número final permanece no HTML; guardamos e reanimamos a partir dele,
     então leitores de tela e buscadores sempre veem o valor correto.
     ------------------------------------------------------------------ */
  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var prefix = el.getAttribute('data-prefix') || '';
      var suffix = el.getAttribute('data-suffix') || '';
      var dur = parseInt(el.getAttribute('data-duration') || '1700', 10);
      if (isNaN(target)) return;

      if (reduceMotion) {
        el.textContent = prefix + target.toFixed(dec).replace('.', ',') + suffix;
        return;
      }

      var t0 = performance.now();
      function frame(now) {
        var p = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);           // easeOutCubic
        var val = target * eased;
        el.textContent = prefix + val.toFixed(dec).replace('.', ',') + suffix;
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = prefix + target.toFixed(dec).replace('.', ',') + suffix;
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach(animate);
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        animate(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ------------------------------------------------------------------
     3. INDICADOR DE NAVEGAÇÃO
     Anima posição e largura entre os itens, em vez de fazer fade.
     ------------------------------------------------------------------ */
  function initNavIndicator() {
    var list = document.querySelector('.nav-links');
    if (!list || !finePointer) return;

    var ind = document.createElement('span');
    ind.className = 'u-nav-ind';
    list.appendChild(ind);

    var active = list.querySelector(':scope > li > a.active');

    function moveTo(link, show) {
      if (!link) return;
      var lr = list.getBoundingClientRect();
      var r = link.getBoundingClientRect();
      ind.style.width = r.width + 'px';
      ind.style.transform = 'translateX(' + (r.left - lr.left) + 'px)';
      ind.style.opacity = show ? '1' : '0';
    }

    function rest() {
      if (active) moveTo(active, true);
      else ind.style.opacity = '0';
    }

    list.querySelectorAll(':scope > li > a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveTo(a, true); });
      a.addEventListener('focus', function () { moveTo(a, true); });
    });
    list.addEventListener('mouseleave', rest);
    window.addEventListener('resize', rest);

    // Posiciona sem animar no primeiro paint
    ind.style.transition = 'none';
    rest();
    requestAnimationFrame(function () { ind.style.transition = ''; });
  }

  /* ------------------------------------------------------------------
     4. PONTEIRO: SPOTLIGHT, GLOW E TILT 3D
     Escreve apenas nas custom properties, então compõe com o reveal.
     ------------------------------------------------------------------ */
  function initPointerFX() {
    if (!finePointer || reduceMotion) return;

    // Spotlight / glow: posição relativa do ponteiro em %
    document.querySelectorAll('.u-spot, .u-glow').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--u-mx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--u-my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });

    // Tilt 3D com amplitude configurável por elemento
    document.querySelectorAll('.u-tilt').forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt') || '5');
      var raf = null, rx = 0, ry = 0;

      function apply() {
        raf = null;
        el.style.setProperty('--u-rx', rx.toFixed(2) + 'deg');
        el.style.setProperty('--u-ry', ry.toFixed(2) + 'deg');
      }

      el.addEventListener('pointerenter', function () { el.classList.add('u-tracking'); });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        ry = ((e.clientX - r.left) / r.width - 0.5) * 2 * max;
        rx = -((e.clientY - r.top) / r.height - 0.5) * 2 * max;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('u-tracking');
        rx = ry = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    });
  }

  /* ------------------------------------------------------------------
     5. MARQUEE — duplica o conteúdo para o loop ficar contínuo
     ------------------------------------------------------------------ */
  function initMarquee() {
    document.querySelectorAll('.u-marquee-track').forEach(function (track) {
      if (track.dataset.cloned === '1') return;
      track.innerHTML += track.innerHTML;   // 2x => translateX(-50%) fecha o ciclo
      track.dataset.cloned = '1';
      track.setAttribute('aria-hidden', 'false');
    });
  }

  /* ------------------------------------------------------------------
     6. BARRA DE PROGRESSO DA LEITURA
     ------------------------------------------------------------------ */
  function initProgress() {
    var bar = document.querySelector('.u-progress i');
    if (!bar) return;
    var raf = null;
    function update() {
      raf = null;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = Math.max(0, Math.min(100, p)) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------------------------------------------
     7. PARALLAX SUAVE
     ------------------------------------------------------------------ */
  function initParallax() {
    var els = document.querySelectorAll('.u-parallax');
    if (!els.length || reduceMotion) return;
    var raf = null;
    function update() {
      raf = null;
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var amp = parseFloat(el.getAttribute('data-parallax') || '18');
        var mid = r.top + r.height / 2;
        var off = ((mid - vh / 2) / vh) * amp * -1;
        el.style.setProperty('--u-ty', off.toFixed(2) + 'px');
      });
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------------------------------------------
     8. LIGHTBOX DO ACERVO
     ------------------------------------------------------------------ */
  function initLightbox() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
    if (!triggers.length) return;

    var box = document.createElement('div');
    box.className = 'u-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Visualizador de imagens do acervo');
    /* Os botoes ficam DEPOIS do palco no DOM e recebem z-index alto no CSS,
       garantindo que nunca fiquem atras da imagem ou da legenda em telas
       pequenas. No celular o layout vira tres faixas (fechar no topo,
       imagem no centro, navegacao embaixo) sem nenhuma sobreposicao. */
    box.innerHTML =
      '<div class="u-lightbox-stage">' +
        '<div class="u-lightbox-inner"><img alt=""><div class="u-lightbox-cap"></div></div>' +
      '</div>' +
      '<button type="button" class="u-lightbox-close" aria-label="Fechar"><i class="fas fa-times" aria-hidden="true"></i></button>' +
      '<div class="u-lightbox-controls">' +
        '<button type="button" class="u-lightbox-nav u-prev" aria-label="Imagem anterior"><i class="fas fa-chevron-left" aria-hidden="true"></i></button>' +
        '<span class="u-lightbox-counter" aria-live="polite"></span>' +
        '<button type="button" class="u-lightbox-nav u-next" aria-label="Próxima imagem"><i class="fas fa-chevron-right" aria-hidden="true"></i></button>' +
      '</div>';
    document.body.appendChild(box);

    var stageEl = box.querySelector('.u-lightbox-stage');
    var imgEl = box.querySelector('img');
    var capEl = box.querySelector('.u-lightbox-cap');
    var closeBtn = box.querySelector('.u-lightbox-close');
    var controlsEl = box.querySelector('.u-lightbox-controls');
    var prevBtn = box.querySelector('.u-prev');
    var nextBtn = box.querySelector('.u-next');
    var counterEl = box.querySelector('.u-lightbox-counter');
    var idx = 0, lastFocus = null;

    function srcOf(t) {
      return t.getAttribute('data-lightbox') ||
             (t.querySelector('img') && t.querySelector('img').getAttribute('src')) || '';
    }

    /* Nas salas do acervo a busca esconde pecas. Uma peca escondida nao deve
       aparecer ao avancar com as setas: seria confuso ver algo que o filtro
       acabou de tirar da parede. */
    function naParede(t) {
      return !t.hasAttribute('hidden') && !t.closest('[hidden]') && t.offsetParent !== null;
    }

    function show(i) {
      idx = (i + triggers.length) % triggers.length;
      var t = triggers[idx];
      imgEl.src = srcOf(t);
      imgEl.alt = t.getAttribute('data-title') || 'Imagem do acervo Prandiano';
      var title = t.getAttribute('data-title') || '';
      var desc = t.getAttribute('data-desc') || '';
      var visiveis = triggers.filter(naParede);
      var pos = visiveis.indexOf(t);
      var temVarias = visiveis.length > 1;
      var textoPos = (temVarias && pos >= 0) ? ((pos + 1) + ' de ' + visiveis.length) : '';
      var conta = textoPos ? '<i class="u-lightbox-pos">' + textoPos + '</i>' : '';
      capEl.innerHTML = (title ? '<b>' + title + '</b>' : '') + desc + conta;
      if (counterEl) counterEl.textContent = textoPos;
      if (controlsEl) controlsEl.hidden = !temVarias;
    }

    /* Anda para o lado parando so no que esta visivel. */
    function anda(passo) {
      var j = idx;
      for (var k = 0; k < triggers.length; k++) {
        j = (j + passo + triggers.length) % triggers.length;
        if (naParede(triggers[j])) break;
      }
      show(j);
    }

    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      box.classList.add('u-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      box.classList.remove('u-open');
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); }
        catch (err) { lastFocus.focus(); }
      }
    }

    triggers.forEach(function (t, i) {
      t.classList.add('u-zoomable');
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '0');
      if (!t.hasAttribute('role')) t.setAttribute('role', 'button');
      t.addEventListener('click', function () { open(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); anda(-1); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); anda(1); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target === stageEl) close();
    });

    /* Gesto de arrastar para os lados no celular para trocar de imagem. */
    var touchStart = null;
    stageEl.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    stageEl.addEventListener('touchend', function (e) {
      if (!touchStart || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStart.x;
      var dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        anda(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('u-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') anda(-1);
      else if (e.key === 'ArrowRight') anda(1);
    });
  }

  /* ------------------------------------------------------------------
     9. KaTeX — renderiza [data-tex] quando a biblioteca carregar
     ------------------------------------------------------------------ */
  function renderMath() {
    var nodes = document.querySelectorAll('[data-tex]');
    if (!nodes.length) return;
    if (!window.katex) return;   // sem KaTeX o texto original permanece legível
    nodes.forEach(function (el) {
      if (el.dataset.texDone === '1') return;
      try {
        window.katex.render(el.getAttribute('data-tex'), el, {
          throwOnError: false,
          displayMode: el.hasAttribute('data-tex-display'),
          output: 'html'
        });
        el.dataset.texDone = '1';
      } catch (err) { /* mantém o fallback textual */ }
    });
  }

  function initMath() {
    if (window.katex) { renderMath(); return; }
    // O script do KaTeX é carregado com defer; espera o load da janela.
    window.addEventListener('load', renderMath);
    var tries = 0;
    var iv = setInterval(function () {
      if (window.katex || ++tries > 40) { clearInterval(iv); renderMath(); }
    }, 150);
  }

  /* ------------------------------------------------------------------
     10. FUNDO MATEMÁTICO ANIMADO DO HERO
     Família de curvas que respira devagar sobre papel milimetrado.
     ------------------------------------------------------------------ */
  function initHeroBackdrop() {
    var host = document.querySelector('.hero-canvas');
    if (!host) return;

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    host.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var w = 0, h = 0, dpr = 1, t = 0, running = true, raf = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      raf = null;
      ctx.clearRect(0, 0, w, h);

      // Eixos
      var cy = h * 0.58;
      ctx.strokeStyle = 'rgba(205,156,32,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();

      // Família de senoides amortecidas: y = A e^{-kx} sin(bx - ct)
      var families = [
        { A: h * 0.20, b: 0.011, k: 0.0011, c: 0.7, col: 'rgba(205,156,32,0.55)', lw: 1.7 },
        { A: h * 0.15, b: 0.017, k: 0.0016, c: -0.5, col: 'rgba(229,180,34,0.42)', lw: 1.3 },
        { A: h * 0.11, b: 0.026, k: 0.0022, c: 0.95, col: 'rgba(138,102,20,0.38)', lw: 1.1 }
      ];

      families.forEach(function (f) {
        ctx.beginPath();
        ctx.strokeStyle = f.col;
        ctx.lineWidth = f.lw;
        for (var x = 0; x <= w; x += 3) {
          var y = cy - f.A * Math.exp(-f.k * x) * Math.sin(f.b * x - f.c * t);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Espiral de Arquimedes no canto, girando devagar
      var sx = w * 0.84, sy = h * 0.26, sr = Math.min(w, h) * 0.16;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(205,156,32,0.4)';
      ctx.lineWidth = 1.2;
      for (var th = 0; th < 7 * Math.PI; th += 0.06) {
        var r = (sr / (7 * Math.PI)) * th;
        var px = sx + r * Math.cos(th + t * 0.18);
        var py = sy + r * Math.sin(th + t * 0.18);
        if (th === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      t += 0.016;
      if (running) raf = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', function () { resize(); if (!raf && running) draw(); });

    /* O fundo do hero continua se movendo mesmo com "reduzir movimento"
       ligado. Sao senoides amortecidas, lentas e de baixo contraste: nao e o
       tipo de movimento que incomoda, e um hero parado faz a pagina inteira
       parecer quebrada. O que respeita o pedido do sistema sao as entradas
       de secao - ali o conteudo simplesmente aparece. */

    // Pausa quando o hero sai da tela — movimento que responde à página.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting;
        if (running && !raf) draw();
      }, { threshold: 0 }).observe(host);
    }
    draw();
  }

  /* ------------------------------------------------------------------
     11. LABORATÓRIO DE CURVAS — canvas interativo
     ------------------------------------------------------------------ */
  var CURVES = {
    spiral: {
      label: 'Espiral de Arquimedes',
      tex: 'r(\\theta) = a + b\\,\\theta',
      note: 'Raio cresce em progressão aritmética com o ângulo — o passo entre voltas é constante.',
      draw: function (ctx, g) {
        var cx = g.w / 2, cy = g.h / 2, s = g.s;
        ctx.beginPath();
        ctx.strokeStyle = '#E5B422';
        ctx.lineWidth = 2;
        for (var th = 0; th < 26 * Math.PI; th += 0.04) {
          var r = (1 + 3.6 * th) * s * 0.055;
          if (r > Math.min(g.w, g.h) * 0.46) break;
          var x = cx + r * Math.cos(th + g.t * 0.25);
          var y = cy + r * Math.sin(th + g.t * 0.25);
          if (th === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    golden: {
      label: 'Espiral Áurea Φ',
      tex: 'r(\\theta) = a\\,\\varphi^{\\,2\\theta/\\pi}, \\quad \\varphi = \\tfrac{1+\\sqrt5}{2}',
      note: 'Espiral logarítmica do náutilo e do cacho de uva: cresce em progressão geométrica.',
      draw: function (ctx, g) {
        var phi = (1 + Math.sqrt(5)) / 2;
        var cx = g.w * 0.5, cy = g.h * 0.5;
        var lim = Math.min(g.w, g.h) * 0.46;
        // Retângulos áureos encaixados
        ctx.strokeStyle = 'rgba(242,236,221,0.20)';
        ctx.lineWidth = 1;
        var rw = lim * 1.5, rh = rw / phi, rx = cx - rw / 2, ry = cy - rh / 2;
        for (var i = 0; i < 7; i++) {
          ctx.strokeRect(rx, ry, rw, rh);
          var nw = rh, nh = rh / phi;
          rx = rx + rw - nw; rw = nw; rh = nh;
        }
        // Espiral
        ctx.beginPath();
        ctx.strokeStyle = '#F5CB5C';
        ctx.lineWidth = 2.2;
        var started = false;
        for (var th = 0; th < 9 * Math.PI; th += 0.03) {
          var r = 1.4 * Math.pow(phi, (2 * th) / Math.PI);
          if (r > lim) break;
          var x = cx + r * Math.cos(th - g.t * 0.22);
          var y = cy + r * Math.sin(th - g.t * 0.22);
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    cycloid: {
      label: 'Ciclóide',
      tex: '\\begin{cases} x = R(t - \\sin t) \\\\ y = R(1 - \\cos t) \\end{cases}',
      note: 'Traçada por um ponto da roda que gira sem escorregar — a curva da braquistócrona.',
      draw: function (ctx, g) {
        var R = Math.min(g.w / 12, g.h / 4.2);
        var baseY = g.h * 0.72;
        var phase = g.t * 0.9;
        // Solo
        ctx.strokeStyle = 'rgba(242,236,221,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(g.w, baseY); ctx.stroke();
        // Curva
        ctx.beginPath();
        ctx.strokeStyle = '#E5B422';
        ctx.lineWidth = 2;
        for (var tt = 0; tt <= 4 * Math.PI * 2; tt += 0.02) {
          var x = R * (tt - Math.sin(tt)) - (phase * R) % (2 * Math.PI * R) - R * 2;
          var y = baseY - R * (1 - Math.cos(tt));
          if (x < -R) continue;
          if (x > g.w + R) break;
          if (tt === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // Roda geradora
        var wt = phase % (4 * Math.PI);
        var wx = R * (wt - Math.sin(wt)) - (phase * R) % (2 * Math.PI * R) - R * 2 + R * Math.sin(wt);
        var wcx = R * wt - (phase * R) % (2 * Math.PI * R) - R * 2;
        if (wcx > -R && wcx < g.w + R) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(245,203,92,0.65)';
          ctx.lineWidth = 1.4;
          ctx.arc(wcx, baseY - R, R, 0, Math.PI * 2);
          ctx.stroke();
          var px = wcx - R * Math.sin(wt), py = baseY - R + R * Math.cos(wt);
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(245,203,92,0.5)';
          ctx.moveTo(wcx, baseY - R); ctx.lineTo(px, py); ctx.stroke();
          ctx.beginPath();
          ctx.fillStyle = '#F5CB5C';
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    catenary: {
      label: 'Catenária',
      tex: 'y = a \\cosh\\!\\left(\\frac{x}{a}\\right)',
      note: 'A forma que um cabo assume sob o próprio peso — e que, invertida, sustenta pontes e arcos.',
      draw: function (ctx, g) {
        // Corrente pendurada: vértice embaixo e braços subindo, como manda
        // y = a·cosh(x/a). Em tela o y cresce para baixo, então subtraímos.
        var cx = g.w / 2, vertexY = g.h * 0.80;
        var a = Math.min(g.w, g.h) * 0.30;
        a *= 1 + 0.10 * Math.sin(g.t * 0.6);

        function plot(fn, stroke, dash, lw) {
          ctx.beginPath();
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.setLineDash(dash);
          var started = false;
          for (var x = -g.w / 2; x <= g.w / 2; x += 2) {
            var y = vertexY - fn(x);
            if (y < 0) { started = false; continue; }
            if (!started) { ctx.moveTo(cx + x, y); started = true; }
            else ctx.lineTo(cx + x, y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Parábola comparativa (atrás)
        plot(function (x) { return (x * x) / (2 * a); }, 'rgba(242,236,221,0.25)', [5, 5], 1.2);
        // Catenária
        plot(function (x) { return a * (Math.cosh(x / a) - 1); }, '#E5B422', [], 2.2);

        // Linha do vértice e ponto mínimo
        ctx.strokeStyle = 'rgba(242,236,221,0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, vertexY); ctx.lineTo(g.w, vertexY); ctx.stroke();
        ctx.beginPath();
        ctx.fillStyle = '#F5CB5C';
        ctx.arc(cx, vertexY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    lissajous: {
      label: 'Curvas de Lissajous',
      tex: '\\begin{cases} x = A\\sin(a t + \\delta) \\\\ y = B\\sin(b t) \\end{cases}',
      note: 'Composição de dois movimentos harmônicos — a assinatura de frequências em ressonância.',
      draw: function (ctx, g) {
        var cx = g.w / 2, cy = g.h / 2;
        var A = g.w * 0.36, B = g.h * 0.36;
        var a = 3, b = 4, delta = g.t * 0.35;
        ctx.beginPath();
        ctx.strokeStyle = '#F5CB5C';
        ctx.lineWidth = 1.9;
        for (var tt = 0; tt <= 2 * Math.PI; tt += 0.006) {
          var x = cx + A * Math.sin(a * tt + delta);
          var y = cy + B * Math.sin(b * tt);
          if (tt === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    gauss: {
      label: 'Distribuição Normal',
      tex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}',
      note: 'A curva do desvio padrão: base do controle de qualidade e da inteligência estatística.',
      draw: function (ctx, g) {
        var baseY = g.h * 0.84, cx = g.w / 2;
        var sigma = g.w * (0.11 + 0.022 * Math.sin(g.t * 0.55));
        var amp = g.h * 0.62;
        function f(x) { return amp * Math.exp(-(x * x) / (2 * sigma * sigma)); }
        // Área sob a curva em ±1σ
        ctx.beginPath();
        ctx.moveTo(cx - sigma, baseY);
        for (var xa = -sigma; xa <= sigma; xa += 1) ctx.lineTo(cx + xa, baseY - f(xa));
        ctx.lineTo(cx + sigma, baseY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(229,180,34,0.16)';
        ctx.fill();
        // Curva
        ctx.beginPath();
        ctx.strokeStyle = '#E5B422';
        ctx.lineWidth = 2.2;
        for (var x = -g.w / 2; x <= g.w / 2; x += 2) {
          var y = baseY - f(x);
          if (x === -g.w / 2) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
        }
        ctx.stroke();
        // Eixo e marcas de sigma
        ctx.strokeStyle = 'rgba(242,236,221,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(g.w, baseY); ctx.stroke();
        ctx.setLineDash([4, 4]);
        [-2, -1, 1, 2].forEach(function (k) {
          var x = cx + k * sigma;
          if (x < 0 || x > g.w) return;
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(242,236,221,0.22)';
          ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - f(k * sigma)); ctx.stroke();
        });
        ctx.setLineDash([]);
      }
    },
    fibonacci: {
      label: 'Sequência de Fibonacci',
      tex: 'F_n = F_{n-1} + F_{n-2}, \\quad \\lim_{n\\to\\infty}\\frac{F_{n+1}}{F_n} = \\varphi',
      note: 'Quadrados de lado F(n) pavimentam o retângulo áureo — do paletizar de caixas à pinha.',
      draw: function (ctx, g) {
        var F = [1, 1, 2, 3, 5, 8, 13, 21, 34];
        var unit = Math.min(g.w / 60, g.h / 38);
        var totalW = 55 * unit, totalH = 34 * unit;
        var ox = (g.w - totalW) / 2, oy = (g.h - totalH) / 2;
        // Posições dos quadrados na pavimentação clássica
        var boxes = [
          [21, 0, 34], [0, 0, 21], [0, 21, 13], [13, 21, 8],
          [13, 29, 5], [18, 29, 3], [18, 32, 2], [20, 32, 1], [20, 33, 1]
        ];
        ctx.lineWidth = 1.3;
        boxes.forEach(function (b, i) {
          var x = ox + b[0] * unit, y = oy + b[1] * unit, s = b[2] * unit;
          var lit = (Math.floor(g.t * 1.1) % boxes.length) === i;
          ctx.strokeStyle = lit ? '#F5CB5C' : 'rgba(229,180,34,0.45)';
          ctx.fillStyle = lit ? 'rgba(245,203,92,0.14)' : 'rgba(229,180,34,0.04)';
          ctx.fillRect(x, y, s, s);
          ctx.strokeRect(x, y, s, s);
          if (s > 22) {
            ctx.fillStyle = lit ? '#F5CB5C' : 'rgba(242,236,221,0.5)';
            ctx.font = '600 ' + Math.min(15, s / 3) + 'px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(b[2]), x + s / 2, y + s / 2);
          }
        });
      }
    }
  };

  function initMathLab() {
    var canvas = document.getElementById('mathCanvas');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var host = canvas.parentElement;
    var eqEl = document.getElementById('labEquation');
    var noteEl = document.getElementById('labNote');
    var mode = 'spiral';
    var t = 0, w = 0, h = 0, dpr = 1, running = true, raf = null;

    /* A curva sendo tracada e o conteudo desta secao, nao um enfeite: a
       propria chamada promete "veja a equacao sendo tracada". Por isso ela
       anda mesmo com "reduzir movimento" ligado - antes ela congelava, e a
       secao parecia quebrada, sobretudo no celular.

       Em troca, quem quiser parar tem como: e o botao aqui embaixo. E essa a
       exigencia de acessibilidade para movimento que dura mais de cinco
       segundos - um jeito de desligar, nao a ausencia do movimento. */
    var pausado = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function grid() {
      ctx.strokeStyle = 'rgba(205,156,32,0.07)';
      ctx.lineWidth = 1;
      for (var x = 0; x <= w; x += 34) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (var y = 0; y <= h; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(205,156,32,0.16)';
      for (var x2 = 0; x2 <= w; x2 += 170) { ctx.beginPath(); ctx.moveTo(x2, 0); ctx.lineTo(x2, h); ctx.stroke(); }
      for (var y2 = 0; y2 <= h; y2 += 170) { ctx.beginPath(); ctx.moveTo(0, y2); ctx.lineTo(w, y2); ctx.stroke(); }
    }

    function frame() {
      raf = null;
      ctx.clearRect(0, 0, w, h);
      grid();
      var curve = CURVES[mode];
      if (curve) curve.draw(ctx, { w: w, h: h, t: t, s: Math.min(w, h) / 100 * 4 });
      if (!pausado) t += 0.016;
      if (running) raf = requestAnimationFrame(frame);
    }

    function setMode(next) {
      if (!CURVES[next]) return;
      mode = next;
      var c = CURVES[mode];
      if (eqEl) {
        eqEl.setAttribute('data-tex', c.tex);
        eqEl.dataset.texDone = '';
        eqEl.textContent = c.tex;
        if (window.katex) {
          try {
            window.katex.render(c.tex, eqEl, { throwOnError: false, displayMode: true, output: 'html' });
            eqEl.dataset.texDone = '1';
          } catch (e) { /* fallback textual */ }
        }
      }
      if (noteEl) noteEl.textContent = c.note;
      if (!raf && running) frame();
    }

    var pausa = document.createElement('button');
    pausa.type = 'button';
    pausa.className = 'lab-pausa';
    pausa.setAttribute('aria-pressed', 'false');
    function pintaPausa() {
      pausa.innerHTML = '<i class="fas fa-' + (pausado ? 'play' : 'pause') +
        '" aria-hidden="true"></i>' +
        '<span>' + (pausado ? 'Retomar' : 'Pausar') + '</span>';
      pausa.setAttribute('aria-pressed', pausado ? 'true' : 'false');
      pausa.setAttribute('aria-label',
        (pausado ? 'Retomar' : 'Pausar') + ' a animação da curva');
    }
    pausa.addEventListener('click', function () {
      pausado = !pausado;
      pintaPausa();
      if (!pausado && !raf && running) frame();
    });
    pintaPausa();
    host.appendChild(pausa);

    var btns = document.querySelectorAll('.btn-canvas');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        setMode(btn.getAttribute('data-mode'));
      });
    });

    resize();
    window.addEventListener('resize', function () { resize(); if (!raf && running) frame(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting;
        if (running && !raf) frame();
      }, { threshold: 0 }).observe(host);
    }

    setMode('spiral');
    frame();
    // Reaplica a fórmula quando o KaTeX terminar de carregar
    window.addEventListener('load', function () { setMode(mode); });
  }

  /* ------------------------------------------------------------------
     12. AGENDADOR DE PALESTRAS (WhatsApp)
     ------------------------------------------------------------------ */
  function initDatePicker() {
    var items = document.querySelectorAll('.date-item');
    var btn = document.getElementById('bookingWhatsappBtn');
    if (!items.length || !btn) return;

    /* Numero e texto vem do assets/js/agenda.js, que e o arquivo que o museu
       edita de tempos em tempos. Os valores abaixo sao so a rede de seguranca
       para o caso de aquele arquivo nao ter carregado. */
    var cfg = (window.PRANDIANO_AGENDA && window.PRANDIANO_AGENDA.palestra) || {};
    var phone = cfg.whatsapp || '5511963354224';
    var modelo = cfg.mensagem ||
      'Ola! Gostaria de me inscrever na Palestra Gratuita de Matematica Aplicada ' +
      'do Prof. Ricieri no dia: {data}.';

    items.forEach(function (item) {
      item.setAttribute('role', 'radio');
      item.setAttribute('tabindex', '0');
      item.setAttribute('aria-checked', item.classList.contains('selected') ? 'true' : 'false');

      function select() {
        items.forEach(function (d) {
          d.classList.remove('selected');
          d.setAttribute('aria-checked', 'false');
        });
        item.classList.add('selected');
        item.setAttribute('aria-checked', 'true');

        var dateStr = (item.getAttribute('data-date-str') || item.innerText.replace(/\s+/g, ' ')).trim();
        var msg = modelo.replace('{data}', dateStr);
        btn.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg);
        btn.innerHTML = '<i class="fab fa-whatsapp"></i> Confirmar inscrição para ' +
                        (item.getAttribute('data-day-short') || dateStr) +
                        ' <i class="fas fa-arrow-right"></i>';
      }

      item.addEventListener('click', select);
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); }
      });
    });
  }

  /* ------------------------------------------------------------------
     13. NAVBAR (scroll + menu mobile + dropdowns Presencial / Online)
     ------------------------------------------------------------------ */
  function initNavbar() {
    var navbar = document.querySelector('.navbar');
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');

    if (navbar) {
      var raf = null;
      function onScroll() {
        raf = null;
        navbar.classList.toggle('scrolled', window.scrollY > 30);
      }
      window.addEventListener('scroll', function () {
        if (!raf) raf = requestAnimationFrame(onScroll);
      }, { passive: true });
      onScroll();
    }

    var dropItems = links ? Array.prototype.slice.call(links.querySelectorAll('.nav-item--drop')) : [];

    function closeDrops(except) {
      dropItems.forEach(function (item) {
        if (item === except) return;
        item.classList.remove('is-open');
        var btn = item.querySelector('.nav-drop-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    dropItems.forEach(function (item) {
      var btn = item.querySelector('.nav-drop-toggle');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = !item.classList.contains('is-open');
        closeDrops(willOpen ? item : null);
        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });

    if (dropItems.length) {
      document.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('.nav-item--drop')) return;
        closeDrops(null);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        var openItem = dropItems.filter(function (it) { return it.classList.contains('is-open'); })[0];
        if (!openItem) return;
        closeDrops(null);
        var btn = openItem.querySelector('.nav-drop-toggle');
        if (btn) btn.focus();
      });
    }

    if (toggle && links) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', function () {
        var open = links.classList.toggle('active');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!open) closeDrops(null);
        var icon = toggle.querySelector('i');
        if (icon) {
          icon.classList.toggle('fa-bars', !open);
          icon.classList.toggle('fa-times', open);
        }
      });
      links.querySelectorAll('a').forEach(function (a) {
        if (a.classList.contains('nav-drop-toggle')) return;
        a.addEventListener('click', function () {
          closeDrops(null);
          links.classList.remove('active');
          toggle.setAttribute('aria-expanded', 'false');
          var icon = toggle.querySelector('i');
          if (icon) { icon.classList.add('fa-bars'); icon.classList.remove('fa-times'); }
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     14. CURSOR GEOMÉTRICO (apenas ponteiro fino)
     ------------------------------------------------------------------ */
  function initCursor() {
    if (!finePointer || reduceMotion) return;

    var cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var cx = mx, cy = my, big = false, seen = false;

    // Fica invisível até o ponteiro se mover de fato: nada de anel parado
    // no meio da tela em telas touch ou capturas de tela.
    cursor.style.opacity = '0';

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!seen) {
        seen = true;
        cx = e.clientX; cy = e.clientY;
        cursor.style.opacity = '';
      }
      mx = e.clientX; my = e.clientY;
      var t = e.target;
      big = !!(t && t.closest && t.closest('a, button, .date-item, .soda-card, .course-card, .u-frame, .u-photo, [data-lightbox]'));
    }, { passive: true });

    window.addEventListener('blur', function () { cursor.style.opacity = '0'; seen = false; });

    (function loop() {
      cx += (mx - cx) * 0.16;
      cy += (my - cy) * 0.16;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) scale(' + (big ? 2.2 : 1) + ')';
      cursor.style.backgroundColor = big ? 'rgba(205,156,32,0.10)' : 'transparent';
      requestAnimationFrame(loop);
    })();
  }

  /* ------------------------------------------------------------------
     15. SANFONAS DE CONTEÚDO LONGO
     ------------------------------------------------------------------
     As ementas e os módulos dos cursos começam fechados por padrão tanto no
     celular quanto no computador, deixando a visão geral enxuta. Na impressão
     todos se abrem automaticamente para não esconder conteúdo no papel.
     ------------------------------------------------------------------ */
  function initSanfonas() {
    var itens = document.querySelectorAll('details[data-sanfona]');
    if (!itens.length) return;

    itens.forEach(function (d) { d.open = false; });

    /* Na impressão ninguém pode perder conteúdo por estar recolhido. */
    if (window.matchMedia) {
      var papel = window.matchMedia('print');
      var abreTudo = function (e) {
        if (e.matches) itens.forEach(function (d) { d.open = true; });
      };
      if (papel.addEventListener) papel.addEventListener('change', abreTudo);
    }
    window.addEventListener('beforeprint', function () {
      itens.forEach(function (d) { d.open = true; });
    });
  }

  /* ------------------------------------------------------------------
     15b. CARROSSEL PARA GRUPOS DE IMAGENS E CARDS
     ------------------------------------------------------------------
     No computador as galerias (.parede, .u-bento, .acervo-grid, .u-gallery)
     e as grades de cards (.alas, .online-cards-grid, .recortes, .cp-*)
     permanecem expostas em grade — exceto as marcadas com
     data-carousel="always" (como "O museu, sala por sala"), que ficam em
     carrossel tambem no desktop/tablet, mostrando o slide anterior e o
     proximo meio borrados nas laterais.

     No celular (<= 680px), todos os grupos com 2 ou mais itens viram
     carrossel com botoes esquerda/direita. Em todos os carrosseis a
     navegacao e circular: passar do ultimo volta ao primeiro (e vice-versa).

     A secao "As turmas que passaram por aqui" ([data-album-fonte]) e
     excluida de proposito porque ja tem o proprio album interativo.
     ------------------------------------------------------------------ */
  function initMobileCarousels() {
    var imgSelector = '.parede, .u-bento, .acervo-grid, .u-gallery';
    var cardSelector = '.alas, .online-cards-grid, .recortes, .cp-who, .cp-flow, .cp-quotes, .cp-how, .cp-verbs, .cp-deliver, .cp-ladder, .cp-siblings, .cp-ident';
    var tracks = document.querySelectorAll(imgSelector + ', ' + cardSelector);
    if (!tracks.length) return;

    var mqMobile = window.matchMedia ? window.matchMedia('(max-width: 680px)') : null;

    tracks.forEach(function (track) {
      if (track.hasAttribute('data-album-fonte') ||
          track.closest('[data-album]') ||
          track.hasAttribute('data-agenda') ||
          track.hasAttribute('data-no-carousel') ||
          track.dataset.mcarInit === '1') {
        return;
      }

      var always = track.getAttribute('data-carousel') === 'always';
      var isCardGroup = !!(track.matches && track.matches(cardSelector));
      var filhos = Array.prototype.slice.call(track.children);

      if (isCardGroup || always) {
        if (filhos.length < 2) return;
      } else {
        var itensImagem = filhos.filter(function (el) {
          if (el.querySelector && el.querySelector('.fita')) return false;
          return (el.hasAttribute && el.hasAttribute('data-lightbox')) ||
                 !!(el.querySelector && (el.querySelector('[data-lightbox]') || el.querySelector('img')));
        });
        if (itensImagem.length < 2) return;
      }

      track.dataset.mcarInit = '1';

      var wrap = document.createElement('div');
      wrap.className = 'u-mcar' +
        (isCardGroup ? ' u-mcar--cards' : '') +
        (always ? ' u-mcar--always' : '');
      track.parentNode.insertBefore(wrap, track);
      wrap.appendChild(track);
      track.classList.add('u-mcar-track');

      var prevLabel = isCardGroup ? 'Item anterior' : 'Imagem anterior';
      var nextLabel = isCardGroup ? 'Próximo item' : 'Próxima imagem';

      var bar = document.createElement('div');
      bar.className = 'u-mcar-bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', isCardGroup ? 'Navegação entre os cartões' : 'Navegação entre as imagens');
      bar.innerHTML =
        '<button type="button" class="u-mcar-btn u-mcar-prev" aria-label="' + prevLabel + '">' +
          '<i class="fas fa-chevron-left" aria-hidden="true"></i>' +
        '</button>' +
        '<div class="u-mcar-status">' +
          '<span class="u-mcar-conta" aria-live="polite"></span>' +
          '<span class="u-mcar-prog" aria-hidden="true"><i></i></span>' +
        '</div>' +
        '<button type="button" class="u-mcar-btn u-mcar-next" aria-label="' + nextLabel + '">' +
          '<i class="fas fa-chevron-right" aria-hidden="true"></i>' +
        '</button>';
      wrap.appendChild(bar);

      var btnPrev = bar.querySelector('.u-mcar-prev');
      var btnNext = bar.querySelector('.u-mcar-next');
      var contaEl = bar.querySelector('.u-mcar-conta');
      var progEl = bar.querySelector('.u-mcar-prog i');

      var idx = 0;
      var isBtnScrolling = false;
      var btnTimer = null;
      var scrollTimer = null;

      function slidesVisiveis() {
        return Array.prototype.filter.call(track.children, function (c) {
          return !c.hasAttribute('hidden');
        });
      }

      function posicionaPalco(slides) {
        if (!always) return;
        var total = slides.length;
        for (var i = 0; i < total; i++) {
          var s = slides[i];
          var diff = i - idx;
          if (diff > total / 2) diff -= total;
          if (diff < -total / 2) diff += total;
          s.classList.toggle('is-active', diff === 0);
          s.classList.toggle('is-prev', diff === -1);
          s.classList.toggle('is-next', diff === 1);
          s.classList.toggle('is-far-prev', diff < -1);
          s.classList.toggle('is-far-next', diff > 1);
        }
        /* Ajusta a altura do palco para abranger o card ativo sem cortes. */
        var ativo = slides[idx];
        if (ativo) {
          var h = ativo.offsetHeight;
          if (h > 120) {
            track.style.minHeight = (h + 44) + 'px';
          }
        }
      }

      function atualizaUI() {
        var slides = slidesVisiveis();
        var total = slides.length;
        wrap.classList.toggle('u-mcar--single', total <= 1);
        if (total <= 0) {
          idx = 0;
          contaEl.textContent = '';
          progEl.style.width = '0%';
          btnPrev.disabled = true;
          btnNext.disabled = true;
          return;
        }
        idx = ((idx % total) + total) % total;
        contaEl.textContent = (idx + 1) + ' de ' + total;
        progEl.style.width = (((idx + 1) / total) * 100).toFixed(1) + '%';
        /* Navegacao circular: sempre habilitado quando ha 2 ou mais slides. */
        btnPrev.disabled = total <= 1;
        btnNext.disabled = total <= 1;
        posicionaPalco(slides);
      }

      function irPara(alvo, instantaneo) {
        var slides = slidesVisiveis();
        if (!slides.length) return;
        var total = slides.length;
        idx = ((alvo % total) + total) % total;
        atualizaUI();
        if (always) return;
        if (mqMobile && !mqMobile.matches) return;
        var slide = slides[idx];
        var destino = slide.offsetLeft;
        isBtnScrolling = true;
        clearTimeout(btnTimer);
        btnTimer = setTimeout(function () { isBtnScrolling = false; }, 450);
        try {
          track.scrollTo({
            left: destino,
            behavior: (instantaneo || reduceMotion) ? 'auto' : 'smooth'
          });
        } catch (err) {
          track.scrollLeft = destino;
        }
      }

      function sincronizaDoScroll() {
        if (always || isBtnScrolling) return;
        if (mqMobile && !mqMobile.matches) return;
        var slides = slidesVisiveis();
        if (!slides.length) return;
        var pos = track.scrollLeft;
        var melhor = 0;
        var menorDist = Infinity;
        for (var i = 0; i < slides.length; i++) {
          var d = Math.abs(slides[i].offsetLeft - pos);
          if (d < menorDist) {
            menorDist = d;
            melhor = i;
          }
        }
        if (melhor !== idx) {
          idx = melhor;
          atualizaUI();
        }
      }

      btnPrev.addEventListener('click', function () { irPara(idx - 1, false); });
      btnNext.addEventListener('click', function () { irPara(idx + 1, false); });

      if (always) {
        /* Clicar no card borrado da esquerda ou direita traz ele ao centro
           em vez de disparar o lightbox por engano. */
        track.addEventListener('click', function (e) {
          var alvo = e.target;
          if (!alvo || !alvo.closest) return;
          var slide = alvo.closest('.u-mcar-track > *');
          if (!slide || slide.parentNode !== track) return;
          if (slide.classList.contains('is-prev')) {
            e.preventDefault();
            e.stopPropagation();
            irPara(idx - 1, false);
          } else if (slide.classList.contains('is-next')) {
            e.preventDefault();
            e.stopPropagation();
            irPara(idx + 1, false);
          }
        }, true);

        /* Gesto de arrastar com o dedo (swipe) no carrossel sempre ativo. */
        var touchIni = null;
        track.addEventListener('touchstart', function (e) {
          if (e.touches.length !== 1) return;
          touchIni = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }, { passive: true });
        track.addEventListener('touchend', function (e) {
          if (!touchIni || !e.changedTouches.length) return;
          var dx = e.changedTouches[0].clientX - touchIni.x;
          var dy = e.changedTouches[0].clientY - touchIni.y;
          touchIni = null;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            irPara(dx < 0 ? idx + 1 : idx - 1, false);
          }
        }, { passive: true });

        window.addEventListener('resize', function () {
          posicionaPalco(slidesVisiveis());
        });
        window.addEventListener('load', function () {
          posicionaPalco(slidesVisiveis());
        });
      } else {
        track.addEventListener('scroll', function () {
          if (isBtnScrolling) return;
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(sincronizaDoScroll, 70);
        }, { passive: true });
      }

      /* Quando a busca da sala filtra as pecas, volta para a primeira visivel. */
      function aoFiltrar() {
        idx = 0;
        atualizaUI();
        if (!always && (!mqMobile || mqMobile.matches)) {
          track.scrollLeft = 0;
        }
      }

      var sala = track.closest('[data-acervo-sala]');
      if (sala) {
        sala.addEventListener('acervo:filtrado', aoFiltrar);
      }
      if ('MutationObserver' in window) {
        var mo = new MutationObserver(function () { aoFiltrar(); });
        mo.observe(track, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
      }

      if (mqMobile) {
        var aoTrocarTela = function () {
          atualizaUI();
          if (always) return;
          if (mqMobile.matches) irPara(idx, true);
          else track.scrollLeft = 0;
        };
        if (mqMobile.addEventListener) mqMobile.addEventListener('change', aoTrocarTela);
        else if (mqMobile.addListener) mqMobile.addListener(aoTrocarTela);
      }

      atualizaUI();
    });
  }

  /* ------------------------------------------------------------------
     16. ANO NO RODAPÉ
     ------------------------------------------------------------------ */
  function initYear() {
    var y = new Date().getFullYear();
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = y; });
  }

  /* ------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------ */
  ready(function () {
    initNavbar();
    initNavIndicator();
    initReveal();
    initCounters();
    initPointerFX();
    initMarquee();
    initProgress();
    initParallax();
    initMobileCarousels();
    initLightbox();
    initMath();
    initHeroBackdrop();
    initMathLab();
    initDatePicker();
    initCursor();
    initSanfonas();
    initYear();
  });
})();
