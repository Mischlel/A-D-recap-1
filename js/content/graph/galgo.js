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

  /** Kruskal with union-find (relabel the smaller set) */
  function kruskal(G) {
    const rep = {}; Object.keys(G.nodes).forEach(v => rep[v] = v);
    const members = {}; Object.keys(G.nodes).forEach(v => members[v] = [v]);
    const sorted = G.edges.slice().sort((a, b) => a[2] - b[2] || (a[0] + a[1] < b[0] + b[1] ? -1 : 1)), T = [], F = [];
    F.push({ T: [], rep: { ...rep }, msg: 'sort edges by weight; every vertex is its own component' });
    for (const e of sorted) {
      const [u, v, w] = e;
      if (rep[u] === rep[v]) { F.push({ T: T.slice(), rep: { ...rep }, e, skip: true, msg: `{${u},${v}} (${w}): same component ⇒ would close a cycle, skip` }); continue; }
      let a = rep[u], b = rep[v]; if (members[a].length < members[b].length) [a, b] = [b, a];
      members[b].forEach(x => { rep[x] = a; members[a].push(x); }); members[b] = [];
      T.push(e); F.push({ T: T.slice(), rep: { ...rep }, e, msg: `{${u},${v}} (${w}): connects two components ⇒ take it, union` });
    }
    F.push({ T: T.slice(), rep: { ...rep }, end: true, msg: `MST weight ${T.reduce((a, e) => a + e[2], 0)}` });
    return F;
  }
  /** Prim from s */
  function prim(G, s) {
    const inT = [s], T = [], F = [{ inT: [s], T: [], msg: `start at ${s}` }];
    const nodes = Object.keys(G.nodes);
    while (inT.length < nodes.length) {
      let best = null;
      G.edges.forEach(e => { const a = inT.includes(e[0]), b = inT.includes(e[1]); if (a !== b && (!best || e[2] < best[2])) best = e; });
      T.push(best); inT.push(inT.includes(best[0]) ? best[1] : best[0]);
      F.push({ inT: inT.slice(), T: T.slice(), e: best, msg: `cheapest edge leaving the tree: {${best[0]},${best[1]}} (${best[2]})` });
    }
    F.push({ inT: inT.slice(), T: T.slice(), end: true, msg: `MST weight ${T.reduce((a, e) => a + e[2], 0)}` });
    return F;
  }

  AD.GA = { succ, wOf, dfs, bfs, dijkstra, bellmanFord, euler, kruskal, prim };
  AD.fmtD = x => x === Infinity ? '∞' : String(x);
})();
