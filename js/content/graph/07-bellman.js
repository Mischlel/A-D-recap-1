(function () {
  const { T, K } = AD;
  const fd = AD.fmtD;
  const TRAP = { directed: true, nodes: { s: [10, 30], a: [40, 12], b: [40, 50], c: [76, 12] }, edges: [['s', 'a', 2], ['s', 'b', 5], ['b', 'a', -4], ['a', 'c', 1]] };
  const DJ = AD.GA.dijkstra(TRAP, 's'), dj = DJ[DJ.length - 1];
  const BFG = { directed: true, nodes: { s: [8, 30], a: [34, 10], b: [34, 50], c: [62, 30], d: [90, 12], e: [90, 50] }, edges: [['s', 'a', 6], ['s', 'b', 4], ['b', 'a', -3], ['a', 'c', 2], ['b', 'c', 5], ['c', 'd', -1], ['c', 'e', 4], ['d', 'e', 1]] };
  const BF = AD.GA.bellmanFord(BFG, 's');
  const NEG = { directed: true, nodes: { s: [10, 30], a: [40, 12], b: [70, 30], c: [40, 50] }, edges: [['s', 'a', 1], ['a', 'b', 2], ['b', 'c', -4], ['c', 'a', 1]] };
  const NF = AD.GA.bellmanFord(NEG, 's');
  const view = (G, Fr, sel) => K.graph('bf', G, {
    r: 3.8, node: id => ({ c: id === 's' ? 'solid' : Fr.d[id] < Infinity ? 'hl' : '', sub: 'T = ' + fd(Fr.d[id]), sc: 'pill' }),
    edge: e => { const act = Fr.e && Fr.e[0] === e[0] && Fr.e[1] === e[1]; if (act) return { c: 'var(--green)', w: 1, wc: 'okS' }; if (Fr.par[e[1]] === e[0]) return { c: 'var(--ink)', w: .8, wc: e[2] < 0 ? 'badS' : '' }; return { op: .5, wc: e[2] < 0 ? 'bad' : '' }; },
  });

  AD.module('graph', {
    id: 'bellman', title: 'Bellman-Ford & Negative Weights', sub: 'Why Dijkstra breaks, a DP over the number of edges, n − 1 rounds, negative-cycle test, DAGs',
    glyph: '−w', shape: 'soft', tags: ['script 11.4', 'exercise 10.5'],
    steps: [
      {
        t: 'Dijkstra with a negative edge goes wrong', mile: 'Trap',
        b: `<p>Dijkstra finalises $a$ with $d = 2$ early, then $c$ with 3. Only later it discovers $s → b → a$ with cost $5 − 4 = 1$, too late: $a$ and $c$ stay wrong.</p>
            <p>Also: with a <b>negative cycle</b> reachable from $s$, distances are $−∞$ (go around forever). We assume none exist and want to detect them.</p>`,
        st: { show: 'dij' }, ctl: [{ k: 'show', l: 'result', o: [['dij', 'Dijkstra'], ['true', 'true distances']] }],
        v: s => K.graph('tr', TRAP, { r: 3.8, node: id => { const tv = { s: 0, a: 1, b: 5, c: 2 }[id], v = s.show === 'dij' ? dj.d[id] : tv; return { c: s.show === 'dij' && v !== tv ? 'badS' : 'okS', sub: 'd = ' + v, sc: 'pill' }; }, edge: e => ({ wc: e[2] < 0 ? 'badS' : '' }) }),
      },
      {
        t: 'A DP over the number of edges', mile: 'DP',
        b: `<p>Break the cyclic dependency with an extra parameter: $T(v, k)$ = cost of a cheapest $s$-$v$ walk with <b>at most $k$ edges</b>.</p>
            <p>$T(v, 0) = 0$ if $v = s$, else ∞. &nbsp; $T(v, k) = min( T(v, k−1), min_{(u,v) ∈ E} T(u, k−1) + c(u, v) )$.</p>
            <p>Without negative cycles a cheapest walk is a path, so ≤ $n − 1$ edges: $d(s, v) = T(v, n−1)$. Each round costs $O(n + m)$ ⇒ <b>$O(n·(n + m))$</b>.</p>`,
        st: {},
        v: () => {
          const nodes = Object.keys(BFG.nodes), R = [{}]; nodes.forEach(v => R[0][v] = v === 's' ? 0 : Infinity);
          for (let k = 1; k <= 5; k++) { R[k] = { ...R[k - 1] }; BFG.edges.forEach(([u, v, w]) => { if (R[k - 1][u] + w < R[k][v]) R[k][v] = R[k - 1][u] + w; }); }
          return K.table('tv', { rows: 6, cols: nodes.length, x: 50 - (8 + 6 * 9.2) / 2, y: 6, cw: 8.6, ch: 6.6, gap: .6, rowLab: k => 'k=' + k, colLab: j => nodes[j], lw: 8, hfs: 2.8, fs: 3, cell: (k, j) => ({ t: fd(R[k][nodes[j]]), c: k && R[k][nodes[j]] !== R[k - 1][nodes[j]] ? 'warn' : R[k][nodes[j]] < Infinity ? 'ok' : '' }) });
        },
        tok: () => ({ title: 'Recurrence', toks: [['T(v,k)', 'blue'], '=', 'min(', ['T(v,k−1)', 'pur'], ',', ['T(u,k−1) + c(u,v)', 'yel'], ')'] }),
      },
      {
        t: 'In-place Bellman-Ford: n − 1 rounds of relaxing every edge', mile: 'Run',
        b: `<p>Practical version: one array $T[v]$; in each of $n − 1$ rounds relax <b>all</b> edges. Values may become small even earlier (updates within a round are reused), but never too small: $T[v]$ is always the cost of some walk, and after round $k$ at most the best ≤ $k$-edge cost (two invariants, Lemma 11.9).</p>
            <p>Runtime <b>$O(n·m)$</b>. Negative edges in red.</p>`,
        st: { f: 0 }, sim: { n: BF.length, ms: 900 },
        v: s => view(BFG, BF[s.f]).concat([T('m', 4, 56, 92, 5.4, BF[s.f].msg, BF[s.f].end ? 'okS' : 'panel', 2.6)]),
        lad: () => ({ title: 'Bellman-Ford(s)', lines: ['T[s] ← 0; T[v] ← ∞ for v ≠ s', 'for k ← 1 … n − 1:', '    for each edge (u, v) ∈ E:', '        T[v] ← min(T[v], T[u] + c(u, v))', 'return T'] }),
        tok: s => ({ title: 'Round', toks: [['k = ' + BF[s.f].round, 'hc'], 'of', ['n − 1 = 5', '']] }),
      },
      {
        t: 'Detecting negative cycles: one more round', mile: 'Neg. cycle',
        b: `<p>After $n − 1$ rounds all distances are correct <b>if</b> there is no negative cycle. So run round $n$: if any edge can still be relaxed, a negative cycle is reachable from $s$.</p>
            <p>Here $a → b → c → a$ costs $2 − 4 + 1 = −1$.</p>`,
        st: { f: 0 }, sim: { n: NF.length, ms: 900 },
        v: s => view(NEG, NF[s.f]).concat([T('m', 4, 56, 92, 5.4, NF[s.f].msg, NF[s.f].end ? 'badS' : 'panel', 2.6)]),
        check: { type: 'mc', q: 'How do you detect a negative cycle with Bellman-Ford?', o: ['If an n-th round still improves some value', 'If some T[v] becomes negative', 'If two vertices get the same value', 'If the algorithm needs more than m rounds'], a: 0, hint: 'Negative distances are allowed without cycles.', why: 'Without negative cycles everything is final after $n − 1$ rounds.' },
      },
      {
        t: 'Special case DAG: one pass in topological order', mile: 'DAG',
        b: `<p>In a DAG there are no cycles at all, so the recursion $d(s, v) = min_{(u,v)} d(s, u) + c(u, v)$ is acyclic: evaluate it in <b>topological order</b>. Works with negative weights, runtime <b>$O(n + m)$</b>.</p>
            <div class="box tip"><span class="bt">Summary</span>unweighted: BFS · DAG: topo DP · $c ≥ 0$: Dijkstra · general: Bellman-Ford.</div>`,
        st: {},
        v: () => {
          const D = { directed: true, nodes: { s: [8, 30], a: [28, 12], b: [28, 48], c: [52, 30], d: [74, 12], e: [92, 40] }, edges: [['s', 'a', 3], ['s', 'b', 1], ['b', 'a', -1], ['a', 'c', 2], ['b', 'c', 6], ['c', 'd', -2], ['c', 'e', 3], ['d', 'e', 4]] };
          const dist = { s: 0, b: 1, a: 0, c: 2, d: 0, e: 4 }, ord = ['s', 'b', 'a', 'c', 'd', 'e'];
          return K.graph('dag', D, { r: 3.8, node: id => ({ t: id, c: 'okS', sub: (ord.indexOf(id) + 1) + '. d = ' + dist[id], sc: 'pill' }), edge: e => ({ wc: e[2] < 0 ? 'badS' : '' }) });
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Runtime of Bellman-Ford?', o: ['$O(n·m)$', '$O((n + m) log n)$', '$O(n + m)$', '$O(n^2 log n)$'], a: 0, why: '$n − 1$ rounds, each over all $m$ edges.' },
      { type: 'mc', q: 'Why are $n − 1$ rounds enough (no negative cycles)?', o: ['A cheapest walk can be shortened to a path, which has at most $n − 1$ edges', 'Because the graph has $n − 1$ edges', 'Because Dijkstra needs $n$ rounds', 'They are not enough'], a: 0, why: '$d(s, v) = T(v, n−1)$.' },
      { type: 'mc', q: 'Shortest paths in a DAG with negative weights: best method?', o: ['DP in topological order, $O(n + m)$', 'Dijkstra', 'BFS', 'Bellman-Ford is the only option'], a: 0, why: 'No cycles ⇒ acyclic recursion.' },
      { type: 'mc', q: 'Exercise 10.5 (fuel cost minus passenger payment, no profitable round trip). Which algorithm?', o: ['Bellman-Ford on the directed graph with weight fuel − payment', 'Dijkstra with weights fuel − payment', 'BFS', 'Prim'], a: 0, why: 'Weights can be negative, but there are no negative cycles.' },
    ],
  });
})();
