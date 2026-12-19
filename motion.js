/* Mestre24 — movimento: revelação ao scroll, palco do hero, progresso e cabeçalho.
   Sem dependências. Falha de forma segura: sem JS (ou com movimento reduzido) o conteúdo fica visível. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---- barra de progresso + cabeçalho que muda ao deslizar ---- */
  var bar = doc.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(bar);
  var header = $('.site-header');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop || 0;
      var max = root.scrollHeight - root.clientHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ')';
      if (header) header.classList.toggle('scrolled', y > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---- revelação ao scroll ---- */
  // [seletor, variante, escalonar pelos irmãos]
  var plan = [
    ['.section-heading > *', 'up', true],
    ['.vinheta-copy > *', 'left', true],
    ['.vinheta-frame', 'zoom'],
    ['.steps article', 'up', true],
    ['.section-cta', 'up'],
    ['.audience-card:nth-child(1)', 'left'],
    ['.audience-card:nth-child(2)', 'right'],
    ['.app-grid > div:first-child > *', 'up', true],
    ['.phone-stage', 'right'],
    ['.trust > div:first-child > *', 'up', true],
    ['.trust-list p', 'up', true],
    ['.final-cta .section-shell > *', 'up', true],
    ['.partner-links > p', 'up'],
    ['.partner-grid a', 'up', true],
    ['.footer-grid > div', 'up', true],
    ['.legal > *', 'up']
  ];
  var io = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;

  plan.forEach(function (item) {
    $$(item[0]).forEach(function (el) {
      el.classList.add('reveal', 'r-' + item[1]);
      if (item[2] && el.parentNode) {
        var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', Math.min(idx, 5) * 90 + 'ms');
      }
      if (io) io.observe(el); else el.classList.add('in-view');
    });
  });
  // A secção da app anima os cartões do telemóvel quando entra no ecrã.
  var appSection = $('.app-section');
  if (appSection) {
    if (io) io.observe(appSection); else appSection.classList.add('in-view');
  }

  /* ---- hero: profissionais a trabalhar, um de cada vez ---- */
  var stage = $('.stage');
  var heroCard = $('.hero-card');
  if (stage) {
    var slides = $$('.stage-slide', stage);
    var dots = $$('.stage-dots button');
    var miniCard = $('.mini-card.top');
    var titleEl = $('[data-stage-title]');
    var subEl = $('[data-stage-sub]');
    var current = 0, timer = null, visible = true;

    var show = function (i, animateText) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === current;
        s.classList.toggle('active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (d, k) {
        d.classList.toggle('on', k === current);
        d.setAttribute('aria-selected', k === current ? 'true' : 'false');
      });
      var s = slides[current];
      if (titleEl && subEl && s.dataset.title) {
        var apply = function () {
          titleEl.textContent = s.dataset.title;
          subEl.textContent = s.dataset.sub || subEl.textContent;
          if (miniCard) miniCard.classList.remove('swap');
        };
        if (animateText && miniCard && !reduce) {
          miniCard.classList.add('swap');
          setTimeout(apply, 200);
        } else apply();
      }
    };
    var start = function () {
      if (reduce || timer || slides.length < 2) return;
      timer = setInterval(function () { show(current + 1, true); }, 4800);
    };
    var stop = function () { clearInterval(timer); timer = null; };

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { show(k, true); stop(); if (visible) start(); });
    });
    if (heroCard) {
      heroCard.addEventListener('mouseenter', stop);
      heroCard.addEventListener('mouseleave', function () { if (visible && !doc.hidden) start(); });
    }
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stop(); else if (visible) start();
    });
    if (hasIO) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !doc.hidden) start(); else stop();
      }, { threshold: 0.2 }).observe(stage);
    } else start();
    show(0, false);
  }

  /* ---- paralaxe suave do cartão do hero (só com rato) ---- */
  if (heroCard && !reduce && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    var raf = 0;
    heroCard.addEventListener('mousemove', function (e) {
      if (raf) return;
      var r = heroCard.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      var y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      raf = requestAnimationFrame(function () {
        heroCard.style.setProperty('--mx', x.toFixed(3));
        heroCard.style.setProperty('--my', y.toFixed(3));
        raf = 0;
      });
    });
    heroCard.addEventListener('mouseleave', function () {
      heroCard.style.setProperty('--mx', 0);
      heroCard.style.setProperty('--my', 0);
    });
  }
})();
