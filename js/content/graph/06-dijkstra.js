(function () {
  const { T, K } = AD;
  const G = { directed: true, nodes: { s: [8, 30], a: [32, 10], b: [32, 50], c: [58, 14], d: [62, 46], e: [90, 30] }, edges: [['s', 'a', 4], ['s', 'b', 1], ['b', 'a', 2], ['a', 'c', 1], ['b', 'c', 5], ['b', 'd', 8], ['c', 'd', 3], ['d', 'e', 1], ['c', 'e', 6]] };
  const F = AD.GA.dijkstra(G, 's');
  const fd = AD.fmtD;
  function view(Fr) {
    return K.graph('dj', G, {
      r: 3.8,
      node: id => ({ c: Fr.cur === id ? 'warnS' : Fr.S.includes(id) ? 'okS' : Fr.d[id] < Infinity ? 'hl' : '', sub: 'd = ' + fd(Fr.d[id]), sc: Fr.S.includes(id) ? 'ok' : 'pill' }),
      edge: e => { const act = Fr.e && Fr.e[0] === e[0] && Fr.e[1] === e[1]; if (act) return { c: Fr.up ? 'var(--green)' : 'var(--red)', w: 1, wc: Fr.up ? 'okS' : 'bad' }; if (Fr.par[e[1]] === e[0]) return { c: 'var(--ink)', w: .8 }; return { op: .45 }; },
    });
  }

  AD.module('graph', {
    id: 'dijkstra', title: 'Dijkstra\'s Algorithm', sub: 'Shortest paths with non-negative weights: extract the closest vertex, relax its edges',
    glyph: 'd[v]', shape: 'cookie', tags: ['script 11.3', 'invariant'],
    steps: [
      {
        t: 'Single-source shortest paths', mile: 'Problem',
        b: `<p>Weighted directed graph, costs $c(e) ≥ 0$, start $s$. Wanted: $d(s, v)$ = cost of a cheapest $s$-$v$ walk for every $v$.</p>
            <p>Key structure: subpaths of shortest paths are shortest, and $d(s, v) = min_{(u,v) ∈ E} d(s, u) + c(u, v)$. But this recursion is <b>cyclic</b> in general. Dijkstra's idea: compute the vertices <b>in order of their distance</b>; then each one only depends on closer ones.</p>`,
        st: {},
        v: () => K.graph('dj', G, { r: 3.8, node: id => ({ c: id === 's' ? 'solid' : 'hl' }) }),
      },
      {
        t: 'Extract the closest, relax its edges', mile: 'Run',
        b: `<p>Maintain tentative distances $d[v]$ (∞ at first, $d[s] = 0$) and the set $S$ of finished vertices.</p>
            <ol><li>Pick $u ∉ S$ with <b>smallest</b> $d[u]$: it is final, add it to $S$ (green).</li><li><b>Relax</b> every edge $(u, v)$: $d[v] ← min(d[v], d[u] + c(u, v))$.</li></ol>
            <p>Thick black edges = current parent pointers (shortest-path tree).</p>`,
        st: { f: 0 }, sim: { n: F.length, ms: 1000 },
        v: s => view(F[s.f]).concat([T('m', 4, 56, 92, 5.4, F[s.f].msg, F[s.f].end ? 'okS' : 'panel', 2.6)]),
        lad: s => ({ title: 'Dijkstra(G, s)', lines: ['d[s] ← 0; d[v] ← ∞ for v ≠ s; S ← ∅', 'while S ≠ V:', '    u ← argmin { d[v] : v ∉ S }   ▷ extractMin', '    S ← S ∪ {u}', '    for (u, v) ∈ E: if d[u] + c(u,v) < d[v]:', '        d[v] ← d[u] + c(u,v); parent[v] ← u  ▷ decreaseKey'], hl: F[s.f].e ? (F[s.f].up ? [4, 5] : [4]) : F[s.f].cur ? [2, 3] : s.f === 0 ? [0] : [] }),
        tok: s => ({ title: 'Finished set S', toks: F[s.f].S.length ? F[s.f].S.map(v => [v + ': ' + fd(F[s.f].d[v]), 'green']) : [['∅', '']] }),
      },
      {
        t: 'Why it is correct: the invariant', mile: 'Invariant',
        b: `<div class="box def"><span class="bt">Invariant</span>For every $v ∈ S$: $d[v] = d(s, v)$. For $v ∉ S$: $d[v]$ = cost of a cheapest path to $v$ whose vertices except $v$ all lie in $S$.</div>
            <p>Let $u$ be the extracted vertex and $W$ any $s$-$u$ path. $W$ leaves $S$ for the first time at some edge $(w, x)$. Then $c(W) ≥ d(s, w) + c(w, x) ≥ d[x] ≥ d[u]$, because the rest of $W$ costs $≥ 0$ and $u$ had the minimum. So $d[u]$ is optimal. <b>This is exactly where non-negative weights are needed.</b></p>`,
        st: {},
        v: () => [K.box('S', 4, 4, 54, 54, 'var(--green)', '1.2 .8', 'color-mix(in srgb, var(--green) 8%, transparent)'), T('Sl', 6, 5, 8, 6, 'S', 'tx big', 3.6),
          T('s', 8, 26, 7, 7, 's', 'round okS', 3), T('w', 40, 26, 7, 7, 'w', 'round okS', 3), T('x', 66, 14, 7, 7, 'x', 'round hl', 3), T('u', 66, 40, 7, 7, 'u', 'round warnS', 3), T('v', 86, 26, 7, 7, 'v', 'round', 3),
          AD.Arr('sw', 11.5, 29.5, 43.5, 29.5, 'var(--green)', .6, { r1: 3.6, r2: 3.8 }), AD.Arr('wx', 43.5, 29.5, 69.5, 17.5, 'var(--yel)', .6, { r1: 3.6, r2: 3.8 }), AD.Arr('xv', 69.5, 17.5, 89.5, 29.5, 'var(--mut)', .5, { r1: 3.6, r2: 3.8, dash: '1 .8' }), AD.Arr('vu', 89.5, 29.5, 69.5, 43.5, 'var(--mut)', .5, { r1: 3.6, r2: 3.8, dash: '1 .8' }),
          T('cap', 4, 56, 92, 5.4, 'any other path leaves S somewhere (w → x) and is already ≥ d[x] ≥ d[u]', 'pill', 2.5)],
      },
      {
        t: 'Runtime with a priority queue', mile: 'Runtime',
        b: `<p>Store the vertices not in $S$ in a min-heap keyed by $d[v]$:</p>
            <ul><li>$n$ × extractMin: $O(n log n)$,</li><li>≤ $m$ × decreaseKey (one per successful relaxation): $O(m log n)$.</li></ul>
            <p>Total <b>$O((n + m) log n)$</b>. (With an array instead of a heap: $O(n^2 + m)$, better for very dense graphs. Fibonacci heaps: $O(m + n log n)$, not covered.)</p>`,
        st: { impl: 'heap' }, ctl: [{ k: 'impl', l: 'PQ', o: [['heap', 'binary heap'], ['array', 'plain array']] }],
        v: s => { const H = s.impl === 'heap'; return [T('a', 6, 10, 40, 9, 'extractMin × n', 'tx r', 3), T('av', 48, 10, 46, 9, H ? 'O(log n) each' : 'O(n) each', H ? 'okS' : 'warnS', 3), T('b', 6, 24, 40, 9, 'decreaseKey × m', 'tx r', 3), T('bv', 48, 24, 46, 9, H ? 'O(log n) each' : 'O(1) each', 'okS', 3), T('t', 14, 42, 72, 9, H ? 'O((n + m) log n)' : 'O(n² + m)', 'solid big', 3.6)]; },
        check: { type: 'mc', q: 'Why does Dijkstra fail with negative edge weights?', o: ['A vertex is declared final although a later negative edge could still make it cheaper', 'The heap cannot store negative keys', 'It runs forever', 'It does not fail'], a: 0, why: 'The correctness argument needs the rest of a path to cost ≥ 0.' },
      },
    ],
    recap: [
      { type: 'text', q: 'In the module graph, in which order are the vertices extracted? (e.g. <code>s a b c d e</code>)', a: ['s b a c d e', 'sbacde'], norm: s => s.replace(/[^a-z]/gi, '').toLowerCase(), hint: 'Distances: s 0, b 1, a 3, c 4, d 7, e 8.', why: 'By increasing distance: s, b, a, c, d, e.' },
      { type: 'num', q: 'Final distance $d(s, e)$ in the module graph?', a: 8, why: 's → b → a → c → d → e: 1 + 2 + 1 + 3 + 1 = 8.' },
      { type: 'mc', q: 'Runtime of Dijkstra with a binary heap?', o: ['$O((n + m) log n)$', '$O(nm)$', '$O(n + m)$', '$O(n^3)$'], a: 0, why: 'extractMin and decreaseKey are $O(log n)$.' },
      { type: 'mc', q: 'Dijkstra\'s invariant?', o: ['Every vertex in $S$ has its exact distance $d(s, v)$', 'All $d[v]$ are always exact', 'The heap is sorted', '$S$ contains all vertices with $d[v] &lt; ∞$'], a: 0, why: 'Proven by the "path leaves S" argument.' },
    ],
  });
})();
