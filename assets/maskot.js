/* Maskot petugas: 16 pose (companion) + menu laporan.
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

  var SHEET = { cols: 4, rows: 4, cellW: 291, cellH: 260 }; // sama dengan assets/maskot-pose.json
  var POSES = ['idle', 'hormat', 'sedekap', 'jempol', 'tunjuk', 'laptop', 'pikir', 'silakan', 'sorak', 'lari', 'jalan', 'lambai', 'hati', 'bungkuk', 'stop', 'flex'];
  var RANDOM_POSES = ['hormat', 'sedekap', 'jempol', 'laptop', 'pikir', 'flex', 'hati', 'sorak', 'lambai', 'bungkuk'];
  var SEQUENCES = [['pikir', 'jempol'], ['laptop', 'jempol'], ['bungkuk', 'hormat']];
  var IDLE_MIN = 1400, IDLE_MAX = 2400, POSE_MIN = 1800, POSE_MAX = 2400, SEQ_CHANCE = 0.25;
  var HOLD_HORMAT = 1200, HOLD_THUMB = 1200, HOLD_GREET = 2000, GREET_DELAY = 700, TIP_MS = 4000;
  var TIP_KEY = 'mk-greeted';

  try {
    var script = document.currentScript;
    if (!script || !script.src) return;
    var base = new URL('./', script.src);
    var root = new URL('../', base);
    var SPRITE = new URL('maskot-pose.png?v=6', base).href;

    var css = [
      '.mk{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:45;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--mk-h:140px;--mk-w:calc(var(--mk-h)*' + SHEET.cellW + '/' + SHEET.cellH + ')}',
      '@media(max-width:560px){.mk{--mk-h:96px}}',
      '.mk-btn{position:relative;display:block;width:var(--mk-w);height:var(--mk-h);margin:0;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:12px}',
      '.mk-btn::before{content:"";position:absolute;left:50%;bottom:2px;width:62%;height:10%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(11,31,58,.26) 0,rgba(11,31,58,.12) 55%,rgba(11,31,58,0) 72%)}',
      '.mk-btn:focus-visible{outline:3px solid var(--navy-500,#2D5C8F);outline-offset:2px}',
      '.mk-body{position:absolute;inset:0;transform-origin:50% 100%;animation:mk-breathe 2.6s ease-in-out infinite alternate}',
      '@keyframes mk-breathe{from{transform:translateY(0) scaleY(1)}to{transform:translateY(-2px) scaleY(1.012)}}',
      '@media(prefers-reduced-motion:reduce){.mk-body{animation:none}}',
      '.mk-sprite{position:absolute;inset:0;background-image:url("' + SPRITE + '");background-repeat:no-repeat;background-size:' + (SHEET.cols * 100) + '% ' + (SHEET.rows * 100) + '%;background-position:0 0}',
      '.mk-tip{position:absolute;top:4px;right:calc(100% - 12px);width:max-content;max-width:min(200px,calc(100vw - var(--mk-w) - 44px));box-sizing:border-box;padding:7px 10px;background:#fff;border:1px solid var(--line,#E2E8F0);border-radius:10px;box-shadow:0 8px 20px -8px rgba(11,31,58,.28),0 1px 4px rgba(11,31,58,.08);color:var(--navy-900,#0B1F3A);font-size:12.5px;font-weight:600;line-height:1.35;text-align:left;pointer-events:none}',
      '.mk-tip::after{content:"";position:absolute;right:14px;bottom:-6px;width:10px;height:10px;background:#fff;border-right:1px solid var(--line,#E2E8F0);border-bottom:1px solid var(--line,#E2E8F0);transform:rotate(45deg)}',
      '.mk-tip[hidden]{display:none}',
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
      '<button type="button" class="mk-btn" aria-label="Buka daftar laporan" aria-haspopup="true" aria-expanded="false" aria-controls="mk-menu"><span class="mk-body"><span class="mk-sprite"></span></span></button>';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    var btn = wrap.querySelector('.mk-btn');
    var sprite = wrap.querySelector('.mk-sprite');
    var menu = wrap.querySelector('.mk-menu');
    var closeBtn = wrap.querySelector('.mk-close');

    var tip = document.createElement('div');
    tip.className = 'mk-tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.hidden = true;
    tip.textContent = 'Klik saya untuk memilih laporan';
    wrap.appendChild(tip);

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    function reduced() { return !!(reduce && reduce.matches); }

    var current = '', open = false, hovered = false, timer = 0, tipTimer = 0, greetTimer = 0, recent = [];
    function rand(a, b) { return a + Math.random() * (b - a); }

    function setPose(key) {
      var i = POSES.indexOf(key);
      if (i < 0 || key === current) return;
      current = key;
      sprite.style.backgroundPosition = ((i % SHEET.cols) * 100 / (SHEET.cols - 1)) + '% ' + (Math.floor(i / SHEET.cols) * 100 / (SHEET.rows - 1)) + '%';
      if (!reduced() && sprite.animate) {
        sprite.animate(
          [{ transform: 'translateY(3px) scale(.97)' }, { transform: 'translateY(0) scale(1)' }],
          { duration: 180, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
      }
    }
    function clearTimer() { clearTimeout(timer); timer = 0; }
    function after(ms, fn) { clearTimer(); timer = setTimeout(function () { timer = 0; fn(); }, ms); }

    // Pilih pose acak: bukan pose sekarang dan bukan pose dari dua putaran terakhir; kadang dua pose berurutan.
    function pickRound() {
      var used = [current];
      recent.forEach(function (r) { used = used.concat(r); });
      var round = null;
      if (Math.random() < SEQ_CHANCE) {
        var seqs = SEQUENCES.filter(function (q) { return q.every(function (k) { return used.indexOf(k) < 0; }); });
        if (seqs.length) round = seqs[Math.floor(Math.random() * seqs.length)];
      }
      if (!round) {
        var pool = RANDOM_POSES.filter(function (k) { return used.indexOf(k) < 0; });
        round = [pool[Math.floor(Math.random() * pool.length)]];
      }
      recent.push(round);
      if (recent.length > 2) recent.shift();
      return round;
    }
    function playRound(round, i) {
      setPose(round[i]);
      after(rand(POSE_MIN, POSE_MAX), function () {
        if (i + 1 < round.length) playRound(round, i + 1); else loop();
      });
    }
    // Loop: idle singkat (napas lewat CSS), lalu satu pose acak atau dua berurutan, kembali ke idle.
    function loop() {
      clearTimer();
      setPose('idle');
      if (open || document.hidden || reduced()) return;
      after(rand(IDLE_MIN, IDLE_MAX), function () { playRound(pickRound(), 0); });
    }
    // Pose sesaat lalu lanjut ke fungsi berikutnya.
    function flash(key, ms, next) { clearTimer(); setPose(key); after(ms, next); }

    function hideTip() { clearTimeout(tipTimer); tipTimer = 0; tip.hidden = true; }
    function showTip() {
      tip.hidden = false;
      clearTimeout(tipTimer);
      tipTimer = setTimeout(hideTip, TIP_MS);
    }

    function openMenu() {
      open = true; clearTimer(); clearTimeout(greetTimer); hideTip();
      setPose('silakan');
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      var first = menu.querySelector('a');
      if (first) { skipLinkPose = true; first.focus(); skipLinkPose = false; }
    }
    function closeMenu(refocus) {
      if (!open) return;
      open = false;
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus();
      flash('hormat', HOLD_HORMAT, loop);
    }

    var skipLinkPose = false;
    function linkPose(on) { if (open && !skipLinkPose) { clearTimer(); setPose(on ? 'tunjuk' : 'silakan'); } }
    function linkOf(e) { return e.target.closest ? e.target.closest('a') : null; }
    menu.addEventListener('mouseover', function (e) { if (linkOf(e)) linkPose(true); });
    menu.addEventListener('mouseout', function (e) { if (linkOf(e) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('a'))) linkPose(false); });
    menu.addEventListener('focusin', function (e) { if (linkOf(e)) linkPose(true); });
    menu.addEventListener('focusout', function (e) { if (linkOf(e) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('a'))) linkPose(false); });
    menu.addEventListener('click', function (e) {
      if (linkOf(e)) flash('jempol', HOLD_THUMB, function () { if (open) setPose('silakan'); });
    });

    function hoverOn() { hovered = true; if (open) return; clearTimeout(greetTimer); hideTip(); clearTimer(); setPose('lambai'); }
    function hoverOff() { if (!hovered) return; hovered = false; if (!open && !btn.matches(':hover') && document.activeElement !== btn) loop(); }
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') hoverOn(); });
    btn.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hoverOff(); });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) hoverOn(); });
    btn.addEventListener('blur', function () { hoverOff(); });

    btn.addEventListener('click', function () { hideTip(); open ? closeMenu(false) : openMenu(); });
    closeBtn.addEventListener('click', function () { closeMenu(true); });
    document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { e.preventDefault(); closeMenu(true); } });
    document.addEventListener('click', function (e) { if (open && !wrap.contains(e.target)) closeMenu(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearTimer(); return; }
      if (!open && !hovered) loop();
    });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () {
      if (!open && !hovered) loop();
    });

    setPose('idle');
    var greeted = false;
    try { greeted = sessionStorage.getItem(TIP_KEY) === '1'; } catch (e1) { greeted = true; }
    if (greeted) {
      loop();
    } else {
      greetTimer = setTimeout(function () {
        greetTimer = 0;
        if (open) return;
        try { sessionStorage.setItem(TIP_KEY, '1'); } catch (e2) { /* abaikan */ }
        showTip();
        if (hovered) return;
        flash('lambai', HOLD_GREET, loop);
      }, GREET_DELAY);
      loop();
    }
  } catch (err) {
    var w2 = document.querySelector('.mk'); if (w2) w2.remove();
  }
})();
