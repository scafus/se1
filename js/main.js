/* =========================================================
   SE1 — основная логика
   Этап 1: язык, шапка, мобильное меню.
   Этап 2: интро «Молния».
   Этап 3: силуэты-заглушки, каталог, корзина, оформление заказа.
   Этап 4: хиро-карточки, Mist Trench, лукбук, размерная сетка, футер.
   Этап 5: построчные появления, параллакс, активное меню.
   Доработки: фото товаров, новый логотип, молния «как настоящая» (ткань стоит, едет бегунок).
   ========================================================= */

(function () {
  'use strict';

  var i18n = window.SE1_I18N;

  /* ---------- «Молния расстёгнута» — общее событие ----------
     Хиро-анимация ждёт, пока ткань разойдётся. Если подписаться
     после того, как это уже случилось, функция вызовется сразу. */
  var introOpened = false;
  var introCallbacks = [];
  function markIntroOpen() {
    if (introOpened) return;
    introOpened = true;
    introCallbacks.forEach(function (fn) { fn(); });
    introCallbacks = [];
  }
  function onIntroOpen(fn) {
    if (introOpened) fn(); else introCallbacks.push(fn);
  }

  /* ---------- Плавный скролл Lenis ----------
     Только десктоп с мышью и без «меньше движения». Lenis крутится в одном цикле
     с GSAP и сообщает ScrollTrigger о каждом сдвиге — молния, закреплённый лукбук
     и все анимации по скроллу работают как раньше, только мягче. */
  var lenis = null;
  function initLenis() {
    if (!window.Lenis || !window.gsap || !window.ScrollTrigger) return;
    var mq = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return;
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // Прокрутка к координате: через Lenis, если он включён, иначе — обычная
  function scrollToY(y, smooth) {
    if (lenis) lenis.scrollTo(y, { immediate: !smooth, force: true });
    else window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' });
  }
  // Пока открыта корзина или окно — страница (и Lenis) стоят
  function lockScroll(on) {
    document.documentElement.classList.toggle('is-locked', on);
    if (lenis) { if (on) lenis.stop(); else lenis.start(); }
  }

  /* ---------- Язык ---------- */
  function initLang() {
    var buttons = document.querySelectorAll('[data-lang]');

    function syncButtons(lang) {
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        i18n.setLang(btn.getAttribute('data-lang'));
      });
    });

    i18n.onChange(syncButtons);
    i18n.setLang(i18n.lang); // применяем сохранённый язык при загрузке
  }

  /* ---------- Шапка: фон появляется после начала прокрутки ----------
     На телефоне (≤768px) ещё:
     - .is-compact — как только начали листать, полоса объявлений уезжает,
       шапка поднимается на её место;
     - .is-tucked — листаем вниз: шапка прячется, вверх — показывается.
       Не прячем, пока открыт бургер или корзина/окно, и пока идёт интро-молния. */
  var mobileMQ = window.matchMedia('(max-width: 768px)');

  function initHeader() {
    var header = document.getElementById('site-header');
    if (!header) return;
    var burger = document.getElementById('burger');
    var root = document.documentElement;
    var lastY = window.scrollY;

    // Конец интро: пока молния расстёгивается, шапку не трогаем
    function introEnd() {
      var reveal = document.querySelector('.reveal');
      var spacer = document.querySelector('.reveal__spacer');
      if (!reveal || !spacer || !spacer.offsetHeight) return 0;
      return reveal.offsetTop + spacer.offsetHeight;
    }
    function mustStay() {
      return (burger && burger.getAttribute('aria-expanded') === 'true') || root.classList.contains('is-locked');
    }

    var ticking = false;
    function update() {
      ticking = false;
      var y = Math.max(0, window.scrollY);
      header.classList.toggle('is-scrolled', y > 20);
      if (!mobileMQ.matches) {
        header.classList.remove('is-compact', 'is-tucked');
        lastY = y;
        return;
      }
      header.classList.toggle('is-compact', y > 4);
      var dy = y - lastY;
      if (mustStay() || y < introEnd() + 40) {
        header.classList.remove('is-tucked');
        lastY = y;
      } else if (Math.abs(dy) > 8) {        // небольшой порог — чтобы не дёргалась от дрожи пальца
        header.classList.toggle('is-tucked', dy > 0);
        lastY = y;
      }
    }
    if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', update);
    if (burger) burger.addEventListener('click', function () { requestAnimationFrame(update); });
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ---------- Мобильное меню ---------- */
  function initBurger() {
    var burger = document.getElementById('burger');
    var nav = document.getElementById('site-nav');
    if (!burger || !nav) return;

    function setOpen(open) {
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    }

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });

    // Закрываем меню по клику на пункт и по Esc
    nav.addEventListener('click', function (e) {
      // переключатель языка в меню (телефон) меню не закрывает
      if (e.target.closest('a, button') && !e.target.closest('[data-lang]')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });
  }

  /* =========================================================
     ИНТРО «МОЛНИЯ»
     Как у настоящей зипки:
     - ТКАНЬ НЕ ДВИГАЕТСЯ. Это один неподвижный слой на весь экран (вместе с биркой).
     - Едет только бегунок — сверху вниз по центру. Над ним раскрывается разрез,
       ниже — молния застёгнута.
     - Разрез — две кривые Безье от верхнего края к бегунку: у бегунка края почти
       прямые, к верху мягко выгибаются наружу. Чем ниже бегунок, тем шире верх.
     - Ткань «вырезается» через clip-path: path(evenodd, «экран минус разрез»).
     - На canvas поверх ткани рисуются: тесьма со строчкой, светлая кромка, тень
       внутрь разреза, затемнение сайта в глубине, складки натяжения и зубчики.
     - Финал: бегунок уходит вниз за экран, верхние точки краёв — за левый и правый
       край, ткань расходится и слой интро скрывается.
     - Прокрутка задаёт цель (0…1), а бегунок догоняет её с инерцией в одном
       requestAnimationFrame-цикле, который работает только пока есть движение.
     ========================================================= */
  function initIntro() {
    var zip = document.getElementById('intro');
    var header = document.getElementById('site-header');
    var skip = document.getElementById('intro-skip');
    var root = document.documentElement;
    if (!zip) return;

    // Простое исчезновение — если GSAP не загрузился или включено «меньше движения»
    function staticIntro(withFade) {
      root.classList.add('zip-static');
      header.classList.remove('is-hidden');
      setTimeout(markIntroOpen, withFade ? 500 : 300);
      if (withFade && window.gsap) {
        gsap.to(zip, { autoAlpha: 0, duration: .8, delay: .3, ease: 'power1.out' });
      } else {
        zip.style.transition = 'opacity .6s';
        zip.style.opacity = '0';
        setTimeout(function () { zip.style.visibility = 'hidden'; }, 650);
      }
    }

    if (!window.gsap || !window.ScrollTrigger) {
      // Например, нет интернета и CDN не открылся — сайт всё равно работает
      staticIntro(false);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Молнию показываем при каждом заходе: начинаем с самого верха
    // (если в адресе есть якорь, например #catalog, — уважаем его)
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) window.scrollTo(0, 0);

    var mm = gsap.matchMedia();
    mm.add({
      any: 'all',   // всегда true — иначе GSAP не запустит функцию, если ни одно условие не совпало
      reduce: '(prefers-reduced-motion: reduce)',
      mobile: '(max-width: 767px)'
    }, function (ctx) {
      if (ctx.conditions.reduce) {
        staticIntro(true);
        ScrollTrigger.refresh();
        return function () {
          root.classList.remove('zip-static');
          gsap.set(zip, { clearProps: 'all' });
        };
      }
      return runZipper(ctx.conditions.mobile);
    });

    /* ---------- Сама молния ---------- */
    function runZipper(mobile) {
      var fabric = document.getElementById('zip-fabric');
      var canvas = document.getElementById('zip-canvas');
      var c = canvas.getContext('2d');
      var slider = zip.querySelector('.zip__slider');
      var tab = zip.querySelector('.zip__tab');
      var glintBody = zip.querySelector('.zip__glint:not(.zip__glint--tab)');
      var glintTab = zip.querySelector('.zip__glint--tab');
      var fades = Array.prototype.slice.call(zip.querySelectorAll('.zip__hint, .zip__corner'));
      var spacer = document.querySelector('.reveal__spacer');

      // Настройки: на телефоне зубчики крупнее и реже, без складок и пружины
      var CFG = mobile
        ? { pitch: 16, toothLen: 12, toothW: 6.5, tape: 9, dprMax: 1.5, folds: false, spring: false, follow: 10 }
        : { pitch: 11, toothLen: 10, toothW: 5, tape: 12, dprMax: 2, folds: true, spring: true, follow: 7 };
      var OPEN_END = 0.8;     // до 80% прокрутки бегунок едет по экрану, дальше — финал

      var W = 0, H = 0, dpr = 1;
      var target = 0;         // прогресс прокрутки 0…1
      var cur = 0;            // прогресс, который «догоняет» прокрутку
      var sy = 0, prevSy = null, speed = 0, tilt = 0;
      var tabAngle = 0, tabVel = 0;
      var raf = 0, lastT = 0, hidden = false;
      var toothSprite = null;

      header.classList.add('is-hidden');

      /* --- размеры и заготовка зубчика --- */
      function resize() {
        W = window.innerWidth;
        H = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, CFG.dprMax);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        toothSprite = makeTooth();
        kick();
      }

      // Один хромированный зубчик рисуем заранее, потом только расставляем копии.
      // В заготовке: ось X — вдоль края молнии (толщина), ось Y — поперёк (длина зубчика).
      function makeTooth() {
        var w = CFG.toothW, h = CFG.toothLen;
        var cv = document.createElement('canvas');
        cv.width = Math.ceil(w * dpr) + 2;
        cv.height = Math.ceil(h * dpr) + 2;
        var t = cv.getContext('2d');
        t.translate(1, 1);
        t.scale(dpr, dpr);
        var r = w * .38;
        function shape() {
          t.beginPath();
          t.moveTo(r, 0); t.lineTo(w - r, 0); t.quadraticCurveTo(w, 0, w, r);
          t.lineTo(w, h - r); t.quadraticCurveTo(w, h, w - r, h);
          t.lineTo(r, h); t.quadraticCurveTo(0, h, 0, h - r);
          t.lineTo(0, r); t.quadraticCurveTo(0, 0, r, 0);
          t.closePath();
        }
        // хром: яркий блик, холодное серебро, почти чёрный рефлекс
        var g = t.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#F4F7FA');
        g.addColorStop(.3, '#B9C2CA');
        g.addColorStop(.55, '#2C3238');
        g.addColorStop(.78, '#0F1215');
        g.addColorStop(1, '#8F99A3');
        shape(); t.fillStyle = g; t.fill();
        // кончик зубчика светлее, основание темнее
        var g2 = t.createLinearGradient(0, 0, 0, h);
        g2.addColorStop(0, 'rgba(0,0,0,.35)');
        g2.addColorStop(.55, 'rgba(0,0,0,0)');
        g2.addColorStop(1, 'rgba(255,255,255,.35)');
        shape(); t.fillStyle = g2; t.fill();
        t.lineWidth = .6; t.strokeStyle = 'rgba(5,7,9,.9)'; shape(); t.stroke();
        return cv;
      }

      // Поставить зубчик: base — точка на краю, n — нормаль (куда торчит зубчик)
      function tooth(bx, by, nx, ny) {
        var len = CFG.toothLen, w = CFG.toothW;
        var cx = bx + nx * (len / 2 - 1.5), cy = by + ny * (len / 2 - 1.5);
        if (cx < -20 || cx > W + 20 || cy < -20 || cy > H + 20) return;
        // поворот: ось Y заготовки → нормаль n
        var cos = ny, sin = -nx;
        c.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * cx, dpr * cy);
        c.drawImage(toothSprite, -w / 2, -len / 2, w + 2 / dpr, len + 2 / dpr);
      }

      /* --- геометрия разреза для прогресса p --- */
      function smooth(x) { return x * x * (3 - 2 * x); }
      function geometry(p) {
        var cx = W / 2, s0 = H * (mobile ? .16 : .12);
        var maxA = W * (mobile ? .4 : .42), a, topY, by;
        if (p <= OPEN_END) {
          var t = p / OPEN_END;
          by = s0 + (H * .97 - s0) * t;
          a = 10 + (maxA - 10) * Math.pow(t, .85);    // чем ниже бегунок, тем шире верх
          topY = -4;
        } else {
          var u = smooth((p - OPEN_END) / (1 - OPEN_END));
          by = H * .97 + (H * 1.35) * u;              // точка бегунка уходит вниз за экран
          a = maxA + (W * 1.35 - maxA) * u;           // верхние точки — за края экрана
          topY = -4 - H * .5 * u;
        }
        // Безье от бегунка (B) к верхней точке (T):
        // c2 лежит на прямой B→T (у бегунка край почти прямой),
        // c1 строго под T (у верха край выгибается наружу)
        function edge(side) {
          var Tx = cx + side * a;
          var B = [cx, by], T = [Tx, topY];
          var c2 = [cx + (Tx - cx) * .32, by + (topY - by) * .32];
          var c1 = [Tx, topY + (by - topY) * .4];
          return [B, c2, c1, T];   // порядок: от бегунка вверх
        }
        return { cx: cx, by: by, topY: topY, a: a, L: edge(-1), R: edge(1), t: Math.min(1, p / OPEN_END), u: p > OPEN_END ? (p - OPEN_END) / (1 - OPEN_END) : 0 };
      }

      function bez(P, t) {
        var m = 1 - t, a = m * m * m, b = 3 * m * m * t, d = 3 * m * t * t, e = t * t * t;
        return [a * P[0][0] + b * P[1][0] + d * P[2][0] + e * P[3][0],
                a * P[0][1] + b * P[1][1] + d * P[2][1] + e * P[3][1]];
      }
      // Точки кривой с равным шагом по длине: [x, y, tx, ty] (tx,ty — касательная)
      function samplesBySpacing(P, step) {
        var N = 64, pts = [], len = [0], i;
        for (i = 0; i <= N; i++) pts.push(bez(P, i / N));
        for (i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        var total = len[N], out = [], j = 1;
        for (var s = step * .5; s < total; s += step) {
          while (j < N && len[j] < s) j++;
          var k = (s - len[j - 1]) / ((len[j] - len[j - 1]) || 1);
          var x = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k;
          var y = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k;
          var dx = pts[j][0] - pts[j - 1][0], dy = pts[j][1] - pts[j - 1][1], dl = Math.hypot(dx, dy) || 1;
          out.push([x, y, dx / dl, dy / dl]);
        }
        return out;
      }
      function polyline(P, n) { var a = []; for (var i = 0; i <= n; i++) a.push(bez(P, i / n)); return a; }

      function cutPath(g) {
        var p = new Path2D(), L = g.L, R = g.R;
        p.moveTo(L[3][0], L[3][1]);
        p.bezierCurveTo(L[2][0], L[2][1], L[1][0], L[1][1], L[0][0], L[0][1]);
        p.bezierCurveTo(R[1][0], R[1][1], R[2][0], R[2][1], R[3][0], R[3][1]);
        p.closePath();
        return p;
      }
      function f1(v) { return Math.round(v * 10) / 10; }
      function clipString(g) {
        var L = g.L, R = g.R;
        return 'path(evenodd, "M0 0H' + W + 'V' + H + 'H0Z' +
          'M' + f1(L[3][0]) + ' ' + f1(L[3][1]) +
          'C' + f1(L[2][0]) + ' ' + f1(L[2][1]) + ' ' + f1(L[1][0]) + ' ' + f1(L[1][1]) + ' ' + f1(L[0][0]) + ' ' + f1(L[0][1]) +
          'C' + f1(R[1][0]) + ' ' + f1(R[1][1]) + ' ' + f1(R[2][0]) + ' ' + f1(R[2][1]) + ' ' + f1(R[3][0]) + ' ' + f1(R[3][1]) + 'Z")';
      }

      // Сдвинутая параллельно кривая (для тесьмы и строчки): side=-1 левая, 1 правая
      function offsetLine(pts, side, d) {
        var out = [];
        for (var i = 0; i < pts.length; i++) {
          var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
          var tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
          tx /= l; ty /= l;
          // нормаль внутрь разреза: для левого края (-ty, tx), для правого (ty, -tx)
          var nx = side < 0 ? -ty : ty, ny = side < 0 ? tx : -tx;
          out.push([pts[i][0] + nx * d, pts[i][1] + ny * d]);
        }
        return out;
      }
      function strokePts(pts) {
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke();
      }

      /* --- кадр --- */
      function draw(g) {
        var tape = CFG.tape;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, W, H);

        var cut = cutPath(g);
        var linesL = polyline(g.L, 40), linesR = polyline(g.R, 40);
        var open = g.t, fin = g.u;

        // 1) внутри разреза: затемнение сайта (светлеет по мере раскрытия) и тень от краёв
        c.save();
        c.clip(cut);
        c.fillStyle = 'rgba(5, 8, 12, ' + (0.55 * Math.pow(1 - Math.min(1, open * .7 + fin), 1.2)).toFixed(3) + ')';
        c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgb(5, 8, 12)';
        c.lineCap = 'round';
        var passes = mobile ? [[1, .28]] : [[1, .1], [.55, .14], [.25, .2]];
        [linesL, linesR].forEach(function (pts) {
          // тень шире вверху и уже у бегунка: рисуем кусками с разной толщиной
          for (var i = 0; i < pts.length - 1; i++) {
            var k = i / (pts.length - 1);                 // 0 у бегунка → 1 у верха
            var w = (mobile ? 18 : 14) + (mobile ? 30 : 80) * k;
            passes.forEach(function (ps) {
              c.globalAlpha = ps[1] * (1 - fin * .8);
              c.lineWidth = w * ps[0];
              c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke();
            });
          }
        });
        c.globalAlpha = 1;
        c.restore();

        // 2) складки натяжения: от бегунка вверх-в-стороны (только десктоп)
        if (CFG.folds && open > .02 && fin < 1) {
          var k = Math.min(1, open * 3) * (1 - fin);
          c.save();
          var fab = new Path2D(); fab.rect(0, 0, W, H); fab.addPath(cut);
          c.clip(fab, 'evenodd');
          [26, 38, 50, 62].forEach(function (deg, i) {
            var r = deg * Math.PI / 180, len = H * (.16 + i * .035) * (.6 + .4 * open);
            [-1, 1].forEach(function (side) {
              var x0 = g.cx + side * 8, y0 = g.by - 6;
              var x1 = x0 + side * Math.sin(r) * len, y1 = y0 - Math.cos(r) * len;
              var px = Math.cos(r) * 3 * side, py = Math.sin(r) * 3;    // сдвиг для тёмной полоски
              var gl = c.createLinearGradient(x0, y0, x1, y1);
              gl.addColorStop(0, 'rgba(225, 235, 245, ' + (.07 * k).toFixed(3) + ')');
              gl.addColorStop(1, 'rgba(225, 235, 245, 0)');
              c.strokeStyle = gl; c.lineWidth = 2.5;
              c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
              var gd = c.createLinearGradient(x0, y0, x1, y1);
              gd.addColorStop(0, 'rgba(0, 0, 0, ' + (.16 * k).toFixed(3) + ')');
              gd.addColorStop(1, 'rgba(0, 0, 0, 0)');
              c.strokeStyle = gd; c.lineWidth = 3.5;
              c.beginPath(); c.moveTo(x0 + px, y0 + py); c.lineTo(x1 + px, y1 + py); c.stroke();
            });
          });
          c.restore();
        }

        // 3) тесьма и строчка вдоль раскрытых краёв (со стороны ткани)
        c.lineCap = 'butt';
        [[linesL, -1], [linesR, 1]].forEach(function (e) {
          c.strokeStyle = 'rgba(10, 16, 22, .45)';
          c.lineWidth = tape;
          strokePts(offsetLine(e[0], e[1], -tape / 2));
          c.strokeStyle = 'rgba(205, 218, 230, .32)';
          c.lineWidth = 1;
          c.setLineDash([4, 3]);
          strokePts(offsetLine(e[0], e[1], -tape + 3));
          c.setLineDash([]);
          // светлая кромка — толщина ткани
          c.strokeStyle = 'rgba(226, 234, 241, .42)';
          c.lineWidth = 1.5;
          strokePts(e[0]);
        });

        // 4) застёгнутая часть ниже бегунка: двойная тесьма и сомкнутые зубчики
        if (g.by < H + 20) {
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.fillStyle = 'rgba(10, 16, 22, .45)';
          c.fillRect(g.cx - tape, g.by, tape * 2, H - g.by + 20);
          c.strokeStyle = 'rgba(205, 218, 230, .32)';
          c.lineWidth = 1;
          c.setLineDash([4, 3]);
          c.beginPath();
          c.moveTo(g.cx - tape + 3, g.by); c.lineTo(g.cx - tape + 3, H);
          c.moveTo(g.cx + tape - 3, g.by); c.lineTo(g.cx + tape - 3, H);
          c.stroke();
          c.setLineDash([]);
          var half = CFG.pitch / 2, side = -1;
          for (var y = g.by + 4; y < H + 10; y += half) {
            tooth(g.cx + side * (CFG.toothLen * .42), y, -side, 0);
            side = -side;
          }
        }

        // 5) зубчики по раскрытым краям: равный шаг по длине кривой, поворот по касательной
        [[g.L, -1], [g.R, 1]].forEach(function (e) {
          var pts = samplesBySpacing(e[0], CFG.pitch);
          for (var i = 0; i < pts.length; i++) {
            var q = pts[i];
            var nx = e[1] < 0 ? -q[3] : q[3], ny = e[1] < 0 ? q[2] : -q[2];   // нормаль внутрь разреза
            tooth(q[0], q[1], nx, ny);
          }
        });
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      /* --- цикл анимации --- */
      function frame(now) {
        raf = 0;
        var dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016);
        lastT = now;

        // бегунок догоняет прокрутку с инерцией
        cur += (target - cur) * (1 - Math.exp(-dt * CFG.follow));
        if (Math.abs(target - cur) < .0004) cur = target;

        var g = geometry(cur);
        sy = g.by;

        // скорость и наклон бегунка, пружина язычка
        var newSpeed = prevSy == null ? 0 : (sy - prevSy) / dt;
        prevSy = sy;
        var dv = newSpeed - speed;
        speed = newSpeed;
        var tiltTarget = Math.max(-8, Math.min(8, speed * .006));
        tilt += (tiltTarget - tilt) * Math.min(1, dt * 10);
        if (CFG.spring) {
          tabVel += -dv * .05;                                   // рывок раскачивает язычок
          tabVel += (-70 * tabAngle - 5.5 * tabVel) * dt;         // пружина с затуханием
          tabAngle += tabVel * dt;
          tabAngle = Math.max(-24, Math.min(24, tabAngle));
        }

        render(g);

        var settled = cur === target && Math.abs(tabAngle) < .05 && Math.abs(tabVel) < .05 && Math.abs(tilt) < .05;
        if (!settled) raf = requestAnimationFrame(frame);
        else { lastT = 0; prevSy = null; speed = 0; tilt = 0; tabVel = 0; tabAngle = 0; }
      }

      function render(g) {
        // полностью раскрыто — прячем слой интро и ничего не рисуем
        var done = cur >= .995;
        if (done !== hidden) {
          hidden = done;
          zip.style.visibility = done ? 'hidden' : '';
        }
        header.classList.toggle('is-hidden', cur < .92);
        if (cur > .3) markIntroOpen();     // хиро начинает проявляться прямо в разрезе
        if (done) return;

        fabric.style.clipPath = clipString(g);
        fabric.style.webkitClipPath = fabric.style.clipPath;
        draw(g);

        var anchor = slider.offsetWidth * 20 / 64;
        slider.style.transform = 'translate3d(0,' + (g.by - anchor).toFixed(1) + 'px,0) rotate(' + tilt.toFixed(2) + 'deg)';
        if (tab) tab.style.transform = 'rotate(' + tabAngle.toFixed(2) + 'deg)';
        // блики на хроме «ловят свет» при движении
        if (glintBody) glintBody.setAttribute('transform', 'translate(' + (-4 + 26 * g.t + tilt * .6).toFixed(1) + ' 0)');
        if (glintTab) glintTab.setAttribute('transform', 'translate(' + (3 - 15 * g.t).toFixed(1) + ' ' + (-10 + 22 * g.t).toFixed(1) + ')');

        // подсказки исчезают в начале, кнопка «Skip intro» — к финалу
        var fadeOut = Math.max(0, 1 - cur / .08);
        fades.forEach(function (el) { el.style.opacity = fadeOut; el.style.visibility = fadeOut ? '' : 'hidden'; });
        var skipOp = Math.max(0, Math.min(1, (.9 - cur) / .1));
        skip.style.opacity = skipOp;
        skip.style.visibility = skipOp ? '' : 'hidden';
      }

      function kick() { if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); } }

      var st = ScrollTrigger.create({
        trigger: '.reveal',
        start: 'top top',
        end: function () { return '+=' + spacer.offsetHeight; },
        invalidateOnRefresh: true,
        onUpdate: function (self) { target = self.progress; kick(); },
        onRefresh: function (self) { target = self.progress; kick(); }
      });
      target = cur = st.progress;

      // Кнопка «Skip intro»: прыгаем в конец интро, бегунок плавно доедет сам
      function onSkip() {
        scrollToY(st.end + 2, false);
        var hero = document.getElementById('hero');
        if (hero) hero.focus({ preventScroll: true });
      }
      skip.addEventListener('click', onSkip);
      window.addEventListener('resize', resize);
      resize();

      // уборка, если сменился брейкпоинт (десктоп ↔ телефон) или включили reduced motion
      return function () {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        st.kill();
        skip.removeEventListener('click', onSkip);
        window.removeEventListener('resize', resize);
        header.classList.remove('is-hidden');
        zip.style.visibility = '';
        fabric.style.clipPath = '';
        fabric.style.webkitClipPath = '';
        slider.style.transform = '';
        if (tab) tab.style.transform = '';
        [skip].concat(fades).forEach(function (el) { el.style.opacity = ''; el.style.visibility = ''; });
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, canvas.width, canvas.height);
      };
    }

    // Когда загрузятся шрифты, размеры могут поменяться — пересчитываем
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }

  /* =========================================================
     ФОТО ТОВАРОВ
     productVisual(p, { eager: true }) — фото первого экрана грузится сразу,
     остальные — лениво (loading="lazy"), когда до них долистают.
     ========================================================= */
  function productVisual(p, opts) {
    opts = opts || {};
    var alt = opts.alt != null ? opts.alt : p.name;
    return '<img class="product-img" src="' + p.image + '" alt="' + escapeHtml(alt) + '"' +
      ' width="1122" height="1402" decoding="async"' +
      (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
  }

  /* ---------- Цены по языку ----------
     EN — фунты как есть (£120). RU — рубли по фиксированному курсу:
     £ × 105, вверх до сотни, минус 10 (£120 → 12 590 ₽).
     Все суммы (строки корзины, итог, порог доставки) считаются уже в валюте языка,
     чтобы строки корзины сходились с итогом. */
  var RUB_RATE = 105;
  var NBSP = ' ';
  function toRub(gbp) { return Math.ceil(gbp * RUB_RATE / 100) * 100 - 10; }
  function isRub() { return i18n.lang === 'ru'; }
  // Цена товара (в фунтах из products.js) → число в валюте текущего языка
  function localPrice(gbp) { return isRub() ? toRub(gbp) : gbp; }
  // Число в валюте текущего языка → строка: «£120» или «12 590 ₽»
  function formatMoney(v) {
    if (!isRub()) return '£' + v;
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) + NBSP + '₽';
  }
  function formatPrice(gbp) { return formatMoney(localPrice(gbp)); }
  // Порог бесплатной доставки: £150 / 15 000 ₽
  function freeShipping() { return isRub() ? 15000 : 150; }

  // Тип вещи под названием: «Зипка», «Худи»… (type — если задан, иначе category)
  function productType(p) { return i18n.t('type.' + (p.type || p.category)); }

  function findProduct(id) {
    for (var i = 0; i < window.SE1_PRODUCTS.length; i++) {
      if (window.SE1_PRODUCTS[i].id === id) return window.SE1_PRODUCTS[i];
    }
    return null;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* =========================================================
     ДИАЛОГИ (корзина, позже — размерная сетка)
     Общий помощник: открытие/закрытие, Esc, «ловушка фокуса»
     (Tab не уходит за пределы панели), возврат фокуса.
     ========================================================= */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function createDialog(root, panel, opts) {
    opts = opts || {};
    var lastFocus = null;
    var closeTimer = null;

    function visibleFocusables() {
      return Array.prototype.filter.call(panel.querySelectorAll(FOCUSABLE), function (el) {
        return el.offsetParent !== null;
      });
    }

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var items = visibleFocusables();
      if (!items.length) { e.preventDefault(); panel.focus(); return; }
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }

    function open() {
      clearTimeout(closeTimer);
      lastFocus = document.activeElement;
      root.hidden = false;
      lockScroll(true);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.add('is-open'); });
      });
      document.addEventListener('keydown', onKey);
      var target = (opts.initialFocus && opts.initialFocus()) || panel;
      setTimeout(function () { target.focus({ preventScroll: true }); }, 30);
      if (opts.onOpen) opts.onOpen();
    }

    function close() {
      if (root.hidden) return;
      root.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      lockScroll(false);
      closeTimer = setTimeout(function () {
        root.hidden = true;
        if (opts.onClosed) opts.onClosed();
      }, 450);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    return { open: open, close: close, isOpen: function () { return !root.hidden; } };
  }

  /* =========================================================
     КОРЗИНА: данные
     Храним массив { id, size, qty } в localStorage.
     ========================================================= */
  var CART_KEY = 'se1-cart';
  var cart = [];
  var cartListeners = [];

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      cart = Array.isArray(raw) ? raw.filter(function (it) {
        return it && findProduct(it.id) && it.size && it.qty > 0;
      }) : [];
    } catch (e) { cart = []; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* приватный режим */ }
  }
  function cartChanged() {
    saveCart();
    cartListeners.forEach(function (fn) { fn(); });
  }
  function cartCount() {
    return cart.reduce(function (sum, it) { return sum + it.qty; }, 0);
  }
  function cartTotal() {
    return cart.reduce(function (sum, it) { return sum + localPrice(findProduct(it.id).price) * it.qty; }, 0);
  }
  function addToCart(id, size) {
    var found = cart.filter(function (it) { return it.id === id && it.size === size; })[0];
    if (found) found.qty = Math.min(found.qty + 1, 9);
    else cart.push({ id: id, size: size, qty: 1 });
    cartChanged();
  }
  function changeQty(index, delta) {
    var it = cart[index];
    if (!it) return;
    it.qty = Math.max(1, Math.min(9, it.qty + delta));
    cartChanged();
  }
  function removeItem(index) {
    cart.splice(index, 1);
    cartChanged();
  }
  function clearCart() {
    cart = [];
    cartChanged();
  }

  /* ---------- Тост «Добавлено» ---------- */
  var toastTimer = null;
  function showToast(text) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerHTML =
      '<span class="toast__mark" aria-hidden="true"></span>' +
      '<span class="toast__text">' + escapeHtml(text) + '</span>' +
      '<button type="button" class="toast__btn" data-toast-open>' + escapeHtml(i18n.t('toast.view')) + '</button>';
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3200);
  }

  /* ---------- Кнопка корзины в шапке: «Bag (1)» / «Корзина (1)» ---------- */
  function updateCartCount(animate) {
    var el = document.getElementById('cart-count');
    if (!el) return;
    el.textContent = i18n.t('header.bag', { n: cartCount() });
    if (animate) {
      el.classList.remove('is-bump');
      void el.offsetWidth;          // перезапуск CSS-анимации
      el.classList.add('is-bump');
    }
  }

  /* =========================================================
     КАТАЛОГ
     Карточка = фото + название + цена.
     - Клик/тап по карточке открывает быстрый просмотр (initQuickView).
     - При наведении мышью снизу фото выезжает полоса с размерами:
       клик по размеру сразу кладёт вещь в корзину.
     ========================================================= */
  var activeFilter = 'all';

  function sizeLabel(p, size) {
    return p.sizes.length === 1 ? i18n.t('card.oneSize') : size;
  }

  function cardHTML(p, index) {
    var name = escapeHtml(p.name);
    var num = (index + 1 < 10 ? '0' : '') + (index + 1);

    var quick = p.sizes.map(function (s) {
      return '<button type="button" class="quick-add__size" data-quick-add="' + p.id + '" data-size="' + s + '"' +
             ' aria-label="' + escapeHtml(i18n.t('card.quickAddSize', { name: p.name, size: sizeLabel(p, s) })) + '">' +
             escapeHtml(sizeLabel(p, s)) + '</button>';
    }).join('');

    return '<article class="card" data-id="' + p.id + '" data-category="' + p.category + '">' +
      '<button type="button" class="card__open" data-quick-view="' + p.id + '"' +
        ' aria-label="' + escapeHtml(i18n.t('card.open', { name: p.name })) + '"></button>' +
      '<div class="card__media">' + productVisual(p) +
        '<span class="card__num" aria-hidden="true">' + num + '</span>' +
        '<div class="quick-add" role="group" aria-label="' + escapeHtml(i18n.t('card.quickAdd')) + ' — ' + name + '">' + quick + '</div>' +
      '</div>' +
      '<div class="card__body">' +
        '<div class="card__title">' +
          '<span class="card__type">' + escapeHtml(productType(p)) + '</span>' +
          '<h3 class="card__name">' + name + '</h3>' +
        '</div>' +
        '<span class="card__price">' + formatPrice(p.price) + '</span>' +
      '</div>' +
    '</article>';
  }

  function renderCatalog() {
    var grid = document.getElementById('catalog-grid');
    if (!grid) return;
    grid.innerHTML = window.SE1_PRODUCTS.map(cardHTML).join('');
    applyFilter(false);
  }

  function applyFilter(animate) {
    var grid = document.getElementById('catalog-grid');
    var shown = 0;
    grid.querySelectorAll('.card').forEach(function (card) {
      var match = activeFilter === 'all' || card.getAttribute('data-category') === activeFilter;
      card.hidden = !match;
      if (match) {
        shown++;
        if (animate) {
          card.classList.remove('is-in');
          void card.offsetWidth;
          card.style.animationDelay = (shown * 40) + 'ms';
          card.classList.add('is-in');
        }
      }
    });
    var count = document.getElementById('catalog-count');
    if (count) count.textContent = i18n.t('catalog.count', { n: shown });
    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === activeFilter));
    });
  }

  function initCatalog() {
    renderCatalog();

    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        applyFilter(true);
      });
    });

    // Быстрое добавление: размер из полосы → сразу в корзину
    document.getElementById('catalog-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-quick-add]');
      if (!btn) return;
      e.stopPropagation();
      addProduct(btn.getAttribute('data-quick-add'), btn.getAttribute('data-size'));
    });

    i18n.onChange(renderCatalog);
  }

  function addProduct(id, size) {
    var p = findProduct(id);
    addToCart(id, size);
    updateCartCount(true);
    showToast(i18n.t('toast.added', { name: p.name, size: sizeLabel(p, size) }));
  }

  /* =========================================================
     КОРЗИНА: панель
     ========================================================= */
  function cartItemHTML(it, index) {
    var p = findProduct(it.id);
    var name = escapeHtml(p.name);
    var sizeLabel = p.sizes.length === 1 ? i18n.t('card.oneSize') : it.size;
    return '<li class="cart-item">' +
      '<div class="cart-item__thumb">' + productVisual(p) + '</div>' +
      '<div class="cart-item__info">' +
        '<p class="cart-item__name">' + name + '</p>' +
        '<p class="cart-item__type">' + escapeHtml(productType(p)) + '</p>' +
        '<p class="tech">' + escapeHtml(i18n.t('cart.size')) + ': ' + escapeHtml(sizeLabel) + ' · ' + escapeHtml(p.colorName[i18n.lang]) + '</p>' +
        '<div class="qty" role="group" aria-label="' + escapeHtml(i18n.t('cart.qty')) + '">' +
          '<button type="button" class="qty__btn" data-dec="' + index + '" aria-label="' + escapeHtml(i18n.t('cart.dec', { name: p.name })) + '"' + (it.qty <= 1 ? ' disabled' : '') + '>−</button>' +
          '<span class="qty__val" aria-live="polite">' + it.qty + '</span>' +
          '<button type="button" class="qty__btn" data-inc="' + index + '" aria-label="' + escapeHtml(i18n.t('cart.inc', { name: p.name })) + '"' + (it.qty >= 9 ? ' disabled' : '') + '>+</button>' +
        '</div>' +
      '</div>' +
      '<div class="cart-item__side">' +
        '<p class="cart-item__price">' + formatMoney(localPrice(p.price) * it.qty) + '</p>' +
        '<button type="button" class="cart-item__remove" data-remove="' + index + '" aria-label="' + escapeHtml(i18n.t('cart.removeAria', { name: p.name, size: sizeLabel })) + '">' + escapeHtml(i18n.t('cart.remove')) + '</button>' +
      '</div>' +
    '</li>';
  }

  function renderCart() {
    var list = document.getElementById('cart-list');
    var empty = document.getElementById('cart-empty');
    var foot = document.getElementById('cart-foot');
    if (!list) return;
    list.innerHTML = cart.map(cartItemHTML).join('');
    var isEmpty = cart.length === 0;
    empty.hidden = !isEmpty;
    foot.hidden = isEmpty;
    list.hidden = isEmpty;
    document.getElementById('cart-total').textContent = formatMoney(cartTotal());
    document.getElementById('checkout-total').textContent = formatMoney(cartTotal());
    document.getElementById('cart-head-count').textContent = '(' + cartCount() + ')';

    // Прогресс до бесплатной доставки (от £150 / 15 000 ₽ — порог по языку)
    var FREE_SHIPPING = freeShipping();
    var total = cartTotal(), left = Math.max(0, FREE_SHIPPING - total);
    document.getElementById('ship-text').textContent = left > 0
      ? i18n.t('ship.left', { n: formatMoney(left) })
      : i18n.t('ship.free');
    document.getElementById('ship-fill').style.setProperty('--p', Math.min(1, total / FREE_SHIPPING).toFixed(3));
  }

  function initCart() {
    var root = document.getElementById('cart');
    var panel = root.querySelector('.drawer__panel');
    var form = document.getElementById('checkout-form');

    function setView(view) {
      panel.setAttribute('data-view', view);
      var focusTarget = {
        cart: panel,
        checkout: document.getElementById('co-name'),
        success: document.getElementById('success-title')
      }[view];
      if (focusTarget) setTimeout(function () { focusTarget.focus({ preventScroll: true }); }, 20);
    }

    var dialog = createDialog(root, panel);

    loadCart();
    renderCart();
    updateCartCount(false);
    cartListeners.push(renderCart);
    i18n.onChange(renderCart);
    i18n.onChange(function () { updateCartCount(false); });

    // Корзина всегда открывается со списка товаров
    function openCart() {
      panel.setAttribute('data-view', 'cart');
      dialog.open();
    }
    document.getElementById('cart-open').addEventListener('click', openCart);

    // Закрытие: крестик, фон, кнопки «Вернуться»
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-cart]')) {
        dialog.close();
        return;
      }
      var go = e.target.closest('[data-view-go]');
      if (go) { setView(go.getAttribute('data-view-go')); return; }

      var dec = e.target.closest('[data-dec]');
      var inc = e.target.closest('[data-inc]');
      var rem = e.target.closest('[data-remove]');
      if (dec) { changeQty(+dec.getAttribute('data-dec'), -1); refocus('[data-dec="' + dec.getAttribute('data-dec') + '"]', '[data-inc="' + dec.getAttribute('data-dec') + '"]'); }
      if (inc) { changeQty(+inc.getAttribute('data-inc'), 1); refocus('[data-inc="' + inc.getAttribute('data-inc') + '"]', '[data-dec="' + inc.getAttribute('data-inc') + '"]'); }
      if (rem) {
        removeItem(+rem.getAttribute('data-remove'));
        updateCartCount(false);
        var next = panel.querySelector('[data-remove]') || panel.querySelector('#cart-empty .btn');
        if (next) next.focus();
      }
      if (dec || inc) updateCartCount(false);
    });

    // После перерисовки списка возвращаем фокус на ту же кнопку (или соседнюю, если она стала disabled)
    function refocus(sel, fallback) {
      var el = panel.querySelector(sel);
      if (el && !el.disabled) el.focus();
      else if (panel.querySelector(fallback)) panel.querySelector(fallback).focus();
    }

    // Кнопка в тосте «Открыть корзину»
    document.getElementById('toast').addEventListener('click', function (e) {
      if (e.target.closest('[data-toast-open]')) {
        document.getElementById('toast').classList.remove('is-visible');
        openCart();
      }
    });

    document.getElementById('checkout-start').addEventListener('click', function () {
      setView('checkout');
    });

    /* ---------- Проверка формы ---------- */
    var rules = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      address: function (v) { return v.trim().length >= 8; }
    };

    function validateField(input) {
      var ok = rules[input.name](input.value);
      var err = document.getElementById(input.id + '-err');
      input.setAttribute('aria-invalid', String(!ok));
      err.textContent = ok ? '' : i18n.t('err.' + input.name);
      return ok;
    }

    // Пока поле с ошибкой — перепроверяем на лету
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') validateField(e.target);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inputs = [form.elements.name, form.elements.email, form.elements.address];
      var firstBad = null;
      inputs.forEach(function (input) {
        if (!validateField(input) && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }

      // «Оформляем» заказ (демо)
      var num = 'SE1-' + Math.floor(100000 + Math.random() * 900000);
      document.getElementById('order-number').textContent = i18n.t('success.order', { n: num });
      clearCart();
      updateCartCount(false);
      form.reset();
      inputs.forEach(function (input) { input.removeAttribute('aria-invalid'); });
      setView('success');
    });

    // При смене языка обновляем тексты уже показанных ошибок
    i18n.onChange(function () {
      [form.elements.name, form.elements.email, form.elements.address].forEach(function (input) {
        if (input.getAttribute('aria-invalid') === 'true') validateField(input);
      });
    });

    // Пригодится для этапа 4 (кнопка главного товара)
    window.SE1_CART = { add: addProduct, open: openCart };
  }

  /* =========================================================
     БЫСТРЫЙ ПРОСМОТР ТОВАРА
     Открывается кликом/тапом по карточке каталога: крупное фото, артикул, цена,
     цвет, состав, выбор размера, «Add to bag» и ссылка на размерную сетку.
     ========================================================= */
  function initQuickView() {
    var root = document.getElementById('quickview');
    if (!root) return;
    var panel = root.querySelector('.qv');
    var sizesBox = document.getElementById('qv-sizes');
    var hint = document.getElementById('qv-hint');
    var guide = document.getElementById('qv-guide');
    var current = null;
    var selected = null;

    var dialog = createDialog(root, panel, {
      initialFocus: function () { return root.querySelector('.qv__close'); }
    });

    function fill() {
      var p = current, lang = i18n.lang;
      document.getElementById('qv-media').innerHTML = productVisual(p, { eager: true });
      document.getElementById('qv-sku').textContent = p.sku;
      document.getElementById('qv-name').textContent = p.name;
      document.getElementById('qv-type').textContent = productType(p);
      document.getElementById('qv-price').textContent = formatPrice(p.price);
      document.getElementById('qv-desc').textContent = p.description[lang];
      document.getElementById('qv-color').textContent = p.colorName[lang];
      document.getElementById('qv-material').textContent = p.material[lang];
      sizesBox.innerHTML =
        '<legend class="visually-hidden">' + escapeHtml(i18n.t('qv.size')) + ' — ' + escapeHtml(p.name) + '</legend>' +
        p.sizes.map(function (s) {
          return '<label class="size-chip"><input type="radio" name="size-qv" value="' + s + '"' +
                 (selected === s ? ' checked' : '') + '><span>' + escapeHtml(sizeLabel(p, s)) + '</span></label>';
        }).join('');
      // у зонта размерной сетки нет
      guide.hidden = p.sizes.length === 1;
      guide.setAttribute('data-open-sizes', p.category === 'jeans' ? 'jeans' : 'tops');
      if (hint.textContent) hint.textContent = i18n.t('card.selectSize');
    }

    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-quick-view]');
      if (opener) {
        current = findProduct(opener.getAttribute('data-quick-view'));
        selected = current.sizes.length === 1 ? current.sizes[0] : null;
        hint.textContent = '';
        fill();
        dialog.open();
        return;
      }
      if (e.target.closest('[data-close-qv]')) dialog.close();
    });

    sizesBox.addEventListener('change', function (e) {
      selected = e.target.value;
      hint.textContent = '';
    });

    document.getElementById('qv-add').addEventListener('click', function () {
      if (!selected) {
        hint.textContent = i18n.t('card.selectSize');
        sizesBox.classList.remove('is-shake');
        void sizesBox.offsetWidth;
        sizesBox.classList.add('is-shake');
        var first = sizesBox.querySelector('input');
        if (first) first.focus();
        return;
      }
      addProduct(current.id, selected);
      dialog.close();
    });

    // «Размерная сетка»: закрываем просмотр, сетку откроет общий обработчик data-open-sizes
    guide.addEventListener('click', function () { dialog.close(); });

    i18n.onChange(function () { if (current && dialog.isOpen()) fill(); });
  }

  /* =========================================================
     ХИРО: фото в трёх карточках (первый экран — грузим сразу)
     ========================================================= */
  function initHeroLooks() {
    document.querySelectorAll('[data-look]').forEach(function (el) {
      var p = findProduct(el.getAttribute('data-look'));
      if (p) el.insertAdjacentHTML('afterbegin', productVisual(p, { eager: true }));
    });
  }

  /* =========================================================
     ГЛАВНЫЙ ТОВАР: Mist Trench
     Данные берутся из products.js (товар с featured: true)
     ========================================================= */
  function initFeatured() {
    var p = window.SE1_PRODUCTS.filter(function (x) { return x.featured; })[0];
    if (!p) return;
    var visual = document.getElementById('featured-visual');
    var specs = document.getElementById('featured-specs');
    var sizesBox = document.getElementById('featured-sizes');
    var hint = document.getElementById('featured-hint');
    var addBtn = document.getElementById('featured-add');
    var selected = null;

    visual.innerHTML = productVisual(p);
    document.getElementById('featured-name').textContent = p.name;
    document.getElementById('featured-sku').textContent = p.sku;

    function render() {
      document.getElementById('featured-type').textContent = productType(p);
      document.getElementById('featured-price').textContent = formatPrice(p.price);
      specs.innerHTML = [p.material[i18n.lang]].concat(p.specs ? p.specs[i18n.lang].slice(1) : []).map(function (s) {
        return '<li>' + escapeHtml(s) + '</li>';
      }).join('');
      sizesBox.innerHTML =
        '<legend class="visually-hidden">' + escapeHtml(i18n.t('card.size')) + ' — ' + escapeHtml(p.name) + '</legend>' +
        p.sizes.map(function (s) {
          return '<label class="size-chip"><input type="radio" name="size-featured" value="' + s + '"' +
                 (selected === s ? ' checked' : '') + '><span>' + s + '</span></label>';
        }).join('');
      if (hint.textContent) hint.textContent = i18n.t('card.selectSize');
    }
    render();
    i18n.onChange(render);

    sizesBox.addEventListener('change', function (e) {
      selected = e.target.value;
      hint.textContent = '';
    });

    addBtn.addEventListener('click', function () {
      if (!selected) {
        hint.textContent = i18n.t('card.selectSize');
        sizesBox.classList.remove('is-shake');
        void sizesBox.offsetWidth;
        sizesBox.classList.add('is-shake');
        var first = sizesBox.querySelector('input');
        if (first) first.focus();
        return;
      }
      addProduct(p.id, selected);
    });
  }

  /* =========================================================
     ЛУКБУК: кадры + горизонтальная прокрутка на десктопе
     ========================================================= */
  // Кадр «камеры наблюдения»: фото товара (или отдельное фото образа, если указано image),
  // поверх — обработка в CSS: обесцвечивание, контраст, шум, строки развёртки, виньетка
  function lookHTML(look, index) {
    var p = findProduct(look.product);
    var num = (index + 1 < 10 ? '0' : '') + (index + 1);
    var src = look.image || p.image;

    return '<li class="look">' +
      '<figure>' +
        '<div class="look__frame">' +
          '<img class="look__img" src="' + src + '" alt="' + escapeHtml(p.name) + ' — CCTV" width="1122" height="1402" loading="lazy" decoding="async">' +
          '<span class="look__noise" aria-hidden="true"></span>' +
          '<div class="look__hud" aria-hidden="true">' +
            '<span class="look__cam">' + look.cam + ' · SE1 · ' + look.time + '</span>' +
            '<span class="look__rec">REC</span>' +
            '<span class="look__corners"></span>' +
            '<span class="look__place">' + escapeHtml(look.place) + '</span>' +
            '<span class="look__date">17.11.2026</span>' +
          '</div>' +
        '</div>' +
        '<figcaption class="look__caption">' +
          '<strong>' + escapeHtml(i18n.t('look.label')) + ' ' + num + '</strong>' +
          '<span>' + escapeHtml(p.name) + '</span>' +
        '</figcaption>' +
      '</figure>' +
    '</li>';
  }

  function initLookbook() {
    var section = document.getElementById('lookbook');
    var track = document.getElementById('lookbook-track');
    var viewport = document.getElementById('lookbook-viewport');
    if (!section || !track) return;

    function render() { track.innerHTML = (window.SE1_LOOKS || []).map(lookHTML).join(''); }
    render();
    i18n.onChange(render);

    if (!window.gsap || !window.ScrollTrigger) return;   // без GSAP — обычная горизонтальная прокрутка

    var mm = gsap.matchMedia();
    // Только десктоп и только если пользователь не просил «меньше движения»
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
      section.classList.add('is-pinned');
      viewport.removeAttribute('tabindex');               // прокрутка теперь вертикальная — фокус тут не нужен
      var distance = function () { return Math.max(0, track.scrollWidth - viewport.clientWidth); };

      gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true,
          scrub: .6,
          invalidateOnRefresh: true
        }
      });

      return function () {
        section.classList.remove('is-pinned');
        viewport.setAttribute('tabindex', '0');
      };
    });
  }

  /* =========================================================
     РАЗМЕРНАЯ СЕТКА: модальное окно с вкладками
     ========================================================= */
  function initSizes() {
    var root = document.getElementById('sizes-modal');
    if (!root) return;
    var panel = root.querySelector('.modal__panel');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var data = window.SE1_SIZES;

    function table(rows, cols) {
      var t = i18n.t;
      return '<table class="size-table">' +
        '<caption>' + escapeHtml(t('sizes.caption')) + '</caption>' +
        '<thead><tr><th scope="col">' + escapeHtml(t('sizes.size')) + '</th>' +
          cols.map(function (c) { return '<th scope="col">' + escapeHtml(t('sizes.' + c)) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><th scope="row">' + r.size + '</th>' +
            cols.map(function (c) { return '<td>' + r[c] + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table>';
    }

    function render() {
      document.getElementById('panel-tops').innerHTML = table(data.tops, ['chest', 'length', 'sleeve']);
      document.getElementById('panel-jeans').innerHTML = table(data.jeans, ['waist', 'length']);
    }
    render();
    i18n.onChange(render);

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      // Стрелки влево/вправо переключают вкладки (стандарт для role="tab")
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          selectTab(next, true);
        }
      });
    });

    var dialog = createDialog(root, panel, {
      initialFocus: function () { return root.querySelector('[role="tab"][aria-selected="true"]'); }
    });

    // Любая кнопка с data-open-sizes открывает окно (шапка, карточки, футер).
    // data-open-sizes="jeans" — сразу открыть вкладку джинсов.
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-open-sizes]');
      if (trigger) {
        var which = trigger.getAttribute('data-open-sizes') === 'jeans' ? 'tab-jeans' : 'tab-tops';
        selectTab(document.getElementById(which), false);
        dialog.open();
        return;
      }
      if (e.target.closest('[data-close-modal]')) dialog.close();
    });
  }

  /* =========================================================
     ФУТЕР: подписка (демо) и ссылки-заглушки
     ========================================================= */
  function initNewsletter() {
    var form = document.getElementById('newsletter');
    if (!form) return;
    var input = form.elements.email;
    var msg = document.getElementById('news-msg');
    var state = '';   // '', 'ok' или 'err' — чтобы перевести сообщение при смене языка

    function show() { msg.textContent = state ? i18n.t('news.' + state) : ''; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      input.setAttribute('aria-invalid', String(!ok));
      state = ok ? 'ok' : 'err';
      show();
      if (ok) form.reset();
      else input.focus();
    });
    i18n.onChange(show);

    // Соцсети пока никуда не ведут — не даём ссылке «#» прыгать наверх страницы
    document.querySelectorAll('[data-placeholder]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }

  /* =========================================================
     АНИМАЦИИ ПОЯВЛЕНИЯ И ПАРАЛЛАКС (этап 5)
     Правило: двигаем только transform и opacity.
     ========================================================= */

  // Заголовки, которые появляются построчно
  var REVEAL_TITLES = '.hero__head, .featured__title, .section__title, .footer__slogan';

  // Готовим заголовок: каждая строка = «окошко» (.line, overflow: clip),
  // внутри — текст (.line__in), который выезжает снизу.
  function prepareReveal(el) {
    if (el.getAttribute('data-split')) return;
    el.setAttribute('data-split', '1');
    var spans = Array.prototype.filter.call(el.children, function (c) { return c.tagName === 'SPAN'; });
    if (spans.length) {
      spans.forEach(function (span) {
        var line = document.createElement('span');
        line.className = 'line';
        span.parentNode.insertBefore(line, span);
        line.appendChild(span);
        span.classList.add('line__in');
      });
    } else {
      // Заголовок без строк-span: переносим текст внутрь (вместе с data-i18n)
      var inner = document.createElement('span');
      inner.className = 'line__in';
      var key = el.getAttribute('data-i18n');
      if (key) { inner.setAttribute('data-i18n', key); el.removeAttribute('data-i18n'); }
      while (el.firstChild) inner.appendChild(el.firstChild);
      var line = document.createElement('span');
      line.className = 'line';
      line.appendChild(inner);
      el.appendChild(line);
    }
  }

  function initAnimations() {
    document.querySelectorAll(REVEAL_TITLES).forEach(prepareReveal);
    if (!window.gsap || !window.ScrollTrigger) return;

    var mm = gsap.matchMedia();
    mm.add({
      any: 'all',
      reduce: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 768px)'
    }, function (ctx) {
      var reduce = ctx.conditions.reduce;
      var desktop = ctx.conditions.desktop;

      // При «меньше движения» — только мягкое проявление, без сдвигов
      var lineFrom = reduce ? { opacity: 0 } : { yPercent: 110 };
      var lineTo = reduce
        ? { opacity: 1, duration: .8, ease: 'power1.out', stagger: .1 }
        : { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .09 };
      var fadeFrom = reduce ? { opacity: 0 } : { opacity: 0, y: 28 };

      /* --- 1. Хиро: появляется, когда расстегнулась молния --- */
      var heroLines = gsap.utils.toArray('.hero__head .line__in');
      var heroBits = gsap.utils.toArray('.hero__logo, .hero__cards .ph-card, .hero__text, .hero__corner');
      gsap.set(heroLines, lineFrom);
      gsap.set(heroBits, fadeFrom);
      onIntroOpen(function () {
        gsap.to(heroBits, Object.assign({}, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .08 }));
        gsap.to(heroLines, Object.assign({}, lineTo, { delay: .25 }));
      });

      /* --- 2. Остальные заголовки: построчно при появлении на экране --- */
      gsap.utils.toArray(REVEAL_TITLES).forEach(function (title) {
        if (title.closest('.hero')) return;
        var lines = title.querySelectorAll('.line__in');
        gsap.set(lines, lineFrom);
        ScrollTrigger.create({
          trigger: title,
          start: 'top 88%',
          once: true,
          onEnter: function () { gsap.to(lines, lineTo); }
        });
      });

      /* --- 3. Мягкие появления блоков --- */
      var fadeSel = [
        '.section__label', '.section__kicker', '.featured__note', '.featured__buy',
        '.filters', '#catalog-count', '.lookbook__lead', '.lookbook__hint', '.about__meta', '.about__text p',
        '.newsletter', '.footer__col', '.footer__bottom'
      ].join(', ');
      var fades = gsap.utils.toArray(fadeSel).filter(function (el) { return !el.closest('.hero'); });
      gsap.set(fades, fadeFrom);
      ScrollTrigger.batch(fades, {
        start: 'top 92%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08 });
        }
      });

      // Карточки каталога и кадры лукбука — волной
      var cards = gsap.utils.toArray('#catalog-grid .card');
      gsap.set(cards, fadeFrom);
      ScrollTrigger.batch(cards, {
        start: 'top 92%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07,
            clearProps: 'transform,opacity'   // чтобы не мешать ховеру и фильтрам
          });
        }
      });

      // Фото при первом появлении проявляются через маску снизу вверх (один раз)
      var photos = gsap.utils.toArray('#catalog-grid .product-img, .featured__frame .product-img, #lookbook-track .look__frame');
      if (!reduce) {
        gsap.set(photos, { clipPath: 'inset(100% 0% 0% 0%)' });
        ScrollTrigger.batch(photos, {
          start: 'top 90%',
          once: true,
          onEnter: function (batch) {
            gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power3.out', stagger: .08, clearProps: 'clipPath' });
          }
        });
      }

      var frames = gsap.utils.toArray('#lookbook-track .look');
      gsap.set(frames, fadeFrom);
      ScrollTrigger.create({
        trigger: '#lookbook',
        start: 'top 75%',
        once: true,
        onEnter: function () {
          gsap.to(frames, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity' });
        }
      });

      if (reduce) return;   // дальше — только «движение»: параллакс и дрейф

      /* --- 4. Параллакс парящего тренча (на телефоне слабее) --- */
      gsap.fromTo('.featured__parallax',
        { yPercent: desktop ? 5 : 2 },
        {
          yPercent: desktop ? -6 : -2,
          ease: 'none',
          scrollTrigger: { trigger: '#featured', start: 'top bottom', end: 'bottom top', scrub: true }
        });
      if (desktop) {
        gsap.fromTo('.featured__title', { y: 20 }, {
          y: -20, ease: 'none',
          scrollTrigger: { trigger: '#featured', start: 'top bottom', end: 'bottom top', scrub: true }
        });
        // Контурная надпись в «О бренде» медленно уезжает влево
        gsap.fromTo('.about__outline', { xPercent: 6 }, {
          xPercent: -8, ease: 'none',
          scrollTrigger: { trigger: '.about__outline', start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    });

    // Когда меняется высота страницы (язык, фильтр) — пересчитываем позиции
    var refreshQueued = false;
    function queueRefresh() {
      if (refreshQueued) return;
      refreshQueued = true;
      requestAnimationFrame(function () {
        refreshQueued = false;
        ScrollTrigger.refresh();
      });
    }
    i18n.onChange(queueRefresh);
    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', queueRefresh);
    });
    window.addEventListener('load', queueRefresh);
  }

  /* ---------- Плавный переход по ссылкам «#раздел» ---------- */
  function initSmoothLinks() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-placeholder')) return;
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      // Закреплённая секция (лукбук) стоит внутри обёртки .pin-spacer — едем к обёртке
      if (target.parentElement && target.parentElement.classList.contains('pin-spacer')) {
        target = target.parentElement;
      }
      // на телефоне полоса объявлений к этому моменту уже уехала — отступ только на саму шапку
      var headerH = mobileMQ.matches
        ? document.querySelector('.site-header__inner').offsetHeight
        : document.getElementById('site-header').offsetHeight;
      scrollToY(target.getBoundingClientRect().top + window.scrollY - headerH, !reduce.matches);
    });
  }

  /* ---------- Активный пункт меню ---------- */
  function initActiveNav() {
    if (!window.ScrollTrigger) return;
    // Активен последний раздел, чей верх уже выше середины экрана.
    // Футер ничего не подсвечивает. Позиции считаем заново после каждого пересчёта страницы.
    var ids = ['catalog', 'lookbook', 'about', 'footer'];
    var tops = [];
    var current = null;

    function measure() {
      tops = ids.map(function (id) {
        var el = document.getElementById(id);
        if (!el) return Infinity;
        // у закреплённой секции настоящая позиция — у обёртки .pin-spacer
        if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) el = el.parentElement;
        return el.getBoundingClientRect().top + window.scrollY;
      });
    }

    function update() {
      var mid = window.scrollY + window.innerHeight / 2;
      var active = null;
      tops.forEach(function (top, i) { if (mid >= top) active = ids[i]; });
      if (active === 'footer') active = null;
      if (active === current) return;
      current = active;
      document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (link) {
        var on = link.getAttribute('href') === '#' + active;
        link.classList.toggle('is-active', on);
        if (on) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    ScrollTrigger.addEventListener('refresh', function () { measure(); update(); });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update });
    measure();
    update();
  }

  /* ---------- Ссылка с якорем (например, index.html#catalog) ----------
     Браузер прыгает к якорю раньше, чем GSAP достроит страницу (интро, лукбук),
     поэтому после полной загрузки прокручиваем к нужному разделу ещё раз. */
  function initHashJump() {
    if (!location.hash || location.hash.length < 2) return;
    window.addEventListener('load', function () {
      var target = document.getElementById(location.hash.slice(1));
      if (!target) return;
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      requestAnimationFrame(function () {
        scrollToY(target.getBoundingClientRect().top + window.scrollY, false);
      });
    });
  }

  /* ---------- Год в футере ---------- */
  function initYear() {
    var el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLenis();
    document.querySelectorAll(REVEAL_TITLES).forEach(prepareReveal);   // до первой расстановки переводов
    initLang();
    initIntro();
    initHeader();
    initBurger();
    initCatalog();
    initCart();
    initQuickView();
    initHeroLooks();
    initFeatured();
    initLookbook();
    initSizes();
    initNewsletter();
    initAnimations();
    initActiveNav();
    initSmoothLinks();
    initHashJump();
    initYear();
  });
})();
