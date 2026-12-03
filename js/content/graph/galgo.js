/* Graph algorithms that record frames for the animations. */
(function () {
  const succ = (G, u) => G.edges.filter(e => e[0] === u || (!G.directed && e[1] === u)).map(e => e[0] === u ? e[1] : e[0]).sort();
  const wOf = (G, u, v) => { const e = G.edges.find(e => (e[0] === u && e[1] === v) || (!G.directed && e[0] === v && e[1] === u)); return e ? e[2] : undefined; };
  const ekey = (u, v) => u + '>' + v;

  /** DFS with timestamps (script 10.4), neighbours alphabetically */
  function dfs(G, roots) {
    const pre = {}, post = {}, cls = {}, F = []; let t = 1; const stack = [];
    const snap = (msg, cur, e) => F.push({ pre: { ...pre }, post: { ...post }, cls: { ...cls }, stack: stack.slice(), cur, e, msg });
    function visit(u) {
      pre[u] = t++; stack.push(u); snap(`visit(${u}): pre[${u}] = ${pre[u]}`, u);
      for (const v of succ(G, u)) {
        const k = G.directed ? ekey(u, v) : [u, v].sort().join('>');
        if (!G.directed && cls[k]) continue;
        if (pre[v] == null) { cls[k] = 'tree'; snap(`${u} → ${v}: unvisited ⇒ tree edge`, u, [u, v]); visit(v); snap(`back in ${u}`, u); }
        else {
          const c = post[v] == null ? 'back' : pre[u] < pre[v] ? 'forward' : 'cross';
          cls[k] = G.directed ? c : 'back';
          snap(`${u} → ${v}: ${v} ${post[v] == null ? 'still active (on the stack)' : 'already finished'} ⇒ ${cls[k]} edge`, u, [u, v]);
        }
      }
      post[u] = t++; stack.pop(); snap(`${u} finished: post[${u}] = ${post[u]}`, u);
    }
    (roots || Object.keys(G.nodes).sort()).forEach(r => { if (pre[r] == null) visit(r); });
    snap('DFS complete', null);
    return F;
  }

  /** BFS from s, neighbours alphabetically */
  function bfs(G, s) {
    const d = { [s]: 0 }, par = {}, Q = [s], F = [], done = [];
    F.push({ d: { ...d }, par: { ...par }, Q: Q.slice(), done: [], msg: `start: d[${s}] = 0, queue = [${s}]` });
    while (Q.length) {
      const u = Q.shift(); done.push(u);
      for (const v of succ(G, u)) if (d[v] == null) { d[v] = d[u] + 1; par[v] = u; Q.push(v); F.push({ d: { ...d }, par: { ...par }, Q: Q.slice(), done: done.slice(), cur: u, e: [u, v], msg: `dequeue ${u}: discover ${v}, d[${v}] = ${d[v]}` }); }
      F.push({ d: { ...d }, par: { ...par }, Q: Q.slice(), done: done.slice(), cur: u, msg: `${u} done; queue = [${Q.join(', ')}]` });
    }
    F.push({ d: { ...d }, par: { ...par }, Q: [], done: done.slice(), msg: 'BFS complete: tree edges = shortest paths', end: true });
    return F;
  }

  /** Dijkstra with a (conceptual) priority queue */
  function dijkstra(G, s) {
    const nodes = Object.keys(G.nodes), d = {}, par = {}, S = [], F = [];
    nodes.forEach(v => d[v] = Infinity); d[s] = 0;
    F.push({ d: { ...d }, par: { ...par }, S: [], msg: `d[${s}] = 0, all others ∞` });
    while (S.length < nodes.length) {
      const u = nodes.filter(v => !S.includes(v)).sort((a, b) => d[a] - d[b] || (a < b ? -1 : 1))[0];
      if (d[u] === Infinity) break;
      S.push(u); F.push({ d: { ...d }, par: { ...par }, S: S.slice(), cur: u, msg: `extractMin: ${u} with d = ${d[u]} is final` });
      for (const v of succ(G, u)) {
        if (S.includes(v)) continue;
        const nd = d[u] + wOf(G, u, v);
        if (nd < d[v]) { d[v] = nd; par[v] = u; F.push({ d: { ...d }, par: { ...par }, S: S.slice(), cur: u, e: [u, v], up: true, msg: `relax ${u}→${v}: ${d[u]} + ${wOf(G, u, v)} = ${nd} improves d[${v}]` }); }
        else F.push({ d: { ...d }, par: { ...par }, S: S.slice(), cur: u, e: [u, v], msg: `relax ${u}→${v}: ${d[u]} + ${wOf(G, u, v)} = ${nd} ≥ ${d[v]}, no change` });
      }
    }
    F.push({ d: { ...d }, par: { ...par }, S: S.slice(), msg: 'all vertices final', end: true });
    return F;
  }

  /** Bellman-Ford, in-place variant: rounds over all edges */
  function bellmanFord(G, s) {
    const nodes = Object.keys(G.nodes), d = {}, par = {}, F = [];
    nodes.forEach(v => d[v] = Infinity); d[s] = 0;
    F.push({ d: { ...d }, par: { ...par }, round: 0, msg: `T[${s}] = 0, others ∞` });
    for (let k = 1; k < nodes.length; k++) {
      let changed = false;
      for (const [u, v, w] of G.edges) {
        if (d[u] + w < d[v]) { d[v] = d[u] + w; par[v] = u; changed = true; F.push({ d: { ...d }, par: { ...par }, round: k, e: [u, v], up: true, msg: `round ${k}: ${u}→${v} improves T[${v}] to ${d[v]}` }); }
      }
      F.push({ d: { ...d }, par: { ...par }, round: k, msg: `end of round ${k}` + (changed ? '' : ': nothing changed, could stop early') });
    }
    const neg = G.edges.some(([u, v, w]) => d[u] + w < d[v]);
    F.push({ d: { ...d }, par: { ...par }, round: nodes.length, msg: neg ? 'round n still improves ⇒ negative cycle!' : `round n: no improvement ⇒ no negative cycle, T = distances`, end: true, neg });
    return F;
  }

  /** Hierholzer (script 9.4): find cycles, then splice */
  function euler(G, start) {
    const left = G.edges.map(e => [e[0], e[1]]), F = [], cycles = [];
    const take = u => { const i = left.findIndex(e => e[0] === u || e[1] === u); if (i < 0) return null; const e = left.splice(i, 1)[0]; return e[0] === u ? e[1] : e[0]; };
    let s = start;
    while (left.length) {
      if (!cycles.length) s = start; else { const flat = cycles.flat(); s = flat.find(v => left.some(e => e[0] === v || e[1] === v)); }
      const W = [s]; let u = s, v;
      while ((v = take(u)) != null) { W.push(v); u = v; F.push({ cycles: cycles.map(c => c.slice()), W: W.slice(), msg: `FindeZyklus(${s}): walk ${W.join('–')}` }); }
      cycles.push(W); F.push({ cycles: cycles.map(c => c.slice()), W: null, msg: `stuck at ${u} = start ${s}: cycle (${W.join(', ')}) found` });
    }
    // splice
    let tour = cycles[0].slice();
    for (let c = 1; c < cycles.length; c++) { const cy = cycles[c], at = tour.indexOf(cy[0]); tour = tour.slice(0, at).concat(cy, tour.slice(at + 1)); }
    F.push({ cycles: cycles.map(c => c.slice()), tour, msg: `splice cycles at common vertices: Euler tour (${tour.join(', ')})`, end: true });
    return F;
  }

  /** Kruskal with union-find (script: make / same / union, relabel the smaller set).
      Per edge: a 'check' frame (same(u, v)?) and then a 'take' or 'skip' frame. */
  function kruskal(G) {
    const nodes = Object.keys(G.nodes).sort(), rep = {}, members = {}, cnt = {};
    nodes.forEach(v => { rep[v] = v; members[v] = [v]; cnt[v] = 0; });
    const sorted = G.edges.slice().sort((a, b) => a[2] - b[2] || (a[0] + a[1] < b[0] + b[1] ? -1 : 1));
    const status = sorted.map(() => ''), T = [], F = [];
    const snap = o => F.push(Object.assign({ T: T.slice(), rep: { ...rep }, members: AD.clone(members), cnt: { ...cnt }, status: status.slice(), sorted }, o));
    snap({ phase: 'init', msg: 'make(V): every vertex is its own set · edges sorted by weight' });
    sorted.forEach((e, i) => {
      const [u, v, w] = e;
      status[i] = 'cur';
      snap({ phase: 'check', e, i, msg: `{${u},${v}} (${w}): same(${u}, ${v})?  rep[${u}] = ${rep[u]}, rep[${v}] = ${rep[v]}` });
      if (rep[u] === rep[v]) { status[i] = 'skip'; snap({ phase: 'skip', e, i, skip: true, msg: `rep[${u}] = rep[${v}] = ${rep[u]}: already connected ⇒ would close a cycle, skip` }); return; }
      let a = rep[u], b = rep[v];
      const sa = members[a].length, sb = members[b].length;
      if (sa < sb) [a, b] = [b, a];
      const moved = members[b].slice();
      moved.forEach(x => { rep[x] = a; cnt[x]++; });
      members[a] = members[a].concat(moved); members[b] = [];
      T.push(e); status[i] = 'take';
      snap({ phase: 'take', e, i, moved, a, b, sizes: [members[a].length - moved.length, moved.length], msg: `different sets ⇒ take {${u},${v}}; union relabels the smaller set {${moved.join(', ')}} → ${a}` });
    });
    snap({ phase: 'end', end: true, msg: `done: ${T.length} = n − 1 edges, MST weight ${T.reduce((a, e) => a + e[2], 0)}` });
    return F;
  }

  /** Prim from s with a binary min-heap keyed by d[v] and a position array pos[v].
      Frames with sub: true are the inner steps of a heap operation (sift-up / sift-down);
      the others show the state after each line of the pseudocode. */
  function prim(G, s) {
    const nodes = Object.keys(G.nodes).sort(), d = {}, p = {}, pos = {}, H = [], S = [], T = [], F = [];
    const ops = { ins: 0, ext: 0, dec: 0 };
    nodes.forEach(v => { d[v] = Infinity; p[v] = null; }); d[s] = 0;
    const snap = o => F.push(Object.assign({ H: H.slice(), pos: { ...pos }, d: { ...d }, p: { ...p }, S: S.slice(), T: T.slice(), inT: S.slice(), ops: { ...ops } }, o));
    const swap = (i, j) => { [H[i], H[j]] = [H[j], H[i]]; pos[H[i]] = i; pos[H[j]] = j; };
    const fd = x => x === Infinity ? '∞' : x;
    function siftUp(i, rec) {
      while (i > 0) {
        const q = (i - 1) >> 1;
        if (d[H[q]] <= d[H[i]]) { if (rec) snap({ sub: true, op: 'up', hi: [i, q], msg: `siftUp: parent ${H[q]} (${fd(d[H[q]])}) ≤ ${H[i]} (${d[H[i]]}) ⇒ stop` }); return; }
        const x = H[i]; swap(i, q); i = q;
        if (rec) snap({ sub: true, op: 'up', hi: [i], msg: `siftUp: ${x} (${d[x]}) < parent ⇒ swap, pos[${x}] = ${i + 1}` });
      }
      if (rec) snap({ sub: true, op: 'up', hi: [0], msg: `siftUp: ${H[0]} reached the root` });
    }
    function siftDown(i) {
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < H.length && d[H[l]] < d[H[m]]) m = l;
        if (r < H.length && d[H[r]] < d[H[m]]) m = r;
        if (m === i) { snap({ sub: true, op: 'down', hi: [i], msg: H.length ? `siftDown: ${H[i]} (${fd(d[H[i]])}) ≤ its children ⇒ stop` : 'heap is empty' }); return; }
        const x = H[i], y = H[m]; swap(i, m); i = m;
        snap({ sub: true, op: 'down', hi: [i], msg: `siftDown: smaller child ${y} (${fd(d[y])}) < ${x} (${fd(d[x])}) ⇒ swap` });
      }
    }
    nodes.forEach(v => { H.push(v); pos[v] = H.length - 1; ops.ins++; siftUp(H.length - 1, false); });
    snap({ phase: 'init', msg: `d[${s}] = 0, all other keys ∞; insert all ${nodes.length} vertices into the min-heap` });
    while (H.length) {
      const u = H[0]; ops.ext++;
      const last = H.pop(); delete pos[u];
      S.push(u);
      if (H.length) { H[0] = last; pos[last] = 0; }
      snap({ sub: true, op: 'ext', cur: u, msg: H.length ? `extractMin: root ${u} (${d[u]}) leaves; last leaf ${last} moves to the root, pos[${last}] = 1` : `extractMin: root ${u} (${d[u]}) leaves; the heap is now empty` });
      if (H.length) siftDown(0);
      if (p[u] != null) T.push([p[u], u, d[u]]);
      snap({ phase: 'ext', cur: u, e: p[u] != null ? [p[u], u] : null, msg: p[u] != null ? `extractMin → ${u} (key ${d[u]}): add edge {${p[u]},${u}} to T` : `extractMin → ${u} (key 0): start vertex, no edge yet` });
      for (const v of succ(G, u)) {
        if (S.includes(v)) continue;
        const w = wOf(G, u, v);
        if (w < d[v]) {
          const old = d[v]; d[v] = w; p[v] = u; ops.dec++;
          snap({ sub: true, op: 'dec', cur: u, e: [u, v], hi: [pos[v]], msg: `decreaseKey(${v}, ${w}): find ${v} via pos[${v}] = ${pos[v] + 1} in O(1), key ${fd(old)} → ${w}` });
          siftUp(pos[v], true);
          snap({ phase: 'dec', cur: u, e: [u, v], up: true, msg: `c(${u},${v}) = ${w} < d[${v}] = ${fd(old)} ⇒ d[${v}] = ${w}, p[${v}] = ${u}, decreaseKey` });
        } else snap({ phase: 'cmp', cur: u, e: [u, v], msg: `c(${u},${v}) = ${w} ≥ d[${v}] = ${d[v]} ⇒ no change` });
      }
    }
    snap({ phase: 'end', end: true, msg: `heap empty: MST weight ${T.reduce((a, e) => a + e[2], 0)} with ${ops.ext} × extractMin, ${ops.dec} × decreaseKey` });
    return F;
  }

  AD.GA = { succ, wOf, dfs, bfs, dijkstra, bellmanFord, euler, kruskal, prim };
  AD.fmtD = x => x === Infinity ? '∞' : String(x);
})();
