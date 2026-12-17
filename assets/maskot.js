/* Maskot petugas: animasi sprite + menu laporan.
   Bulan baru cukup ditambah di LAPORAN (paling atas). href relatif terhadap root situs. */
(function () {
  'use strict';

  var LAPORAN = [
    { bulan: 'November 2026', items: [
      { judul: 'Laporan Analisis Entitas dan Komoditas', href: '2026-11/index.html' },
      { judul: 'Laporan Monitoring Realisasi Kegiatan Ekspor', href: '2026-11/monitoring.html' }
    ] },
    { bulan: 'Oktober 2026', items: [
      { judul: 'Laporan Analisis Entitas dan Komoditas', href: '2026-10/index.html' },
      { judul: 'Laporan Monitoring Realisasi Kegiatan Ekspor', href: '2026-10/monitoring.html' }
    ] }
  ];

  var SHEET = { cols: 8, rows: 5, cellW: 110, cellH: 164 }; // sama dengan assets/maskot-sprite.json
  var FPS = 9;
  var HOLD_IDLE = 3000, HOLD_SALUTE = 1200, HOLD_THUMB = 1200, HOLD_INSPECT = 2500;
  var SALUTE = { row: 0, col: 7 };

  try {
    var script = document.currentScript;
    if (!script || !script.src) return;
    var base = new URL('./', script.src);
    var root = new URL('../', base);
    var SPRITE = new URL('maskot-sprite.png?v=2', base).href;

    var css = [
      '.mk{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:45;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--mk-h:120px;--mk-w:calc(var(--mk-h)*' + SHEET.cellW + '/' + SHEET.cellH + ')}',
      '@media(max-width:560px){.mk{--mk-h:84px}}',
      '.mk-btn{position:relative;display:block;width:var(--mk-w);height:var(--mk-h);margin:0;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:12px}',
      '.mk-btn::before{content:"";position:absolute;left:50%;bottom:2px;width:62%;height:10%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(11,31,58,.26) 0,rgba(11,31,58,.12) 55%,rgba(11,31,58,0) 72%)}',
      '.mk-btn:focus-visible{outline:3px solid var(--navy-500,#2D5C8F);outline-offset:2px}',
      '.mk-sprite{position:absolute;inset:0;background-image:url("' + SPRITE + '");background-repeat:no-repeat;background-size:' + (SHEET.cols * 100) + '% ' + (SHEET.rows * 100) + '%;background-position:0 0;image-rendering:pixelated;transition:transform .2s cubic-bezier(.16,1,.3,1);will-change:transform}',
      '.mk-btn:hover .mk-sprite,.mk-btn:focus-visible .mk-sprite{transform:translateY(-2px)}',
      '.mk-menu{position:absolute;right:0;bottom:calc(100% + 10px);width:min(320px,calc(100vw - 32px));max-height:calc(100vh - var(--mk-h) - 56px);overflow:auto;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:12px;box-shadow:0 12px 28px -10px rgba(11,31,58,.28),0 2px 6px rgba(11,31,58,.08);padding:14px 14px 12px;color:var(--navy-900,#0B1F3A);text-align:left;line-height:1.4}',
      '.mk-menu[hidden]{display:none}',
      '.mk-title{margin:0 36px 10px 2px;font-size:.95rem;font-weight:800;letter-spacing:-.01em}',
      '.mk-group+.mk-group{margin-top:10px}',
      '.mk-month{margin:0 0 4px 2px;font-size:.75rem;font-weight:700;color:var(--slate-600,#475569);position:relative;padding-top:8px}',
      '.mk-month::before{content:"";position:absolute;top:0;left:2px;width:28px;height:3px;background:var(--gold-500,#E0A800)}',
      '.mk-list{list-style:none;margin:0;padding:0}',
      '.mk-link{display:block;padding:8px 10px;border-radius:8px;border-left:3px solid transparent;font-size:.86rem;font-weight:500;color:var(--navy-900,#0B1F3A);text-decoration:none}',
      '.mk-link:hover{background:var(--slate-100,#EEF1F5)}',
      '.mk-link:focus-visible{outline:2px solid var(--navy-500,#2D5C8F);outline-offset:-2px}',
      '.mk-link[aria-current="page"]{font-weight:800;border-left-color:var(--gold-500,#E0A800);background:var(--slate-100,#EEF1F5)}',
      '.mk-all{display:block;margin-top:10px;padding:9px 10px 0;border-top:1px solid var(--line,#E2E8F0);font-size:.82rem;font-weight:700;color:var(--navy-500,#2D5C8F);text-decoration:none}',
      '.mk-all:hover{color:var(--navy-900,#0B1F3A)}',
      '.mk-all:focus-visible{outline:2px solid var(--navy-500,#2D5C8F);outline-offset:2px;border-radius:4px}',
      '.mk-all[aria-current="page"]{color:var(--navy-900,#0B1F3A);font-weight:800}',
      '.mk-close{position:absolute;top:8px;right:8px;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:none;color:var(--slate-600,#475569);font:inherit;font-size:1.3rem;line-height:1;cursor:pointer}',
      '.mk-close:hover{background:var(--slate-100,#EEF1F5);color:var(--navy-900,#0B1F3A)}',
      '.mk-close:focus-visible{outline:2px solid var(--navy-500,#2D5C8F);outline-offset:1px}',
      '@media(prefers-reduced-motion:reduce){.mk-sprite{transition:none}}',
      '@media print{.mk{display:none!important}}'
    ].join('\n');
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function norm(p) { p = p.replace(/\/+$/, '/'); return p.charAt(p.length - 1) === '/' ? p + 'index.html' : p; }
    var here = norm(location.pathname);

    function link(cls, href, text) {
      var u = new URL(href, root);
      var cur = norm(u.pathname) === here ? ' aria-current="page"' : '';
      return '<a class="' + cls + '" href="' + esc(u.href) + '"' + cur + '>' + esc(text) + '</a>';
    }

    var wrap = document.createElement('div');
    wrap.className = 'mk';
    var html = '<div class="mk-menu" id="mk-menu" role="group" aria-label="Daftar laporan" hidden>' +
      '<p class="mk-title">Mau buka laporan apa?</p>';
    LAPORAN.forEach(function (g) {
      html += '<div class="mk-group"><p class="mk-month">' + esc(g.bulan) + '</p><ul class="mk-list">';
      g.items.forEach(function (it) { html += '<li>' + link('mk-link', it.href, it.judul) + '</li>'; });
      html += '</ul></div>';
    });
    html += link('mk-all', './', 'Semua laporan') +
      '<button type="button" class="mk-close" aria-label="Tutup">&times;</button></div>' +
      '<button type="button" class="mk-btn" aria-label="Buka daftar laporan" aria-haspopup="true" aria-expanded="false" aria-controls="mk-menu"><span class="mk-sprite"></span></button>';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    var btn = wrap.querySelector('.mk-btn');
    var sprite = wrap.querySelector('.mk-sprite');
    var menu = wrap.querySelector('.mk-menu');
    var closeBtn = wrap.querySelector('.mk-close');

    function setFrame(row, col) {
      sprite.style.backgroundPosition = (col * 100 / (SHEET.cols - 1)) + '% ' + (row * 100 / (SHEET.rows - 1)) + '%';
    }

    // Linimasa satu siklus: [{start, end, row, col}]
    var FD = 1000 / FPS, timeline = [], cursor = 0;
    function hold(ms, row, col) { timeline.push({ start: cursor, end: cursor + ms, row: row, col: col }); cursor += ms; }
    function play(row) { for (var c = 0; c < SHEET.cols; c++) hold(FD, row, c); }
    hold(HOLD_IDLE, 0, 0);
    play(0); hold(HOLD_SALUTE, 0, 7);
    play(1); play(2); play(3); hold(HOLD_THUMB, 3, 7);
    play(4); hold(HOLD_INSPECT, 4, 7);
    var CYCLE = cursor;

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    var elapsed = 0, last = 0, running = false, open = false, useTimer = false, token = 0;

    function frameAt(t) {
      t = t % CYCLE;
      var lo = 0, hi = timeline.length - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (timeline[mid].end <= t) lo = mid + 1; else hi = mid; }
      return timeline[lo];
    }
    function step() {
      var now = performance.now();
      elapsed += Math.min(now - last, 250);
      last = now;
      var f = frameAt(elapsed);
      setFrame(f.row, f.col);
    }
    function schedule(myToken) {
      if (!running || myToken !== token) return;
      if (useTimer) {
        setTimeout(function () { if (running && myToken === token) { step(); schedule(myToken); } }, 40);
        return;
      }
      var fired = false;
      var id = requestAnimationFrame(function () {
        fired = true; clearTimeout(w);
        if (running && myToken === token) { step(); schedule(myToken); }
      });
      var w = setTimeout(function () {
        if (fired) return;
        cancelAnimationFrame(id);
        useTimer = true;
        if (running && myToken === token) { step(); schedule(myToken); }
      }, 200);
    }
    function start() {
      if (running || open || (reduce && reduce.matches) || document.hidden) return;
      running = true; token++; last = performance.now();
      schedule(token);
    }
    function stop() { running = false; token++; }

    function openMenu() {
      open = true; stop();
      setFrame(SALUTE.row, SALUTE.col);
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      var first = menu.querySelector('a');
      if (first) first.focus();
    }
    function closeMenu(refocus) {
      if (!open) return;
      open = false;
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus();
      elapsed = 0;
      if (reduce && reduce.matches) setFrame(0, 0); else { setFrame(0, 0); start(); }
    }

    btn.addEventListener('click', function () { open ? closeMenu(false) : openMenu(); });
    closeBtn.addEventListener('click', function () { closeMenu(true); });
    document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { e.preventDefault(); closeMenu(true); } });
    document.addEventListener('click', function (e) { if (open && !wrap.contains(e.target)) closeMenu(false); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () {
      if (reduce.matches) { stop(); if (!open) setFrame(0, 0); } else start();
    });

    setFrame(0, 0);
    start();
  } catch (err) {
    var w2 = document.querySelector('.mk'); if (w2) w2.remove();
  }
})();
