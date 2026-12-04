(function () {
  'use strict';
  var I18N = window.I18N, NB = window.NOTEBOOK, GAL = window.GALLERIES;
  var root = document.documentElement;
  var lang = 'en';
  try { lang = localStorage.getItem('ayat-lang') || ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en'); } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || ''; }
  function L(o) { return o ? (o[lang] != null ? o[lang] : o.en) : ''; }
  var AR = function () { return lang === 'ar'; };
  var IC = {"wa": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M9.1 8.2c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.5.4l.8 1.9c.1.3 0 .5-.1.7l-.5.6c-.1.2-.2.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6-.1l.6-.6c.2-.2.4-.2.7-.1l1.8.9c.3.1.4.3.4.5 0 .9-.6 1.8-1.6 2-.8.2-2.1.1-3.9-1-1.6-1-3-2.6-3.6-3.9-.6-1.3-.4-2.4-.2-2.9Z\" fill=\"currentColor\"/></svg>", "ig": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><circle cx=\"17.3\" cy=\"6.8\" r=\"1.1\" fill=\"currentColor\"/></svg>", "li": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><path d=\"M8 10.5v6M8 7.6v.2M11.5 16.5v-6m0 2.6c0-1.6 1-2.7 2.4-2.7s2.1.9 2.1 2.6v3.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></svg>", "mail": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><path d=\"M3.5 7l8.5 6.2L20.5 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/></svg>", "cv": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 3h8l4 4v14H6z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M14 3v4h4M12 10v7m-3-3 3 3 3-3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/></svg>"};

  /* ---------- language ---------- */
  function applyLang(first) {
    root.lang = lang;
    root.dir = AR() ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    document.title = AR() ? 'آيات سلمان — مصممة جرافيك' : 'Ayat Salman — Graphic Designer';
    try { localStorage.setItem('ayat-lang', lang); } catch (e) {}
    if (!first) buildBook(book ? book.getCurrentPageIndex() : 0);
    if (lbOpen) showLb(lbIndex);
  }
  document.getElementById('langBtn').addEventListener('click', function () {
    lang = AR() ? 'en' : 'ar';
    applyLang();
  });

  /* ---------- nav + reveal ---------- */
  var nav = document.getElementById('nav'), lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 300);
    lastY = y;
  }, { passive: true });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 }) : null;
  document.querySelectorAll('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 90 + 'ms';
    if (io) io.observe(el); else el.classList.add('in');
  });

  /* ---------- notebook pages ---------- */
  function pos(it) {
    var side = AR() ? 'right' : 'left';
    return side + ':' + it.x + '%;top:' + it.y + '%;' + (it.w ? 'width:' + it.w + '%;' : '');
  }
  function item(it) {
    switch (it.t) {
      case 'title':
        return '<h3 class="nb-title' + (AR() ? ' ar' : '') + '" style="' + pos(it) + '">' + esc(L(it)) + '</h3>';
      case 'tag':
        return '<span class="nb-tag" style="' + pos(it) + '">' + esc(L(it)) + '</span>';
      case 'text':
        return '<p class="nb-text" style="' + pos(it) + '">' + esc(L(it)).replace(/\n/g, '<br>') + '</p>';
      case 'deco':
        return '<img class="nb-deco" src="assets/stickers/' + it.f + '.png" alt="" aria-hidden="true" draggable="false" style="' + pos(it) + 'transform:rotate(' + (it.r || 0) + 'deg)">';
      case 'hand':
        return '<span class="nb-hand" style="' + pos(it) + '">' + esc(L(it)) + '</span>';
      case 'swatches':
        return '<div class="nb-sw" style="' + pos(it) + '">' + it.c.map(function (c, i) {
          return '<span style="background:' + c + ';transform:rotate(' + ((i % 2 ? 1 : -1) * (2 + i)) + 'deg)"><em>' + c + '</em></span>';
        }).join('') + '</div>';
      case 'sticker':
        var g = GAL[it.g] || [], cap = '';
        g.forEach(function (x) { if (x.src === it.src) cap = L(x); });
        return '<button type="button" class="nb-sticker' + (it.pad ? ' pad' : '') + '" data-g="' + it.g + '" data-src="' + it.src + '" aria-label="' + esc(cap || 'Open image') + '" style="' + pos(it) + 'transform:rotate(' + it.r + 'deg)">' +
          (it.tape ? '<i class="tape" aria-hidden="true"></i>' : '') +
          '<img src="' + it.src + '" alt="" loading="lazy" draggable="false"></button>';
    }
    return '';
  }

  function pageHTML(p, i, total) {
    var num = '<span class="nb-num">' + i + '</span>';
    switch (p.kind) {
      case 'cover':
        return '<div class="nb-page nb-cover" data-density="hard"><div class="cover-in">' +
          '<img class="cover-art" src="assets/img/cover.jpg" alt="" draggable="false">' +
          '<div class="cover-label label-a"><img src="assets/img/logo-full.png" alt="Ayat Salman — Graphic Designer" draggable="false">' +
          '<span class="cl-line">' + (AR() ? 'آيات سلمان — دفتر الأعمال ٢٠٢٦' : 'Portfolio Notebook — 2026') + '</span></div>' +
          '<div class="cover-label label-b"><span>' + (AR() ? 'هوية · شعار · محتوى بصري' : 'Brand · Logo · Visual content') + '</span></div>' +
          '<span class="cover-open">' + (AR() ? 'اسحب الزاوية أو اضغط ← لفتح الدفتر' : 'Drag the corner or press → to open') + '</span>' +
          '</div></div>';
      case 'back':
        return '<div class="nb-page nb-cover nb-backcover" data-density="hard"><div class="cover-in">' +
          '<img class="cover-art" src="assets/img/cover.jpg" alt="" draggable="false">' +
          '<div class="cover-label label-a"><img src="assets/img/logo-full.png" alt="Ayat Salman — Graphic Designer" draggable="false">' +
          '<span class="cl-line">' + (AR() ? 'آيات سلمان — دفتر الأعمال ٢٠٢٦' : 'Portfolio Notebook — 2026') + '</span></div>' +
          '<div class="cover-label label-b"><span>' + (AR() ? 'شكراً للتصفح' : 'Thank you for reading') + '</span></div>' +
          '</div></div>';
      case 'endpaper':
        return '<div class="nb-page nb-endpaper"><div class="ep-in"></div></div>';
      case 'belongs':
        return '<div class="nb-page"><div class="pg-in">' +
          '<span class="nb-tag" style="' + pos({ x: 10, y: 10 }) + '">' + (AR() ? 'هذا الدفتر يعود إلى' : 'This notebook belongs to') + '</span>' +
          '<h3 class="nb-title' + (AR() ? ' ar' : '') + '" style="' + pos({ x: 9, y: 15 }) + '">' + (AR() ? 'آيات سلمان' : 'Ayat Salman') + '</h3>' +
          '<ol class="nb-toc" style="' + pos({ x: 10, y: 42, w: 80 }) + '">' +
          '<li><span>' + (AR() ? 'سنبلة — هوية بصرية' : 'Sunbula — brand identity') + '</span><i></i><b>03</b></li>' +
          '<li><span>' + (AR() ? 'Trip Guide — الاسم والشعار والهوية' : 'Trip Guide — name, logo & identity') + '</span><i></i><b>07</b></li>' +
          '<li><span>' + (AR() ? 'يتبع…' : 'To be continued…') + '</span><i></i><b>11</b></li>' +
          '</ol>' + item({ t: 'deco', f: 'swallow', x: 66, y: 24, w: 24, r: 8 }) +
          '<button type="button" class="nb-sticker pad" data-g="sunbula" data-src="assets/sb/logo-cream.jpg" aria-label="Sunbula logo" style="' + pos({ x: 12, y: 66, w: 34 }) + 'transform:rotate(-5deg)"><img src="assets/sb/logo-cream.jpg" alt="" draggable="false"></button>' +
          '<button type="button" class="nb-sticker pad" data-g="tripguide" data-src="assets/img/tg_logo.png" aria-label="Trip Guide logo" style="' + pos({ x: 52, y: 70, w: 38 }) + 'transform:rotate(4deg)"><i class="tape" aria-hidden="true"></i><img src="assets/img/tg_logo.png" alt="" draggable="false"></button>' +
          num + '</div></div>';
      case 'continued':
        return '<div class="nb-page"><div class="pg-in">' +
          '<h3 class="nb-title' + (AR() ? ' ar' : '') + '" style="' + pos({ x: 9, y: 12 }) + 'font-size:' + (AR() ? 11 : 12) + 'cqw">' + (AR() ? 'يتبع…' : 'To be continued…') + '</h3>' +
          '<p class="nb-text" style="' + pos({ x: 10, y: 62, w: 48 }) + '">' + (AR() ? 'صفحات جديدة قيد الرسم — هويات بصرية جديدة بالطريق.' : 'New pages are being drawn — more identities are on the way.') + '</p>' +
          '<img class="nb-doodle" src="assets/img/logo-mark.png" alt="" style="' + pos({ x: 10, y: 76, w: 30 }) + '" draggable="false">' +
          item({ t: 'deco', f: 'collage', x: 56, y: 26, w: 32, r: -5 }) + item({ t: 'deco', f: 'flower-girl', x: 76, y: 64, w: 12, r: 4 }) +
          num + '</div></div>';
      case 'contact':
        return '<div class="nb-page"><div class="pg-in">' +
          '<span class="nb-tag" style="' + pos({ x: 10, y: 10 }) + '">' + (AR() ? 'رسالة إلى المصممة' : 'A note to the designer') + '</span>' +
          '<h3 class="nb-title' + (AR() ? ' ar' : '') + '" style="' + pos({ x: 9, y: 15 }) + '">' + (AR() ? 'خلّينا نحچي' : "Let's talk") + '</h3>' +
          '<div class="nb-links" style="' + pos({ x: 10, y: 42, w: 80 }) + '">' +
          '<a href="https://wa.me/9647772267573" target="_blank" rel="noopener"><i class="nbi">' + IC.wa + '</i>' + (AR() ? 'واتساب' : 'WhatsApp') + ' <em dir="ltr">0777 226 7573</em></a>' +
          '<a href="https://www.instagram.com/fullmond_" target="_blank" rel="noopener"><i class="nbi">' + IC.ig + '</i>Instagram <em dir="ltr">@fullmond_</em></a>' +
          '<a href="https://www.linkedin.com/in/ayat-salman-0b1a9b446" target="_blank" rel="noopener"><i class="nbi">' + IC.li + '</i>LinkedIn <em dir="ltr">Ayat Salman</em></a>' +
          '<a href="assets/Ayat_Salman_Hassun_CV.pdf" download><i class="nbi">' + IC.cv + '</i>' + (AR() ? 'السيرة الذاتية' : 'Curriculum vitae') + ' <em>PDF ↓</em></a>' +
          '</div>' + '' + num + '</div></div>';
      default:
        return '<div class="nb-page"><div class="pg-in">' + p.items.map(item).join('') + num + '</div></div>';
    }
  }

  var host = document.getElementById('nbHost'), shift = document.getElementById('nbShift');
  var builtH = 0, book = null, count = document.getElementById('nbCount');

  function place(i) {
    var n = NB.length, portrait = book && book.getOrientation && book.getOrientation() === 'portrait';
    var x = 0;
    if (!portrait) { if (i === 0) x = -25; else if (i >= n - 1) x = 25; }
    shift.style.transform = 'translateX(' + x + '%)';
    shift.classList.toggle('closed', i === 0);
    var label = i === 0 ? (AR() ? 'الغلاف' : 'Cover') : i >= n - 1 ? (AR() ? 'الغلاف الخلفي' : 'Back cover') : (AR() ? 'صفحة ' : 'Page ') + i + (portrait || i === n - 2 ? '' : '–' + (i + 1));
    count.textContent = label;
    document.getElementById('nbPrev').disabled = i === 0;
    document.getElementById('nbNext').disabled = i >= n - 1;
  }

  function buildBook(at) {
    if (book) { try { book.destroy(); } catch (e) {} book = null; }
    host.innerHTML = '';
    var el = document.createElement('div');
    el.className = 'nb-book';
    el.innerHTML = NB.map(function (p, i) { return pageHTML(p, i, NB.length); }).join('');
    host.appendChild(el);
    el.querySelectorAll('.pg-in').forEach(function (n) { n.dir = AR() ? 'rtl' : 'ltr'; });
    if (!window.St || !window.St.PageFlip) { el.classList.add('nb-fallback'); return; }
    // fit the whole notebook (plus its buttons) inside the screen height
    var maxH = Math.max(340, Math.min(700, window.innerHeight - 150));
    var maxW = Math.round(maxH * 460 / 640);
    var wide = window.innerWidth > 700;
    host.style.maxWidth = wide ? (maxW * 2) + 'px' : '';
    host.style.margin = '0 auto';
    builtH = window.innerHeight;
    book = new St.PageFlip(el, {
      width: 460, height: 640, size: 'stretch',
      minWidth: 240, maxWidth: maxW, minHeight: 333, maxHeight: maxH,
      showCover: true, drawShadow: true, maxShadowOpacity: .45,
      flippingTime: 1100, usePortrait: true, mobileScrollSupport: true,
      disableFlipByClick: true, showPageCorners: true, startPage: at || 0
    });
    book.loadFromHTML(el.querySelectorAll('.nb-page'));
    book.on('flip', function (e) { place(e.data); });
    book.on('changeOrientation', function () { place(book.getCurrentPageIndex()); });
    place(book.getCurrentPageIndex());
  }

  function goPrev() {
    if (!book) return;
    var i = book.getCurrentPageIndex();
    if (i === 0) return;
    if (book.getOrientation() === 'portrait') {
      // page-flip's animated backward turn does nothing in single-page (phone) mode,
      // so jump back and swing the previous page in like a turning leaf
      book.turnToPrevPage();
      place(book.getCurrentPageIndex());
      var blk = host.querySelector('.stf__block');
      if (blk && blk.animate) blk.animate([
        { transform: 'perspective(1800px) rotateY(-96deg)', transformOrigin: 'left center', opacity: .6 },
        { transform: 'perspective(1800px) rotateY(0deg)', transformOrigin: 'left center', opacity: 1 }
      ], { duration: 750, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else book.flipPrev('top');
  }
  document.getElementById('nbPrev').addEventListener('click', goPrev);
  document.getElementById('nbNext').addEventListener('click', function () { if (book) book.flipNext('bottom'); });
  host.addEventListener('click', function (e) {
    var s = e.target.closest('.nb-sticker');
    if (!s) return;
    var g = GAL[s.dataset.g] || [], idx = 0;
    g.forEach(function (x, k) { if (x.src === s.dataset.src) idx = k; });
    openLb(s.dataset.g, idx);
  });

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap'), lbStrip = document.getElementById('lbStrip');
  var lbOpen = false, lbIndex = 0, lbSet = null, lastFocus = null;
  function openLb(set, i) {
    lbSet = set; lastFocus = document.activeElement;
    var g = GAL[set];
    lbStrip.innerHTML = g.map(function (x, k) { return '<button type="button" data-k="' + k + '" aria-label="' + esc(L(x)) + '"><img src="' + x.src + '" alt="" loading="lazy"></button>'; }).join('');
    lb.hidden = false; lbOpen = true;
    document.body.classList.add('lock-scroll');
    requestAnimationFrame(function () { lb.classList.add('open'); });
    showLb(i);
    document.getElementById('lbClose').focus();
  }
  function showLb(i) {
    var g = GAL[lbSet];
    lbIndex = (i + g.length) % g.length;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    lbImg.src = g[lbIndex].src; lbImg.alt = L(g[lbIndex]);
    lbCap.textContent = L(g[lbIndex]) + '  ·  ' + (lbIndex + 1) + ' / ' + g.length;
    Array.prototype.forEach.call(lbStrip.children, function (b, k) { b.classList.toggle('on', k === lbIndex); });
    var on = lbStrip.children[lbIndex]; if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function closeLb() {
    lb.classList.remove('open'); lbOpen = false;
    document.body.classList.remove('lock-scroll');
    setTimeout(function () { lb.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function () { showLb(lbIndex - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { showLb(lbIndex + 1); });
  lbStrip.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showLb(+b.dataset.k); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  var lx = 0;
  lb.addEventListener('touchstart', function (e) { lx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - lx; if (Math.abs(dx) < 40) return;
    showLb(lbIndex + ((dx < 0) !== AR() ? 1 : -1));
  });

  /* ---------- keys ---------- */
  document.addEventListener('keydown', function (e) {
    if (lbOpen) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showLb(lbIndex + (AR() ? -1 : 1));
      if (e.key === 'ArrowLeft') showLb(lbIndex + (AR() ? 1 : -1));
      return;
    }
    if (!book) return;
    var r = document.getElementById('works').getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === 'ArrowRight') book.flipNext('bottom');
    if (e.key === 'ArrowLeft') goPrev();
  });

  applyLang(true);
  buildBook(0);
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () {
    if (!book) return;
    if (Math.abs(window.innerHeight - builtH) > 60) buildBook(book.getCurrentPageIndex());
    else place(book.getCurrentPageIndex());
  }, 250); });
})();
