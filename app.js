(function () {
  'use strict';
  var I18N = window.I18N, ISSUES = window.ISSUES;
  var root = document.documentElement;
  var lang = 'en';
  try { lang = localStorage.getItem('ayat-lang') || (navigator.language || '').slice(0, 2) === 'ar' && 'ar' || 'en'; } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || ''; }
  function L(obj) { return obj ? (obj[lang] != null ? obj[lang] : obj.en) : ''; }

  /* ---------- language ---------- */
  function applyLang() {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    document.title = lang === 'ar' ? 'آيات سلمان — مصممة جرافيك' : 'Ayat Salman — Graphic Designer';
    try { localStorage.setItem('ayat-lang', lang); } catch (e) {}
    if (current) renderBook(current, page, true);
    if (lbOpen) showLb(lbIndex);
  }
  document.getElementById('langBtn').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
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

  /* ---------- magazine pages ---------- */
  function head(issue, n) {
    return '<div class="pg-head"><span>' + esc(L(issue.name)) + '</span><span>' + (lang === 'ar' ? 'العدد ' : 'Issue ') + issue.no + '</span></div>';
  }
  function foot(issue, n, total) {
    return '<div class="pg-foot"><span>Ayat Salman</span><span>' + String(n).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + '</span></div>';
  }
  function zimg(src, cls, alt) {
    return '<img class="zoom ' + (cls || '') + '" src="' + src + '" data-src="' + src + '" alt="' + esc(alt || '') + '" loading="lazy" draggable="false">';
  }

  function pageHTML(issue, p, n, total) {
    var name = L(issue.name), arTitle = lang === 'ar' && issue.name.ar !== issue.name.en;
    switch (p.kind) {
      case 'cover':
        var lines = L(p.lines).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
        var tsz = name.length > 8 ? ' style="font-size:19cqw;white-space:nowrap;top:21cqw"' : '';
        var tszF = name.length > 8 ? ' style="font-size:19cqw;white-space:nowrap;top:21cqw;clip-path:inset(15.8cqw 15% 0 15%)"' : '';
        return '<div class="cv-head"><span>Ayat Salman</span><span>' + (lang === 'ar' ? 'العدد ' : 'Issue ') + issue.no + '</span><span>2026</span></div>' +
          '<div class="cv-title' + (arTitle ? ' ar' : '') + '"' + tsz + ' aria-hidden="true">' + esc(name) + '</div>' +
          zimg(p.img, 'cv-img', name) +
          '<div class="cv-title-front' + (arTitle ? ' ar' : '') + '"' + tszF + ' aria-hidden="true">' + esc(name) + '</div>' +
          '<div class="cv-kicker">' + esc(L(p.kicker)) + '</div>' +
          '<div class="cv-lines">' + lines + '</div>' +
          '<img class="cv-logo zoom" src="' + issue.logo + '" data-src="' + issue.logo + '" alt="' + esc(name) + ' logo">' +
          '<div class="cv-credit"><span>' + esc(L(p.credit)) + '</span><span>' + (lang === 'ar' ? 'هوية بصرية' : 'Brand Identity') + '</span></div>';
      case 'text':
        var paras = L(p.body).map(function (x) {
          var m = x.match(/^(.+?) — ([\s\S]*)$/);
          return '<p>' + (m && m[1].length < 14 ? '<b>' + esc(m[1]) + ' — </b>' + esc(m[2]) : esc(x)) + '</p>';
        }).join('');
        return '<div class="pg">' + head(issue) +
          '<div style="margin-top:4cqw"><div class="k">' + esc(L(p.kicker)) + '</div><h3 class="h">' + esc(L(p.title)) + '</h3></div>' +
          '<div class="tx-body">' + paras + '</div>' +
          (p.img ? '<figure class="tx-fig">' + zimg(p.img, '', L(p.imgCap)) + '<figcaption>' + esc(L(p.imgCap)) + '</figcaption></figure>' : '') +
          foot(issue, n, total) + '</div>';
      case 'palette':
        var sw = p.swatches.map(function (s) {
          var light = /^#(F|E|D|C|9)/i.test(s[0]);
          return '<div style="background:' + s[0] + ';color:' + (light ? '#16130F' : '#fff') + '"><b>' + s[1] + '</b><span>' + s[0] + '</span></div>';
        }).join('');
        var fonts = p.fonts.map(function (f) {
          return '<div><small>' + esc(f[0]) + '</small><span style="font-family:' + f[1] + '">Aa أب</span><em style="font-family:' + f[1] + '">' + esc(f[2]) + '</em></div>';
        }).join('');
        return '<div class="pg">' + head(issue) +
          '<div style="margin-top:4cqw"><div class="k">' + esc(L(p.kicker)) + '</div><h3 class="h">' + esc(L(p.title)) + '</h3></div>' +
          '<p class="pl-note">' + esc(L(p.note)) + '</p>' +
          '<div class="sw">' + sw + '</div>' +
          '<div class="fonts">' + fonts + '</div>' +
          '<div class="lg-row">' + zimg(issue.logo, '', name + ' logo') + '<p>' + esc(L(p.logoNote)) + '</p></div>' +
          foot(issue, n, total) + '</div>';
      case 'photo':
        if (p.fit === 'contain') {
          return '<div class="ph">' + head(issue) + '<div style="height:3cqw"></div>' + zimg(p.img, 'ph-img contain', L(p.cap)) +
            '<p class="cap">' + esc(L(p.cap)) + '</p>' + foot(issue, n, total) + '</div>';
        }
        return zimg(p.img, 'ph-full', L(p.cap)) + '<span class="ph-no">' + String(n).padStart(2, '0') + '</span><p class="ph-cap">' + esc(L(p.cap)) + '</p>';
      case 'duo':
        return '<div class="ph">' + head(issue) + '<div class="duo">' + zimg(p.a, '', L(p.cap)) + zimg(p.b, '', L(p.cap)) + '</div>' +
          '<p class="cap">' + esc(L(p.cap)) + '</p>' + foot(issue, n, total) + '</div>';
      case 'back':
        var other = Object.keys(ISSUES).filter(function (k) { return k !== current; })[0];
        return '<div class="bk"><div class="sun2"></div><h3>' + (lang === 'ar' ? 'شكراً للقراءة' : 'Thanks for reading') + '</h3>' +
          '<p>' + (lang === 'ar' ? 'آيات سلمان — مصممة جرافيك، بغداد' : 'Ayat Salman — Graphic Designer, Baghdad') + '</p>' +
          '<div class="bk-actions">' +
          '<button type="button" data-act="gallery">' + (lang === 'ar' ? 'كل صور الهوية' : 'Full identity') + '</button>' +
          (other ? '<button type="button" data-act="next-issue" data-to="' + other + '">' + (lang === 'ar' ? 'العدد التالي' : 'Next issue') + '</button>' : '') +
          '<a href="https://wa.me/9647772267573" target="_blank" rel="noopener">' + (lang === 'ar' ? 'تواصل' : 'Get in touch') + '</a>' +
          '</div></div>';
    }
    return '';
  }

  /* ---------- reader ---------- */
  var reader = document.getElementById('reader'), book = document.getElementById('book');
  var prevBtn = document.getElementById('prevPage'), nextBtn = document.getElementById('nextPage');
  var current = null, page = 0, leaves = [], busy = false, lastFocus = null;

  function renderBook(key, at, keep) {
    var issue = ISSUES[key];
    current = key;
    var total = issue.pages.length;
    book.style.setProperty('--ma', issue.theme.accent);
    book.style.setProperty('--ma2', issue.theme.accent2);
    book.style.setProperty('--mp', issue.theme.paper);
    book.innerHTML = issue.pages.map(function (p, i) {
      return '<div class="leaf" data-i="' + i + '"><div class="page">' + pageHTML(issue, p, i + 1, total) + '</div></div>';
    }).join('');
    leaves = Array.prototype.slice.call(book.children);
    page = at || 0;
    layout(true);
    document.getElementById('readerTitle').textContent = L(issue.name) + ' — ' + (lang === 'ar' ? 'العدد ' : 'Issue ') + issue.no;
  }

  function layout(instant) {
    var n = leaves.length;
    leaves.forEach(function (leaf, i) {
      if (instant) leaf.style.transition = 'none';
      leaf.classList.toggle('turned', i < page);
      leaf.style.visibility = i < page ? 'hidden' : '';
      leaf.style.zIndex = i < page ? i : n - i + n;
      leaf.setAttribute('aria-hidden', i === page ? 'false' : 'true');
      leaf.inert = i !== page;
      if (instant) { void leaf.offsetWidth; leaf.style.transition = ''; }
    });
    prevBtn.disabled = page === 0;
    nextBtn.disabled = page === n - 1;
    document.getElementById('readerCount').textContent = String(page + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
  }

  function go(dir) {
    var to = page + dir;
    if (busy || to < 0 || to >= leaves.length) return;
    busy = true;
    var leaf = dir > 0 ? leaves[page] : leaves[to];
    // keep the moving leaf on top while it turns
    leaf.style.zIndex = 999;
    leaf.style.visibility = '';
    void leaf.offsetWidth;
    leaf.classList.add('turning');
    page = to;
    leaf.classList.toggle('turned', dir > 0);
    setTimeout(function () {
      leaf.classList.remove('turning');
      layout(false);
      busy = false;
    }, 1050);
    document.getElementById('readerCount').textContent = String(page + 1).padStart(2, '0') + ' / ' + String(leaves.length).padStart(2, '0');
    prevBtn.disabled = page === 0; nextBtn.disabled = page === leaves.length - 1;
  }

  function openIssue(key) {
    lastFocus = document.activeElement;
    renderBook(key, 0);
    reader.hidden = false;
    document.body.classList.add('lock-scroll');
    requestAnimationFrame(function () { reader.classList.add('open'); });
    document.getElementById('readerClose').focus();
  }
  function closeIssue() {
    reader.classList.remove('open');
    document.body.classList.remove('lock-scroll');
    setTimeout(function () { reader.hidden = true; book.innerHTML = ''; current = null; }, 400);
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('button.issue').forEach(function (b) {
    b.addEventListener('click', function () { openIssue(b.getAttribute('data-project')); });
  });
  document.getElementById('readerClose').addEventListener('click', closeIssue);
  prevBtn.addEventListener('click', function () { go(-1); });
  nextBtn.addEventListener('click', function () { go(1); });

  // scroll to turn
  var wheelAcc = 0, wheelT;
  reader.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (busy) return;
    wheelAcc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    clearTimeout(wheelT);
    wheelT = setTimeout(function () { wheelAcc = 0; }, 180);
    if (Math.abs(wheelAcc) > 40) { go(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; }
  }, { passive: false });

  // swipe to turn (vertical or horizontal)
  var sx = 0, sy = 0, moved = false;
  book.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false; }, { passive: true });
  book.addEventListener('touchmove', function (e) { e.preventDefault(); moved = true; }, { passive: false });
  book.addEventListener('touchend', function (e) {
    if (!moved) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    var rtl = root.dir === 'rtl';
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40) go(dy < 0 ? 1 : -1);
    else if (Math.abs(dx) > 40) go((dx < 0) !== rtl ? 1 : -1);
  });

  // clicks inside the book
  book.addEventListener('click', function (e) {
    var act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'gallery') openLb(0);
      if (act.dataset.act === 'next-issue') renderBook(act.dataset.to, 0);
      return;
    }
    var img = e.target.closest('img[data-src]');
    if (img) {
      var g = ISSUES[current].gallery, src = img.getAttribute('data-src');
      var idx = g.findIndex(function (x) { return x.src === src; });
      openLb(idx < 0 ? 0 : idx);
    }
  });

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap'), lbStrip = document.getElementById('lbStrip');
  var lbOpen = false, lbIndex = 0;
  function openLb(i) {
    var g = ISSUES[current].gallery;
    lbStrip.innerHTML = g.map(function (x, k) { return '<button type="button" data-k="' + k + '" aria-label="' + esc(L(x)) + '"><img src="' + x.src + '" alt="" loading="lazy"></button>'; }).join('');
    lb.hidden = false; lbOpen = true;
    requestAnimationFrame(function () { lb.classList.add('open'); });
    showLb(i);
    document.getElementById('lbClose').focus();
  }
  function showLb(i) {
    var g = ISSUES[current].gallery;
    lbIndex = (i + g.length) % g.length;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    lbImg.src = g[lbIndex].src; lbImg.alt = L(g[lbIndex]);
    lbCap.textContent = L(g[lbIndex]) + '  ·  ' + (lbIndex + 1) + ' / ' + g.length;
    Array.prototype.forEach.call(lbStrip.children, function (b, k) { b.classList.toggle('on', k === lbIndex); });
    var on = lbStrip.children[lbIndex]; if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function closeLb() { lb.classList.remove('open'); lbOpen = false; setTimeout(function () { lb.hidden = true; }, 300); }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function () { showLb(lbIndex - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { showLb(lbIndex + 1); });
  lbStrip.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showLb(+b.dataset.k); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('wheel', function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  var lx = 0;
  lb.addEventListener('touchstart', function (e) { lx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - lx; if (Math.abs(dx) < 40) return;
    var fwd = (dx < 0) !== (root.dir === 'rtl'); showLb(lbIndex + (fwd ? 1 : -1));
  });

  /* ---------- keys ---------- */
  document.addEventListener('keydown', function (e) {
    var rtl = root.dir === 'rtl';
    if (lbOpen) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showLb(lbIndex + (rtl ? -1 : 1));
      if (e.key === 'ArrowLeft') showLb(lbIndex + (rtl ? 1 : -1));
      return;
    }
    if (!current) return;
    if (e.key === 'Escape') closeIssue();
    if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });

  applyLang();
})();
