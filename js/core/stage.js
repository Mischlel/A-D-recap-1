/* =========================================================
   Stage: persistent in-place morphing canvas.
   Coordinates are units of a 100 × 62 box (1 unit = 1% of the width).
   - Tiles (HTML) are keyed: same key ⇒ the element glides/morphs, never remounts.
   - SVG items (lines/arrows/circles/rects/curves/text) are keyed and tweened.
   ========================================================= */
(function (AD) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const W = 100, H = 62;
  AD.W = W; AD.H = H;
  const calm = () => document.documentElement.classList.contains('calm');

  /* ---------- one shared tween loop ---------- */
  const TW = new Set(); let raf = 0;
  const ease = e => e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
  function loop(t) {
    TW.forEach(el => {
      const tw = el._tw; let e = (t - tw.t0) / tw.dur; if (e < 0) return;
      e = Math.min(1, e); const k = ease(e);
      const cur = {};
      for (const key in tw.to) {
        const a = tw.from[key], b = tw.to[key];
        if (Array.isArray(b)) cur[key] = (Array.isArray(a) && a.length === b.length) ? b.map((p, i) => [a[i][0] + (p[0] - a[i][0]) * k, a[i][1] + (p[1] - a[i][1]) * k]) : b;
        else if (typeof b === 'number' && typeof a === 'number') cur[key] = a + (b - a) * k;
        else cur[key] = b;
      }
      el._cur = cur; tw.apply(el, cur);
      if (e >= 1) TW.delete(el);
    });
    raf = TW.size ? requestAnimationFrame(loop) : 0;
  }
  function tween(el, to, apply, dur = 700, delay = 0) {
    const from = el._cur || to;
    if (calm()) { el._cur = to; apply(el, to); return; }
    el._tw = { from, to, apply, dur, t0: performance.now() + delay };
    TW.add(el); if (!raf) raf = requestAnimationFrame(loop);
  }

  /* ---------- geometry ---------- */
  function lineGeom(v) {
    const { x1, y1, x2, y2 } = v, bend = v.bend || 0;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const cx = (x1 + x2) / 2 - dy / len * bend, cy = (y1 + y2) / 2 + dx / len * bend;
    const toward = (px, py, qx, qy, d) => { const l = Math.hypot(qx - px, qy - py) || 1; return [px + (qx - px) / l * d, py + (qy - py) / l * d]; };
    const [sx, sy] = toward(x1, y1, bend ? cx : x2, bend ? cy : y2, v.r1 || 0);
    const [tx, ty] = toward(x2, y2, bend ? cx : x1, bend ? cy : y1, v.r2 || 0);
    const hs = v.arrow ? (v.hs || Math.max(1.5, (v.w || .4) * 3.4)) : 0;
    const [ex, ey] = hs ? toward(tx, ty, bend ? cx : sx, bend ? cy : sy, hs * .8) : [tx, ty];
    const d = bend ? `M${sx.toFixed(2)},${sy.toFixed(2)}Q${cx.toFixed(2)},${cy.toFixed(2)} ${ex.toFixed(2)},${ey.toFixed(2)}`
      : `M${sx.toFixed(2)},${sy.toFixed(2)}L${ex.toFixed(2)},${ey.toFixed(2)}`;
    let head = '';
    if (hs) {
      const ox = bend ? cx : sx, oy = bend ? cy : sy;
      const l = Math.hypot(tx - ox, ty - oy) || 1, ux = (tx - ox) / l, uy = (ty - oy) / l;
      const bx = tx - ux * hs, by = ty - uy * hs, px = -uy * hs * .55, py = ux * hs * .55;
      head = `M${tx.toFixed(2)},${ty.toFixed(2)}L${(bx + px).toFixed(2)},${(by + py).toFixed(2)}L${(bx - px).toFixed(2)},${(by - py).toFixed(2)}Z`;
    }
    return { d, head, mx: (sx + tx) / 2 * .5 + cx * .5, my: (sy + ty) / 2 * .5 + cy * .5 };
  }
  AD.lineMid = function (x1, y1, x2, y2, bend = 0) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    return [(x1 + x2) / 2 - dy / len * bend * .5, (y1 + y2) / 2 + dx / len * bend * .5];
  };

  const applyLine = (el, v) => { const g = lineGeom(v); el._shaft.setAttribute('d', g.d); el._head.setAttribute('d', g.head); };
  const applyCircle = (el, v) => { el.setAttribute('cx', v.x); el.setAttribute('cy', v.y); el.setAttribute('r', Math.max(0, v.r)); };
  const applyRect = (el, v) => { el.setAttribute('x', v.x); el.setAttribute('y', v.y); el.setAttribute('width', Math.max(0, v.w)); el.setAttribute('height', Math.max(0, v.h)); el.setAttribute('rx', v.rx || 0); };
  const applyCurve = (el, v) => { el.setAttribute('d', v.pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + AD.clamp(p[1], -40, 110).toFixed(2)).join('')); };
  const applyText = (el, v) => { el.setAttribute('x', v.x); el.setAttribute('y', v.y); };

  class Stage {
    constructor(host, opts = {}) {
      this.host = host; host.classList.add('stage'); host.innerHTML = '';
      if (opts.grid !== false) host.append(AD.h('div.grid-bg'));
      this.svg = document.createElementNS(NS, 'svg');
      this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.classList.add('sv'); this.svg.setAttribute('aria-hidden', 'true');
      this.layer = document.createElementNS(NS, 'g'); this.svg.append(this.layer);
      this.tiles = AD.h('div.tiles');
      host.append(this.svg, this.tiles);
      this.TM = new Map(); this.SM = new Map();
      this._lastTiles = null; this._lastW = 0;
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => {
          if (!host.isConnected || !this._lastTiles) return;
          if (Math.abs(host.clientWidth - this._lastW) > 16) this.lay(this._lastTiles);
        });
        this._ro.observe(host);
      }
    }
    clear() { this._lastTiles = null; this.TM.forEach(e => e.remove()); this.TM.clear(); this.SM.forEach(e => { TW.delete(e); e.remove(); }); this.SM.clear(); }
    render(items) {
      const flat = []; (function f(a) { a.forEach(x => Array.isArray(x) ? f(x) : x && flat.push(x)); })(items || []);
      this.lay(flat.filter(x => !x.kind)); this.slay(flat.filter(x => x.kind));
    }
    /* ---------- tiles ---------- */
    lay(items) {
      this._lastTiles = items; this._lastW = this.host.clientWidth;
      const seen = new Set(), C = calm();
      const sw = this.host.clientWidth, minFs = sw > 0 ? 8.5 / (sw / W) : 1.8;
      items.forEach(it => {
        seen.add(it.k); let el = this.TM.get(it.k); const fresh = !el;
        if (fresh) {
          el = document.createElement('div'); this.tiles.appendChild(el); this.TM.set(it.k, el);
          el.style.opacity = '0'; el.style.transform = it.from || 'scale(.8)';
        } else if (el._rm) { clearTimeout(el._rm); el._rm = null; el.style.opacity = ''; el.style.transform = ''; }
        // auto-fit: estimate text width, wrap onto more lines or shrink the font
        let fs = it.fs || 3.6, cls = it.c || '';
        if (it.t != null && it.t !== '' && !/\b(wr|bar|round)\b/.test(cls)) {
          const plain = String(it.t).replace(/<[^>]+>|\$/g, '').replace(/_\{[^}]*\}|\^\{[^}]*\}/g, 'xx');
          const isNum = /^[−\-+\d.,]+$/.test(plain.trim());
          const factor = /mono|mathline/.test(cls) ? .62 : isNum ? .60 : .55;
          const avail = Math.max(it.w * .6, it.w - fs * .48);
          const est = plain.length * fs * factor;
          if (est > avail) {
            const eff = Math.max(fs, minFs);
            const lines = Math.max(1, Math.floor(it.h / (eff * 1.15)));
            if (lines >= 2) { cls += ' wr'; if (est > avail * lines) fs = Math.max(1.8, fs * avail * lines / est); }
            else { fs = Math.max(1.8, fs * avail / est); if (fs < minFs && it.w >= 35 && it.h >= 5) cls += ' wr'; }
          }
        }
        el.className = 't ' + cls + (it.on ? ' tap' : '');
        const st = el.style;
        st.left = (it.x / W * 100) + '%'; st.top = (it.y / H * 100) + '%';
        st.width = (it.w / W * 100) + '%'; st.height = (it.h / H * 100) + '%';
        st.setProperty('--fs', fs); st.transitionDelay = (it.d || 0) + 'ms';
        st.zIndex = it.z || '';
        if (it.bg) st.background = it.bg; else st.removeProperty('background');
        if (!fresh && !el._rm) st.transform = it.rot != null ? `rotate(${it.rot}deg)` : '';
        const html = AD.fmt(it.t == null ? '' : it.t);
        if (el._h !== html) {
          if (!fresh && !C && it.pulse !== false) el.animate([{ opacity: .3, transform: 'scale(.86)' }, { opacity: 1, transform: it.rot != null ? `rotate(${it.rot}deg)` : 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
          el.innerHTML = '<span>' + html + '</span>'; el._h = html;
        }
        if (it.tip) el.title = it.tip; else el.removeAttribute('title');
        if (it.on) {
          el.onclick = it.on; el.tabIndex = 0; el.setAttribute('role', 'button');
          el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); it.on(); } };
        } else { el.onclick = null; el.removeAttribute('tabindex'); el.removeAttribute('role'); el.onkeydown = null; }
        if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => { st.opacity = ''; st.transform = it.rot != null ? `rotate(${it.rot}deg)` : ''; }));
      });
      this.TM.forEach((el, k) => {
        if (!seen.has(k) && !el._rm) {
          el.style.transitionDelay = '0ms'; el.style.opacity = '0'; el.style.transform = 'scale(.85)';
          el._rm = setTimeout(() => { el.remove(); this.TM.delete(k); }, 460);
        }
      });
    }
    /* ---------- svg ---------- */
    slay(items) {
      const seen = new Set();
      items.forEach(it => {
        seen.add(it.k); let el = this.SM.get(it.k); const fresh = !el || el._kind !== it.kind;
        if (fresh && el) { TW.delete(el); el.remove(); }
        if (fresh) {
          if (it.kind === 'line') {
            el = document.createElementNS(NS, 'g'); el._shaft = document.createElementNS(NS, 'path'); el._head = document.createElementNS(NS, 'path');
            el._shaft.setAttribute('fill', 'none'); el._shaft.setAttribute('stroke-linecap', 'round'); el.append(el._shaft, el._head);
          } else el = document.createElementNS(NS, it.kind === 'curve' ? 'path' : it.kind);
          el._kind = it.kind; el.classList.add('e'); el.style.opacity = '0';
          (it.under ? this.layer.insertBefore(el, this.layer.firstChild) : this.layer.appendChild(el));
          this.SM.set(it.k, el);
          requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = it.op ?? ''; }));
        } else if (el._rm) { clearTimeout(el._rm); el._rm = null; el.style.opacity = it.op ?? ''; }
        else el.style.opacity = it.op ?? '';
        const col = it.c || 'var(--ink)';
        if (it.kind === 'line') {
          el._shaft.style.stroke = col; el._shaft.style.strokeWidth = it.w || .4; el._head.style.fill = col;
          if (it.dash) el._shaft.setAttribute('stroke-dasharray', it.dash); else el._shaft.removeAttribute('stroke-dasharray');
          el._shaft.classList.toggle('flow', !!it.flow);
          const v = { x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2, bend: it.bend || 0, r1: it.r1 || 0, r2: it.r2 || 0, arrow: !!it.arrow, w: it.w || .4, hs: it.hs };
          if (fresh) {
            el._cur = v; applyLine(el, v);
            if (it.draw && !it.dash && !calm()) {
              el._shaft.setAttribute('pathLength', '1'); el._shaft.classList.add('draw'); el._shaft.style.animationDelay = (it.dl || 0) + 'ms';
              el._head.style.opacity = '0'; setTimeout(() => { el._head.style.transition = 'opacity .3s'; el._head.style.opacity = ''; }, 650 + (it.dl || 0));
              setTimeout(() => { el._shaft.classList.remove('draw'); el._shaft.removeAttribute('pathLength'); }, 900 + (it.dl || 0));
            }
          } else tween(el, v, applyLine, it.dur || 700, it.d || 0);
        } else if (it.kind === 'circle') {
          el.style.fill = it.fill || 'none'; el.style.stroke = it.c || 'none'; el.style.strokeWidth = it.w || 0;
          if (it.dash) el.setAttribute('stroke-dasharray', it.dash); else el.removeAttribute('stroke-dasharray');
          const v = { x: it.x, y: it.y, r: it.r };
          if (fresh) { el._cur = v; applyCircle(el, v); } else tween(el, v, applyCircle, it.dur || 700, it.d || 0);
        } else if (it.kind === 'rect') {
          el.style.fill = it.fill || 'none'; el.style.stroke = it.c || 'none'; el.style.strokeWidth = it.sw || 0;
          if (it.dash) el.setAttribute('stroke-dasharray', it.dash); else el.removeAttribute('stroke-dasharray');
          const v = { x: it.x, y: it.y, w: it.w, h: it.h, rx: it.rx || 0 };
          if (fresh) { el._cur = v; applyRect(el, v); } else tween(el, v, applyRect, it.dur || 700, it.d || 0);
        } else if (it.kind === 'curve') {
          el.style.fill = 'none'; el.style.stroke = col; el.style.strokeWidth = it.w || .5; el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
          if (it.dash) el.setAttribute('stroke-dasharray', it.dash); else el.removeAttribute('stroke-dasharray');
          const v = { pts: it.pts };
          if (fresh) {
            el._cur = v; applyCurve(el, v);
            if (it.draw && !calm()) { el.setAttribute('pathLength', '1'); el.classList.add('draw'); setTimeout(() => { el.classList.remove('draw'); el.removeAttribute('pathLength'); }, 900); }
          } else tween(el, v, applyCurve, it.dur || 750);
        } else if (it.kind === 'path') {
          el.style.fill = it.fill || 'none'; el.style.stroke = it.c || 'none'; el.style.strokeWidth = it.w || .4;
          el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
          if (it.dash) el.setAttribute('stroke-dasharray', it.dash); else el.removeAttribute('stroke-dasharray');
          if (el.getAttribute('d') !== it.d) {
            el.setAttribute('d', it.d);
            if (it.draw && !it.dash && !calm()) { el.setAttribute('pathLength', '1'); el.classList.remove('draw'); el.getBoundingClientRect(); el.classList.add('draw'); setTimeout(() => { el.classList.remove('draw'); el.removeAttribute('pathLength'); }, 900); }
          }
        } else if (it.kind === 'text') {
          el.textContent = it.t; el.style.fill = col; el.style.fontSize = (it.fs || 3) + 'px';
          el.setAttribute('text-anchor', it.anchor || 'middle'); el.setAttribute('dominant-baseline', 'middle'); el.style.fontWeight = it.weight || 400;
          const v = { x: it.x, y: it.y };
          if (fresh) { el._cur = v; applyText(el, v); } else tween(el, v, applyText, 700);
        }
      });
      this.SM.forEach((el, k) => {
        if (!seen.has(k) && !el._rm) { el.style.opacity = '0'; el._rm = setTimeout(() => { TW.delete(el); el.remove(); this.SM.delete(k); }, 460); }
      });
    }
    pulse(k) { const el = this.TM.get(k); if (el && !calm()) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' }); }
  }
  AD.Stage = Stage;

  /* ---------- item constructors ---------- */
  AD.T = (k, x, y, w, h, t, c = '', fs = 3.6, d = 0, on) => ({ k, x, y, w, h, t, c, fs, d, on });
  AD.Ln = (k, x1, y1, x2, y2, c = 'var(--ink)', w = .4, o = {}) => ({ k, kind: 'line', x1, y1, x2, y2, c, w, ...o });
  AD.Arr = (k, x1, y1, x2, y2, c = 'var(--ink)', w = .45, o = {}) => ({ k, kind: 'line', x1, y1, x2, y2, c, w, arrow: true, ...o });
  AD.Circ = (k, x, y, r, fill = 'none', c, w, o = {}) => ({ k, kind: 'circle', x, y, r, fill, c, w, ...o });
  AD.Rect = (k, x, y, w, h, fill = 'none', c, sw, o = {}) => ({ k, kind: 'rect', x, y, w, h, fill, c, sw, ...o });
  AD.Txt = (k, x, y, t, fs = 3, c = 'var(--ink)', o = {}) => ({ k, kind: 'text', x, y, t, fs, c, ...o });
  AD.Curve = (k, pts, c = 'var(--hc)', w = .6, o = {}) => ({ k, kind: 'curve', pts, c, w, ...o });
})(window.AD);
