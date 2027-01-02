/* Pulido 31 dic 2026 — capa aditiva de diseño (reel @lynxstudiosbcn).
   Siete ideas traducidas sin tocar contenido ni lógica:
   1 Jerarquía: títulos con balance y aire al anclar secciones.
   2 Liquid Glass: cristal esmerilado en barras fijas y en la cápsula propia.
   3 Menú que sigue al ratón: foco de luz dentro del menú (solo con ratón).
   4 Gráficos que crecen: barras de progreso y números que cuentan al verse.
   5 Objetos que responden: tarjetas/botones con hover, toque y foco visibles.
   6 Metas propias: se lee el progreso que la página ya tenga, sin inventar datos.
   7 La cima: cápsula de cristal con el avance de lectura; sube con cada paso.
   Respeta prefers-reduced-motion. En teléfono no hay seguimiento de ratón. */
(function () {
  'use strict';
  if (window.__pulidoReel) return;
  window.__pulidoReel = true;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var css = [
    /* 1 Jerarquía */
    'h1,h2,h3{text-wrap:balance}',
    'section[id],article[id]{scroll-margin-top:84px}',
    /* 2 Liquid Glass en barras de navegación fijas/pegajosas */
    '.pr-glass{backdrop-filter:blur(16px) saturate(1.5);-webkit-backdrop-filter:blur(16px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 32px rgba(0,0,0,.10)}',
    /* 3 Foco que sigue al ratón dentro del menú */
    '.pr-menu{position:relative}',
    '.pr-menu::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease;background:radial-gradient(180px circle at var(--pr-mx,50%) var(--pr-my,50%),rgba(255,255,255,.20),transparent 65%)}',
    '.pr-menu.pr-menu-on::after{opacity:1}',
    /* 4/5 Aparición creciendo y objetos que responden */
    '.pr-reveal{opacity:0;transform:translateY(14px) scale(.99)}',
    '.pr-reveal.pr-in{opacity:1;transform:none;transition:opacity .55s ease,transform .55s cubic-bezier(.22,1,.36,1)}',
    '.pr-grow{transform-origin:left center}',
    '.pr-card{transition:transform .25s ease,box-shadow .25s ease}',
    '@media (hover:hover) and (pointer:fine){.pr-card:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(0,0,0,.16)}}',
    '.pr-card:active{transform:scale(.985)}',
    'button,a{-webkit-tap-highlight-color:transparent}',
    /* 7 La cima: barra de avance + cápsula de cristal */
    '#pr-cima-bar{position:fixed;top:0;left:0;height:3px;width:0;z-index:2147483000;pointer-events:none;background:linear-gradient(90deg,#f5c518,#ff7a59,#7c5cff);border-radius:0 3px 3px 0}',
    '#pr-cima{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(20,20,28,.42);color:#fff;font:600 13px/1 system-ui,sans-serif;backdrop-filter:blur(16px) saturate(1.6);-webkit-backdrop-filter:blur(16px) saturate(1.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 30px rgba(0,0,0,.28);cursor:pointer;opacity:0;transform:translateY(10px);pointer-events:none;transition:opacity .3s ease,transform .3s ease}',
    '#pr-cima.pr-show{opacity:1;transform:none;pointer-events:auto}',
    '#pr-cima:active{transform:scale(.96)}',
    '#pr-cima .pr-cima-meta{opacity:.85;font-weight:500}',
    '@media (prefers-reduced-motion: reduce){.pr-reveal{opacity:1;transform:none}.pr-reveal.pr-in{transition:none}.pr-card,.pr-menu::after,#pr-cima{transition:none}}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'pulido-reel-css';
  style.textContent = css;
  document.head.appendChild(style);

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* 2+3 Cristal y foco en menús/barras existentes */
    var menus = document.querySelectorAll('header,nav,#sidebar,.sidebar,.topbar,.navbar');
    menus.forEach(function (el) {
      var pos = getComputedStyle(el).position;
      if (pos === 'fixed' || pos === 'sticky') el.classList.add('pr-glass');
      if (finePointer && !reduced) {
        el.classList.add('pr-menu');
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          el.style.setProperty('--pr-mx', (e.clientX - r.left) + 'px');
          el.style.setProperty('--pr-my', (e.clientY - r.top) + 'px');
          el.classList.add('pr-menu-on');
        });
        el.addEventListener('mouseleave', function () { el.classList.remove('pr-menu-on'); });
      }
    });

    /* 5 Tarjetas que responden (fuera pósters/mapas y simuladores) */
    var cards = document.querySelectorAll('[class*="card"],[class*="tarjeta"],[class*="modulo"],[class*="module"]');
    cards.forEach(function (el) {
      if (el.closest('[class*="poster"],[class*="mapa"],[class*="simul"],canvas')) return;
      if (el.querySelector('canvas')) return;
      el.classList.add('pr-card');
    });

    /* 4 Aparición al entrar en pantalla: títulos y tarjetas, no paneles de uso */
    if (!reduced && 'IntersectionObserver' in window) {
      var targets = [];
      document.querySelectorAll('main h2, main h3').forEach(function (el) { targets.push(el); });
      document.querySelectorAll('.pr-card').forEach(function (el) { targets.push(el); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('pr-in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      targets.slice(0, 400).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.height > 0 && r.height < window.innerHeight * 1.2) {
          el.classList.add('pr-reveal');
          io.observe(el);
        }
      });
      /* Red de seguridad: nada queda oculto si algo falla */
      setTimeout(function () {
        document.querySelectorAll('.pr-reveal:not(.pr-in)').forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) el.classList.add('pr-in');
        });
      }, 1600);
    }

    /* 4 Barras que crecen al verse (rellenos de progreso ya existentes) */
    if (!reduced && 'IntersectionObserver' in window) {
      var fills = document.querySelectorAll('[class*="bar"] > *,[class*="progress"] > *,[role="progressbar"] > *');
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          io2.unobserve(el);
          el.classList.add('pr-grow');
          el.animate(
            [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }
          );
        });
      }, { threshold: 0.4 });
      fills.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.height > 0 && r.height <= 24 && r.width > 8) io2.observe(el);
      });
    }

    /* 4 Números que corren: solo cifras puras en elementos de estadística */
    if (!reduced && 'IntersectionObserver' in window) {
      var nums = document.querySelectorAll('[class*="stat"] b,[class*="stat"] strong,[class*="num"],[data-count]');
      var io3 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          io3.unobserve(el);
          var raw = (el.getAttribute('data-count') || el.textContent || '').trim();
          var m = raw.match(/^(\d{1,6})$/);
          if (!m) return;
          var end = parseInt(m[1], 10);
          if (end < 3 || end > 100000) return;
          var t0 = null;
          function step(ts) {
            if (!t0) t0 = ts;
            var p = Math.min(1, (ts - t0) / 900);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = raw;
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.5 });
      nums.forEach(function (el) { io3.observe(el); });
    }

    /* 6+7 La cima: avance de lectura + meta ya existente en la página */
    var bar = document.createElement('div');
    bar.id = 'pr-cima-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var pill = document.createElement('button');
    pill.id = 'pr-cima';
    pill.type = 'button';
    pill.setAttribute('aria-label', 'Avance de lectura. Volver arriba');
    pill.innerHTML = '<span aria-hidden="true">▲</span><span class="pr-cima-pct">0%</span><span class="pr-cima-meta"></span>';
    document.body.appendChild(pill);
    pill.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });

    /* Si hay barra inferior fija, la cápsula sube para no taparla */
    function placePill() {
    var bottomNavH = 0;
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.id === 'pr-cima' || el.id === 'pr-cima-bar') return;
      var cs = getComputedStyle(el);
      if (cs.position === 'fixed') {
        var r = el.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 48 && r.top > window.innerHeight * 0.5 && r.height > 0 && r.height < 140 && r.width > window.innerWidth * 0.5 && cs.visibility !== 'hidden' && cs.display !== 'none') {
          bottomNavH = Math.max(bottomNavH, r.height);
        }
      }
    });
    if (bottomNavH) pill.style.bottom = 'calc(' + (bottomNavH + 12) + 'px + env(safe-area-inset-bottom,0px))';
    /* Botón fijo en la esquina inferior derecha: la cápsula se corre a su izquierda */
    var cornerW = 0;
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.id === 'pr-cima' || el.id === 'pr-cima-bar') return;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') return;
      var r = el.getBoundingClientRect();
      if (r.width > 24 && r.width < 110 && r.height > 24 && r.height < 110 &&
          r.right > window.innerWidth - 48 && r.bottom > window.innerHeight - 110 && r.top > window.innerHeight * 0.6) {
        cornerW = Math.max(cornerW, window.innerWidth - r.left);
      }
    });
    if (cornerW) pill.style.right = (cornerW + 10) + 'px';
    }
    placePill();
    setTimeout(placePill, 1600);

    function metaText() {
      var sel = ['#homeProgress', '#plan-progress-label', '#planMsg', '[class*="progress-label"]'];
      for (var i = 0; i < sel.length; i++) {
        var el = document.querySelector(sel[i]);
        if (el) {
          var t = (el.textContent || '').trim().replace(/\s+/g, ' ');
          var m = t.match(/(\d{1,3})\s*%/);
          if (m) return '· meta ' + m[1] + '%';
          var m2 = t.match(/(\d{1,3})\s+de\s+(\d{1,3})/);
          if (m2) return '· meta ' + m2[1] + '/' + m2[2];
        }
      }
      return '';
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 0;
        bar.style.width = pct + '%';
        pill.querySelector('.pr-cima-pct').textContent = pct + '%';
        pill.querySelector('.pr-cima-meta').textContent = metaText();
        pill.classList.toggle('pr-show', window.scrollY > 240);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  });
})();
