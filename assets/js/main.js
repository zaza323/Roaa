/* ==========================================================================
   رُواء — سكربت الصفحة
   1) محرّك الخرائط الذهنية: يرسم خطوط الربط بين العقد بـ SVG ويحرّكها بالسكرول
   2) ظهور تدريجي للعناصر (Intersection Observer)
   3) شريط تقدّم السكرول + نافبار + زر واتساب الثابت
   ========================================================================== */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     1) محرّك الخرائط الذهنية
     --------------------------------------------------------------- */

  /** يحوّل موقع عنصر إلى إحداثيات نسبية داخل الحاوية */
  function rel(el, baseRect) {
    var r = el.getBoundingClientRect();
    return {
      x: r.left - baseRect.left,
      y: r.top - baseRect.top,
      w: r.width,
      h: r.height,
      cx: r.left - baseRect.left + r.width / 2,
      cy: r.top - baseRect.top + r.height / 2
    };
  }

  function n(v) { return Math.round(v * 10) / 10; }

  /**
   * يبني مسارات الربط لخريطة واحدة.
   * وضعان:
   *  - عمودي (موبايل): جذع ينزل من العقدة المركزية وتتفرّع منه أذرع لكل عقدة
   *  - أفقي (ديسكتوب): مروحة من حافة العقدة المركزية لكل عقدة فرعية
   */
  function buildMap(mm) {
    var svg = mm.querySelector('.mm__links');
    var root = mm.querySelector('[data-mm-root]');
    var branches = Array.prototype.slice.call(mm.querySelectorAll('[data-mm-branch]'));
    if (!svg || !root || !branches.length) return;

    var baseRect = mm.getBoundingClientRect();
    var W = baseRect.width;
    var H = baseRect.height;
    if (!W || !H) return;

    svg.setAttribute('viewBox', '0 0 ' + n(W) + ' ' + n(H));
    svg.setAttribute('width', n(W));
    svg.setAttribute('height', n(H));

    var R = rel(root, baseRect);
    var B = branches.map(function (el) { return rel(el, baseRect); });

    // هل العقد الفرعية تحت العقدة المركزية (تخطيط الموبايل)؟
    var stacked = B[0].y >= R.y + R.h - 4;

    var paths = [];

    if (stacked) {
      // الجذع على الجهة اللي فيها فراغ (اليمين في RTL)
      var gapR = W - (B[0].x + B[0].w);
      var gapL = B[0].x;
      var onRight = gapR >= gapL;
      var trunkX = onRight
        ? B[0].x + B[0].w + Math.max(gapR / 2, 8)
        : Math.max(gapL / 2, 8);

      var prevY = R.y + R.h;
      for (var i = 0; i < B.length; i++) {
        var b = B[i];
        var by = b.cy;
        var edgeX = onRight ? b.x + b.w : b.x;
        var elbowY = Math.max(prevY + 2, by - 18);
        var d;

        if (i === 0) {
          // من أسفل العقدة المركزية إلى الجذع
          d = 'M ' + n(R.cx) + ' ' + n(R.y + R.h) +
              ' C ' + n(R.cx) + ' ' + n(R.y + R.h + 22) + ', ' +
                      n(trunkX) + ' ' + n(R.y + R.h + 4) + ', ' +
                      n(trunkX) + ' ' + n(Math.min(R.y + R.h + 26, elbowY)) +
              ' L ' + n(trunkX) + ' ' + n(elbowY);
        } else {
          d = 'M ' + n(trunkX) + ' ' + n(prevY) +
              ' L ' + n(trunkX) + ' ' + n(elbowY);
        }
        // كوع مستدير ثم ذراع أفقي للعقدة
        d += ' C ' + n(trunkX) + ' ' + n(by) + ', ' +
                     n(trunkX) + ' ' + n(by) + ', ' +
                     n(edgeX) + ' ' + n(by);

        paths.push(d);
        prevY = by;
      }
    } else {
      // مروحة أفقية
      var branchesCx = B.reduce(function (s, b) { return s + b.cx; }, 0) / B.length;
      var toLeft = branchesCx < R.cx;
      var x1 = toLeft ? R.x : R.x + R.w;

      for (var j = 0; j < B.length; j++) {
        var bb = B[j];
        var x2 = toLeft ? bb.x + bb.w : bb.x;
        var y1 = R.cy;
        var y2 = bb.cy;
        var mx = x1 + (x2 - x1) * 0.5;
        paths.push(
          'M ' + n(x1) + ' ' + n(y1) +
          ' C ' + n(mx) + ' ' + n(y1) + ', ' + n(mx) + ' ' + n(y2) + ', ' + n(x2) + ' ' + n(y2)
        );
      }
    }

    // مزامنة عناصر <path> مع عدد الفروع
    var els = Array.prototype.slice.call(svg.querySelectorAll('path'));
    while (els.length < paths.length) {
      var p = document.createElementNS(SVG_NS, 'path');
      svg.appendChild(p);
      els.push(p);
    }
    while (els.length > paths.length) {
      svg.removeChild(els.pop());
    }

    for (var k = 0; k < paths.length; k++) {
      var el = els[k];
      el.setAttribute('d', paths[k]);
      var len = 0;
      try { len = el.getTotalLength(); } catch (e) { len = 1200; }
      el.style.setProperty('--len', Math.ceil(len + 2));
      el.style.setProperty('--d', (k * 0.17) + 's');
    }

    // تأخير ظهور كل عقدة بعد رسم خطها
    root.style.setProperty('--d', '0s');
    branches.forEach(function (el, idx) {
      el.style.setProperty('--d', (0.34 + idx * 0.17) + 's');
    });
  }

  var maps = Array.prototype.slice.call(document.querySelectorAll('[data-mm] .mm'));

  function buildAll() {
    maps.forEach(buildMap);
  }

  if (maps.length) {
    buildAll();

    // إعادة القياس عند تغيّر المقاسات (تدوير الشاشة، تحميل الخطوط، التفاف النص)
    if ('ResizeObserver' in window) {
      var raf = null;
      var ro = new ResizeObserver(function () {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(buildAll);
      });
      maps.forEach(function (mm) {
        var canvas = mm.querySelector('.mm__canvas');
        if (canvas) ro.observe(canvas);
      });
    } else {
      var t = null;
      window.addEventListener('resize', function () {
        clearTimeout(t);
        t = setTimeout(buildAll, 180);
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(buildAll).catch(function () {});
    }
    window.addEventListener('load', buildAll);
  }

  /* ---------------------------------------------------------------
     2) الظهور التدريجي
     --------------------------------------------------------------- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  function activateMap(mm) {
    buildMap(mm);
    // إطار إضافي حتى يلتقط المتصفح قيم --len الجديدة قبل الانتقال
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { mm.classList.add('is-live'); });
    });
  }

  if (!('IntersectionObserver' in window) || reduced) {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
    maps.forEach(function (mm) { mm.classList.add('is-live'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        revealIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealables.forEach(function (el) { revealIO.observe(el); });

    var mapIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        activateMap(en.target);
        mapIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });

    maps.forEach(function (mm) { mapIO.observe(mm); });
  }

  /* ---------------------------------------------------------------
     3) السكرول: شريط التقدّم + النافبار + زر واتساب الثابت
     --------------------------------------------------------------- */
  var bar = document.getElementById('scrollBar');
  var nav = document.getElementById('nav');
  var wa = document.querySelector('.wa-sticky');
  var hero = document.querySelector('.hero');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('is-stuck', y > 8);
    if (wa && hero) {
      wa.classList.toggle('is-shown', y > hero.offsetHeight * 0.55);
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });

  onScroll();
})();
