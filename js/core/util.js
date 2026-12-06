/* =========================================================
   AD namespace + small utilities shared by every file.
   Classic scripts (no modules) so the app also runs from file://
   ========================================================= */
window.AD = window.AD || {};
(function (AD) {
  'use strict';

  AD.$ = (s, r = document) => r.querySelector(s);
  AD.$$ = (s, r = document) => [...r.querySelectorAll(s)];

  /** tiny element factory: h('div.card#x', {onclick}, [children|html]) */
  AD.h = function (sel, attrs, kids) {
    const m = sel.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i);
    const el = document.createElement((m && m[1]) || 'div');
    if (m && m[2]) m[2].replace(/([.#])([\w-]+)/g, (_, t, n) => { t === '.' ? el.classList.add(n) : (el.id = n); });
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el[k] = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    if (kids != null) (Array.isArray(kids) ? kids : [kids]).forEach(c => {
      if (c == null || c === false) return;
      el.append(c instanceof Node ? c : document.createRange().createContextualFragment(String(c)));
    });
    return el;
  };

  /* ---------- math-ish formatting ----------
     $...$ segments: x^2, x^{n+1}, a_i, A_{i,j}; single letters become italic
     variables, words like log/min/max stay upright. Everything else is raw HTML. */
  const UPRIGHT = new Set(['O']);
  function mathSeg(src) {
    let s = src
      .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
      .replace(/\^([A-Za-z0-9*+\-′'])/g, '<sup>$1</sup>').replace(/_([A-Za-z0-9])/g, '<sub>$1</sub>')
      .replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠').replace(/\*/g, '·').replace(/->/g, '→');
    s = s.split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/(^|[^A-Za-z])([A-Za-z])(?![A-Za-z])/g, (all, pre, ch, off, str) => {
      const next = str[off + all.length];
      if (UPRIGHT.has(ch) && next === '(') return pre + ch;
      return pre + '<i class="v">' + ch + '</i>';
    })).join('');
    return `<span class="m${src.length > 26 ? ' mw' : ''}">` + s + '</span>';
  }
  AD.fmt = function (s) {
    if (s == null) return '';
    s = String(s);
    if (s.indexOf('$') >= 0) s = s.replace(/\$([^$]+)\$/g, (_, m) => mathSeg(m));
    if (s.indexOf('{') >= 0) s = s.replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
    return s;
  };

  /* ---------- storage (never throws) ---------- */
  const P = 'adhub1-';
  AD.store = {
    get(k, d) { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { } },
  };

  /* ---------- prep mode ----------
     On (default): every recap question must be answered before moving on.
     Off: recap quizzes are optional; Next / → skip ahead without answering. */
  AD.prep = () => AD.store.get('prep', true) !== false;
  AD.setPrep = function (on) {
    AD.store.set('prep', !!on);
    document.dispatchEvent(new CustomEvent('ad:prep', { detail: { on: !!on } }));
  };

  /* ---------- deterministic shuffle (so option order is stable) ---------- */
  AD.seed = function (str) { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1; };
  AD.shuffle = function (n, seed) {
    const a = [...Array(n).keys()]; let s = seed || 1;
    for (let i = n - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  AD.clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
  AD.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  AD.clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- shapes (Google-ish soft blobs) ---------- */
  function polar(n, amp, r = 40) {
    let d = '';
    for (let i = 0; i <= 200; i++) {
      const a = i / 200 * 2 * Math.PI, rr = r + amp * Math.cos(n * a);
      d += (i ? 'L' : 'M') + (50 + rr * Math.cos(a)).toFixed(2) + ',' + (50 + rr * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }
  AD.SHAPES = {
    circle: 'M50,6a44,44 0 1,0 0.01,0Z',
    square: 'M32,6H68A26,26 0 0 1 94,32V68A26,26 0 0 1 68,94H32A26,26 0 0 1 6,68V32A26,26 0 0 1 32,6Z',
    cookie: polar(9, 4.5, 41), clover: polar(4, 8, 38), flower: polar(6, 6, 39),
    gem: polar(5, 6.5, 39), burst: polar(12, 3.2, 42), soft: polar(3, 5, 40),
  };
  AD.icon = function (shape, glyph, extra = '') {
    const g = glyph || '';
    const fs = g.length > 4 ? 'font-size:.78em' : g.length > 2 ? 'font-size:.9em' : '';
    return `<span class="ic" ${extra}><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${AD.SHAPES[shape] || AD.SHAPES.cookie}"/></svg><span style="${fs}">${g}</span></span>`;
  };

  /* ---------- svg icons ---------- */
  const I = (d, w = 2) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  AD.ICONS = {
    back: I('M15 6l-6 6 6 6'), next: I('M9 6l6 6-6 6'), tick: I('M5 12.5l4.5 4.5L19 7.5', 2.4),
    sun: I('M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'),
    moon: I('M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'), auto: I('M12 3a9 9 0 1 0 0 18V3z'),
    book: I('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 21h15'), x: I('M6 6l12 12M18 6 6 18'),
    reset: I('M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4'), play: I('M7 5l12 7-12 7z'), pause: I('M8 5v14M16 5v14', 2.6),
    trophy: I('M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4'),
    spark: I('M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6'),
    wave: I('M3 12c3-6 6 6 9 0s6 6 9 0'), menu: I('M4 7h16M4 12h16M4 17h16'), chev: I('M9 6l6 6-6 6'), home: I('M4 11l8-7 8 7v9H4zM10 20v-6h4v6'), still: I('M4 12h16'),
  };

  /* ---------- feedback ---------- */
  AD.toast = function (msg) {
    const t = AD.h('div.toast', { html: msg });
    document.body.append(t); setTimeout(() => t.remove(), 2700);
  };

  AD.confetti = function (n = 120) {
    if (document.documentElement.classList.contains('calm')) return;
    const c = AD.h('canvas.confetti'); document.body.append(c);
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const cols = ['--blue', '--red', '--yel', '--green', '--pur'].map(v => cs.getPropertyValue(v).trim() || '#888');
    const ps = [...Array(n)].map(() => ({
      x: W / 2 + (Math.random() - .5) * W * .3, y: H * .55, vx: (Math.random() - .5) * 16, vy: -Math.random() * 18 - 6,
      r: 4 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0], s: Math.random() < .5,
    }));
    let t0 = performance.now();
    (function fr(t) {
      const dt = Math.min(2, (t - t0) / 16); t0 = t; x.clearRect(0, 0, W, H); let alive = 0;
      ps.forEach(p => {
        p.vy += .5 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (p.y < H + 20) alive++;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
        if (p.s) x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { x.beginPath(); x.arc(0, 0, p.r / 2.4, 0, 7); x.fill(); }
        x.restore();
      });
      if (alive) requestAnimationFrame(fr); else c.remove();
    })(t0);
  };

  /** run DOM swap with a view transition when supported */
  AD.transition = function (fn, opts = {}) {
    const root = document.documentElement;
    if (!document.startViewTransition || root.classList.contains('calm')) { fn(); return; }
    if (opts.reveal) {
      root.classList.add('vt-reveal');
      root.style.setProperty('--vx', (opts.x ?? innerWidth / 2) + 'px');
      root.style.setProperty('--vy', (opts.y ?? innerHeight / 2) + 'px');
    }
    const vt = document.startViewTransition(fn);
    vt.ready.catch(() => { }); vt.updateCallbackDone.catch(() => { });
    vt.finished.catch(() => { }).finally(() => root.classList.remove('vt-reveal'));
  };
})(window.AD);

/* =========================================================
   Content registry + progress
   ========================================================= */
(function (AD) {
  'use strict';
  const D = AD.DATA = { subs: [], by: {} };
  /** AD.subhub({id,title,hue,shape,glyph,blurb,cheats}) */
  AD.subhub = function (meta) { const s = { ...meta, mods: [], master: null }; D.subs.push(s); D.by[meta.id] = s; return s; };
  /** AD.module(subId, {id,title,sub,glyph,shape,mins,tags,steps,recap}) */
  AD.module = function (sid, mod) { const s = D.by[sid]; if (!s) throw new Error('unknown subhub ' + sid); mod.sub = mod.sub || ''; mod._sid = sid; s.mods.push(mod); return mod; };
  /** AD.master(subId, {intro, exercises:[{title, intro, fig, parts:[q], sol}]}) */
  AD.master = function (sid, m) { D.by[sid].master = m; return m; };

  const KEY = 'prog';
  let P = AD.store.get(KEY, { mods: {}, master: {}, last: null });
  const save = () => AD.store.set(KEY, P);
  AD.Prog = {
    get: () => P,
    mod: (sid, mid) => P.mods[sid + '/' + mid] || null,
    step(sid, mid, i, n) { const k = sid + '/' + mid, p = P.mods[k] || (P.mods[k] = { i: 0, n, done: false }); p.i = Math.max(p.i, i); p.n = n; p.cur = i; P.last = { sid, mid }; save(); },
    recap(sid, mid, score, total) { const k = sid + '/' + mid, p = P.mods[k] || (P.mods[k] = { i: 0, n: 1 }); p.done = true; p.rs = Math.max(p.rs || 0, score); p.rt = total; p.i = p.n; save(); },
    master(sid, score, total) { const m = P.master[sid] || (P.master[sid] = {}); m.best = Math.max(m.best || 0, score); m.total = total; m.last = score; save(); },
    frac(sid, mid) { const p = P.mods[sid + '/' + mid]; if (!p) return 0; if (p.done) return 1; return Math.min(.9, (p.i + 1) / (p.n + 1) * .9); },
    subFrac(sid) { const s = AD.DATA.by[sid]; if (!s || !s.mods.length) return 0; return s.mods.reduce((a, m) => a + AD.Prog.frac(sid, m.id), 0) / s.mods.length; },
    reset() { P = { mods: {}, master: {}, last: null }; save(); },
  };
})(window.AD);

/* final quiz versions: AD.final({ id, name, blurb, questions: [{ hub, mod, name, pts, ...question }] }) */
(function (AD) {
  AD.DATA.finals = [];
  AD.final = v => { AD.DATA.finals.push(v); return v; };
})(window.AD);
