/* =========================================================
   Kit: reusable stage builders (arrays, bars, graphs, trees,
   DP tables, plots). They only return item lists, the Stage
   morphs between whatever lists you hand it.
   ========================================================= */
(function (AD) {
  'use strict';
  const { T, Ln, Arr, Curve, Rect } = AD;
  const K = AD.K = {};

  /* --- array as a row of cells. items: numbers | {id, v, c} --- */
  K.cells = function (p, items, o = {}) {
    const n = items.length, w = o.w || 8, h = o.h || 8, gap = o.gap ?? 1.2;
    const total = n * w + (n - 1) * gap;
    const x0 = o.x ?? ((o.cx ?? 50) - total / 2), y = o.y ?? 20, fs = o.fs || 3.8, base = o.base ?? 1;
    const out = [];
    items.forEach((it, i) => {
      const obj = typeof it === 'object' && it !== null ? it : { v: it };
      const key = p + (obj.id != null ? 'i' + obj.id : i);
      const c = (o.cls ? o.cls(i, obj.v, obj) : '') || obj.c || '';
      out.push(T(key, x0 + i * (w + gap), y + (o.lift && o.lift(i) ? -2.4 : 0), w, h, obj.t ?? obj.v, c, fs, (o.dd || 0) * i, o.on ? () => o.on(i) : undefined));
      if (o.idx) out.push(T(p + 'x' + i, x0 + i * (w + gap), y + h + .6, w, 4, String(i + base), 'lb', o.ifs || 2.6));
    });
    return out;
  };
  K.cellX = (n, i, o = {}) => { const w = o.w || 8, gap = o.gap ?? 1.2, total = n * w + (n - 1) * gap; return (o.x ?? ((o.cx ?? 50) - total / 2)) + i * (w + gap) + w / 2; };

  /* --- bar chart, bars keyed by id so swaps glide --- */
  K.bars = function (p, items, o = {}) {
    const n = items.length, w = o.w || 7, gap = o.gap ?? 1.4, base = o.base ?? 50, maxH = o.maxH || 36;
    const maxV = o.maxV || Math.max(...items.map(it => (typeof it === 'object' ? it.v : it)), 1);
    const total = n * w + (n - 1) * gap, x0 = o.x ?? ((o.cx ?? 50) - total / 2);
    const out = [];
    items.forEach((it, i) => {
      const obj = typeof it === 'object' ? it : { id: i, v: it };
      const hh = Math.max(4.2, obj.v / maxV * maxH);
      const c = (o.cls ? o.cls(i, obj.v, obj) : '') || obj.c || '';
      out.push(T(p + 'b' + (obj.id ?? i), x0 + i * (w + gap), base - hh, w, hh, obj.v, 'bar ' + c, o.fs || 3.2));
      if (o.idx) out.push(T(p + 'x' + i, x0 + i * (w + gap), base + .8, w, 4, String(i + (o.ib ?? 1)), 'lb', 2.5));
    });
    return out;
  };
  K.barX = (n, i, o = {}) => { const w = o.w || 7, gap = o.gap ?? 1.4, total = n * w + (n - 1) * gap; return (o.x ?? ((o.cx ?? 50) - total / 2)) + i * (w + gap) + w / 2; };

  /* --- pointer label above/below a column --- */
  K.ptr = (k, cx, y, label, c = 'solid', fs = 2.8, w = 7) => T(k, cx - w / 2, y, w, 4.6, label, c + ' pill', fs);

  /* --- graph --- G = {nodes:{A:[x,y]}, edges:[[u,v,w]], directed} --- */
  K.graph = function (p, G, o = {}) {
    const r = o.r || 3.4, out = [], has = new Set(G.edges.map(e => e[0] + '>' + e[1]));
    G.edges.forEach((e, i) => {
      const [u, v, wt] = e, a = G.nodes[u], b = G.nodes[v];
      const st = (o.edge ? o.edge(e, i) : null) || {};
      if (st.hide) return;
      const rev = G.directed && has.has(v + '>' + u);
      const bend = st.bend ?? (rev ? 2.6 : (e[3] || 0));
      const key = p + 'e' + u + '-' + v + (o.multi ? '#' + i : '');
      out.push(Ln(key, a[0], a[1], b[0], b[1], st.c || 'color-mix(in srgb, var(--ink) 45%, transparent)', st.w || .42,
        { arrow: !!G.directed, r1: r + .2, r2: r + .3, bend, dash: st.dash, op: st.op, draw: o.draw, flow: st.flow, under: true }));
      if (wt != null && o.weights !== false) {
        const [mx, my] = AD.lineMid(a[0], a[1], b[0], b[1], bend);
        const off = st.lo || [0, 0];
        out.push(T(key + 'w', mx - 2.6 + off[0], my - 2.1 + off[1], 5.2, 4.2, st.wt ?? wt, 'pill ' + (st.wc || 'tile-w'), o.wfs || 2.5));
      }
    });
    Object.entries(G.nodes).forEach(([id, [x, y]]) => {
      const st = (o.node ? o.node(id) : null) || {};
      if (st.hide) return;
      out.push(T(p + 'n' + id, x - r, y - r, 2 * r, 2 * r, st.t ?? id, 'round big ' + (st.c || ''), o.fs || 3.2, st.d || 0, st.on));
      if (st.sub != null) out.push(T(p + 's' + id, x - 5.5 + (st.so ? st.so[0] : 0), y + r + .5 + (st.so ? st.so[1] : 0), 11, 3.8, st.sub, 'pill ' + (st.sc || 'lb'), o.sfs || 2.4));
    });
    return out;
  };

  /* --- tree layout ---
     node: {id, t, c, ch:[node|null], w}  (null child = empty slot, keeps BST shape) */
  K.tree = function (p, root, o = {}) {
    const out = [], x0 = o.x0 ?? 6, x1 = o.x1 ?? 94, y0 = o.y0 ?? 7, dy = o.dy ?? 12, nw = o.nw ?? 6.4, nh = o.nh ?? 6.4;
    const isLeaf = n => !(n.ch || []).some(Boolean);
    let slots = 0;
    (function count(n) {
      if (isLeaf(n)) { slots++; return; }
      n.ch.forEach(c => c ? count(c) : (o.nullSlots ? slots++ : 0));
    })(root);
    const sw = (x1 - x0) / Math.max(1, slots);
    let s = 0;
    const slotX = () => x0 + sw * (s++ + .5);
    function place(n, depth) {
      let x;
      if (isLeaf(n)) x = slotX();
      else {
        const xs = [];
        n.ch.forEach(c => { if (c) xs.push(place(c, depth + 1)); else if (o.nullSlots) xs.push(slotX()); });
        x = (xs[0] + xs[xs.length - 1]) / 2;
      }
      n._x = x; n._y = y0 + depth * dy;
      return x;
    }
    place(root, 0);
    (function emit(n, parent) {
      if (!n) return;
      const w = n.w || nw;
      if (parent) {
        const st = n.ec || o.ec || 'color-mix(in srgb, var(--ink) 40%, transparent)';
        out.push(Ln(p + 'l' + n.id, parent._x, parent._y + nh / 2 - .3, n._x, n._y - nh / 2 + .3, st, n.ew || .4, { under: true, draw: o.draw }));
      }
      out.push(T(p + 'n' + n.id, n._x - w / 2, n._y - nh / 2, w, nh, n.t ?? n.id, (o.round !== false && !n.box ? 'round ' : '') + (n.c || ''), n.fs || o.fs || 3.1, n.d || 0, n.on));
      if (n.sub != null) out.push(T(p + 's' + n.id, n._x - 5, n._y + nh / 2 + .3, 10, 3.6, n.sub, 'lb', 2.3));
      (n.ch || []).forEach(c => emit(c, n));
    })(root, null);
    return out;
  };
  /* complete binary tree from a heap array (1-indexed semantics) */
  K.heapTree = function (arr, cls, label) {
    const mk = i => i >= arr.length ? null : {
      id: (typeof arr[i] === 'object' ? arr[i].id : i), t: label ? label(i) : (typeof arr[i] === 'object' ? arr[i].v : arr[i]),
      c: cls ? cls(i) : '', ch: [mk(2 * i + 1), mk(2 * i + 2)].filter(Boolean),
    };
    return mk(0);
  };

  /* --- table / DP grid --- */
  K.table = function (p, o) {
    const out = [], R = o.rows, C = o.cols, cw = o.cw || 6, ch = o.ch || 5.2, gap = o.gap ?? .6, fs = o.fs || 2.8;
    const lw = o.lw ?? (o.rowLab ? 7 : 0), lh = o.lh ?? (o.colLab ? 4.6 : 0);
    const totalW = lw + C * (cw + gap), x0 = o.x ?? (50 - totalW / 2), y0 = o.y ?? 4;
    if (o.colLab) for (let j = 0; j < C; j++) out.push(T(p + 'ch' + j, x0 + lw + j * (cw + gap), y0, cw, lh, o.colLab(j), 'lb ' + (o.colCls ? o.colCls(j) : ''), o.hfs || 2.5));
    if (o.rowLab) for (let i = 0; i < R; i++) out.push(T(p + 'rh' + i, x0, y0 + lh + i * (ch + gap), lw - .6, ch, o.rowLab(i), 'lb r ' + (o.rowCls ? o.rowCls(i) : ''), o.hfs || 2.5));
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const cell = o.cell(i, j); if (!cell) continue;
      out.push(T(p + 'c' + i + '_' + j, x0 + lw + j * (cw + gap), y0 + lh + i * (ch + gap), cw, ch, cell.t, cell.c || '', cell.fs || fs, cell.d || 0, cell.on));
    }
    return out;
  };
  K.tableXY = function (o, i, j) {
    const cw = o.cw || 6, ch = o.ch || 5.2, gap = o.gap ?? .6, lw = o.lw ?? (o.rowLab ? 7 : 0), lh = o.lh ?? (o.colLab ? 4.6 : 0);
    const totalW = lw + o.cols * (cw + gap), x0 = o.x ?? (50 - totalW / 2), y0 = o.y ?? 4;
    return [x0 + lw + j * (cw + gap) + cw / 2, y0 + lh + i * (ch + gap) + ch / 2];
  };

  /* --- function plot (growth curves) --- */
  K.plot = function (p, o) {
    const x0 = o.x ?? 10, y0 = o.y ?? 4, w = o.w ?? 84, h = o.h ?? 48, N = o.n || 80;
    const out = [
      Ln(p + 'ax', x0, y0 + h, x0 + w, y0 + h, 'var(--mut)', .3), Ln(p + 'ay', x0, y0, x0, y0 + h, 'var(--mut)', .3),
    ];
    if (o.xl) out.push(T(p + 'xl', x0 + w - 12, y0 + h + .8, 12, 4, o.xl, 'lb r', 2.6));
    if (o.yl) out.push(T(p + 'yl', x0 - 9.5, y0 - 1, 9, 4, o.yl, 'lb r', 2.6));
    (o.fns || []).forEach(fn => {
      const pts = [];
      for (let i = 0; i < N; i++) {
        const xv = (o.xmin || 0) + (o.xmax - (o.xmin || 0)) * i / (N - 1);
        const yv = fn.f(xv);
        const py = y0 + h - (yv / o.ymax) * h;
        pts.push([x0 + w * i / (N - 1), Math.max(y0 - .5, py)]);
      }
      out.push(Curve(p + 'f' + fn.k, pts, fn.c, fn.w || .65, { dash: fn.dash, op: fn.op }));
      if (fn.label) {
        let li = pts.findIndex(q => q[1] <= y0); if (li < 0) li = N - 1; li = Math.max(0, li - (fn.lb || 0));
        const [lx, ly] = pts[li];
        out.push(T(p + 'fl' + fn.k, Math.min(lx + .8, x0 + w - 1), ly - 2.2, fn.lw || 12, 4.2, fn.label, 'tx l ' + (fn.lc || ''), fn.lfs || 2.7));
      }
    });
    return out;
  };

  /* --- brace / bracket under a range of cells --- */
  K.span = function (k, xa, xb, y, label, c = 'var(--hc)', below = true) {
    const d = below ? 1.6 : -1.6;
    return [
      { k: k + 'p', kind: 'path', d: `M${xa},${y}L${xa},${y + d}L${xb},${y + d}L${xb},${y}`, c, w: .4 },
      label != null ? T(k + 't', (xa + xb) / 2 - 12, below ? y + d + .4 : y + d - 4.6, 24, 4.2, label, 'tx', 2.6) : null,
    ];
  };

  /* --- frame/box around a region --- */
  K.box = (k, x, y, w, h, c = 'var(--hc)', dash = '1 .8', fill = 'none') => Rect(k, x, y, w, h, fill, c, .35, { dash, rx: 2 });
  K.arrow = Arr;
})(window.AD);
