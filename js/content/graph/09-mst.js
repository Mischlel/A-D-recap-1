(function () {
  const { T, K, Ln } = AD;
  const fd = AD.fmtD;
  const E = [['A', 'B', 4], ['A', 'C', 3], ['B', 'C', 1], ['B', 'D', 2], ['C', 'D', 4], ['C', 'F', 7], ['D', 'E', 5], ['D', 'F', 6], ['E', 'F', 2]];
  /* wide layout (problem, cut, comparison) and left layout (runs with a data-structure panel on the right) */
  const G = { nodes: { A: [10, 30], B: [34, 10], C: [34, 50], D: [60, 30], E: [84, 10], F: [88, 48] }, edges: E };
  const GL = { nodes: { A: [7, 25], B: [22, 8], C: [22, 42], D: [38, 25], E: [53, 8], F: [55, 40] }, edges: E };
  const V = Object.keys(G.nodes).sort();
  const KF = AD.GA.kruskal(G), PF = AD.GA.prim(G, 'A');
  const PM = PF.filter(f => !f.sub);                 // one frame per pseudocode step
  const KU = KF.filter(f => f.phase !== 'check');    // one frame per same/union
  const same = (e, f) => f && ((e[0] === f[0] && e[1] === f[1]) || (e[0] === f[1] && e[1] === f[0]));
  const inT = (T_, e) => T_.some(f => same(e, f));
  const wsum = T_ => T_.reduce((a, e) => a + e[2], 0);
  const COMP = { A: 'blueS', B: 'purS', C: 'warnS', D: 'okS', E: 'badS', F: 'solid' };
  const TOKC = { A: 'blue', B: 'pur', C: 'yel', D: 'green', E: 'red', F: 'hc' };
  const GREEN = { c: 'var(--green)', w: 1.1, wc: 'okS' };
  const MST = KF[KF.length - 1].T;

  /* ---------- Prim views ---------- */
  function primGraph(F) {
    return K.graph('m', GL, {
      r: 3.6,
      node: id => ({ c: F.cur === id ? 'warnS' : F.S.includes(id) ? 'okS' : F.d[id] < Infinity ? 'hl' : '', sub: 'd = ' + fd(F.d[id]), sc: F.S.includes(id) ? 'ok' : 'tile-w' }),
      edge: e => {
        if (same(e, F.e)) return F.phase === 'cmp' ? { c: 'var(--red)', w: .9, wc: 'bad' } : F.phase === 'ext' ? { c: 'var(--green)', w: 1.7, wc: 'okS' } : { c: 'var(--blue)', w: 1.1, wc: 'blueS' };
        if (inT(F.T, e)) return GREEN;
        const par = (!F.S.includes(e[1]) && F.p[e[1]] === e[0]) || (!F.S.includes(e[0]) && F.p[e[0]] === e[1]);
        return par ? { c: 'var(--yel)', w: .7, dash: '1.2 .7', wc: 'warn' } : { op: .3 };
      },
    });
  }
  function heapList(F) {
    const out = [T('hh', 63, 1, 35, 4.4, 'min-heap H (array): vertex · key', 'lb', 2.3)];
    F.H.forEach((v, i) => {
      const act = F.e && F.e[1] === v && F.phase === 'dec';
      out.push(T('hi' + i, 62, 6 + i * 6.2, 4.4, 5.4, String(i + 1), 'lb', 2.3));
      out.push(T('hv' + v, 67, 6 + i * 6.2, 27, 5.4, v + '  ·  ' + fd(F.d[v]), act ? 'warnS' : i === 0 ? 'blueS' : '', 2.8));
    });
    out.push(T('sl', 61, 45, 6, 5, 'S =', 'lb r', 2.4));
    F.S.forEach((v, i) => out.push(T('hv' + v, 67.5 + i * 5, 45, 4.6, 5, v, F.cur === v ? 'warnS' : 'okS', 2.6)));
    return out;
  }

  /* ---------- heap close-up (tree + array + pos[]) ---------- */
  function heapView(F) {
    const hi = F.hi || [], col = i => hi.includes(i) ? (F.op === 'dec' || F.op === 'up' ? 'warnS' : 'blueS') : '';
    const out = [];
    if (F.H.length) {
      const root = K.heapTree(F.H.map(v => ({ id: v, v: v + ' · ' + fd(F.d[v]) })), col);
      out.push(...K.tree('ht', root, { x0: 3, x1: 57, y0: 6, dy: 11.5, nw: 10, nh: 6.2, fs: 2.7, round: false }));
    } else out.push(T('hempty', 18, 14, 24, 7, 'H = ∅', 'lb big', 3.2));
    F.H.forEach((v, i) => {
      out.push(T('ha' + v, 3 + i * 9.2, 40, 8.6, 5.6, v + ' ' + fd(F.d[v]), col(i) || 'hl', 2.6));
      out.push(T('hx' + i, 3 + i * 9.2, 46, 8.6, 3.6, 'H[' + (i + 1) + ']', 'lb', 2.1));
    });
    out.push(...K.table('pt', {
      rows: V.length, cols: 3, x: 63, y: 1, cw: 10.4, ch: 5.6, gap: .6, colLab: j => ['v', 'd[v]', 'pos[v]'][j], hfs: 2.4, fs: 2.7,
      cell: (i, j) => {
        const v = V[i], inH = F.pos[v] != null, act = inH && hi.includes(F.pos[v]);
        return { t: [v, fd(F.d[v]), inH ? String(F.pos[v] + 1) : '—'][j], c: act ? 'warnS' : !inH ? (j === 0 ? 'okS' : 'dim') : j === 2 ? 'blue' : '' };
      },
    }));
    return out;
  }

  /* ---------- Kruskal views ---------- */
  function kruskalGraph(F) {
    return K.graph('m', GL, {
      r: 3.6,
      node: id => ({ c: F.moved && F.moved.includes(id) ? COMP[F.rep[id]] + ' ring' : COMP[F.rep[id]], sub: 'rep ' + F.rep[id], sc: 'tile-w' }),
      edge: e => same(e, F.e) ? ({ skip: { c: 'var(--red)', w: 1.2, wc: 'badS' }, take: { c: 'var(--green)', w: 1.7, wc: 'okS' } }[F.phase] || { c: 'var(--blue)', w: 1.2, wc: 'blueS' }) : inT(F.T, e) ? GREEN : { op: .35 },
    });
  }
  function sortedList(F) {
    const out = [];
    F.sorted.forEach((e, i) => {
      const st = F.status[i];
      out.push(T('ki' + i, 61, 1.5 + i * 5.7, 4.4, 5, String(i + 1), 'lb', 2.2));
      out.push(T('ke' + i, 66, 1.5 + i * 5.7, 28, 5, `{${e[0]},${e[1]}}   ${e[2]}`, st === 'take' ? 'okS' : st === 'skip' ? 'bad strike' : st === 'cur' ? 'blueS' : '', 2.7));
    });
    return out;
  }
  const sets = F => V.filter(r => F.members[r].length).map(r => ['{' + F.members[r].join(', ') + '}', TOKC[r]]);

  /* ---------- union-find close-up ---------- */
  function ufView(F) {
    const mv = F.moved || [];
    const out = K.table('uf', {
      rows: 2, cols: V.length, y: 1, cw: 9, ch: 6, gap: .6, lw: 16, hfs: 2.6, fs: 3, rowLab: i => ['rep[v]', 'relabelled'][i], colLab: j => V[j],
      cell: (i, j) => { const v = V[j], m = mv.includes(v); return i === 0 ? { t: F.rep[v], c: m ? 'warnS' : COMP[F.rep[v]] } : { t: F.cnt[v] + '×', c: m ? 'warn' : F.cnt[v] ? 'hl' : '' }; },
    });
    V.forEach((r, k) => {
      const y = 21 + k * 5.6, L = F.members[r];
      out.push(T('ul' + r, 4, y, 20, 4.8, 'members[' + r + ']', 'lb r', 2.4));
      if (!L.length) out.push(T('ue' + r, 26, y, 6.4, 4.8, '∅', 'lb', 2.6));
      L.forEach((m, j) => out.push(T('um' + m, 26 + j * 7.2, y, 6.4, 4.8, m, mv.includes(m) ? 'warnS' : COMP[r], 2.8)));
      if (L.length) out.push(T('uz' + r, 27 + L.length * 7.2, y, 14, 4.8, 'size ' + L.length, 'lb l', 2.3));
    });
    return out;
  }

  /* ---------- relabel counting: union by size vs. naive ---------- */
  function relabels(strat, seq, n = 16) {
    const rep = [], mem = [], cnt = Array(n).fill(0);
    for (let i = 0; i < n; i++) { rep[i] = i; mem[i] = [i]; }
    const U = [];
    if (seq === 'chain') for (let i = 1; i < n; i++) U.push([i, 0]);
    else for (let s = 1; s < n; s *= 2) for (let j = 0; j + s < n; j += 2 * s) U.push([j, j + s]);
    U.forEach(([u, v]) => {
      let a = rep[u], b = rep[v];
      if (strat === 'size' && mem[a].length < mem[b].length) [a, b] = [b, a];
      mem[b].forEach(x => { rep[x] = a; cnt[x]++; }); mem[a] = mem[a].concat(mem[b]); mem[b] = [];
    });
    return cnt;
  }

  AD.module('graph', {
    id: 'mst', title: 'Minimum Spanning Trees', sub: 'Cut property, Prim with a min-heap, Kruskal with union-find: pseudocode, data structures, runtimes',
    glyph: 'MST', shape: 'clover', tags: ['script ch. 12', 'heap · union-find'],
    steps: [
      {
        t: 'Connect everything as cheaply as possible', mile: 'Problem',
        b: `<p>Undirected, connected graph with edge weights $c(e)$. A <b>spanning tree</b> connects all $n$ vertices with $n − 1$ edges and no cycle. Wanted: one of minimum total weight (<b>MST</b>), e.g. the cheapest cable network.</p>
            <p>Two greedy algorithms, two different data structures:</p>
            <ul><li><b>Prim</b>: grows one tree, needs a <b>priority queue</b> (min-heap with <code>decreaseKey</code>).</li><li><b>Kruskal</b>: merges a forest, needs <b>sorting</b> + <b>union-find</b> (<code>make</code>, <code>same</code>, <code>union</code>).</li></ul>`,
        st: {},
        v: () => K.graph('m', G, { r: 3.8, node: () => ({ c: 'hl' }), edge: e => inT(MST, e) ? GREEN : { op: .35 } }).concat([T('w', 30, 56, 40, 5.4, 'MST weight 13 = 3 + 1 + 2 + 5 + 2', 'okS pill', 2.6)]),
      },
      {
        t: 'Why greedy works: the cut property', mile: 'Cut',
        b: `<p>Split the vertices into two non-empty sides $S$ and $V \\ S$ (a <b>cut</b>). An edge <b>crosses</b> the cut if its endpoints lie on different sides.</p>
            <div class="box thm"><span class="bt">Cut property</span>A cheapest edge crossing any cut belongs to some MST.</div>
            <p><b>Proof (exchange):</b> let $e$ be a cheapest crossing edge and $T$ an MST without $e$. $T + e$ contains a cycle; it crosses the cut once via $e$, so it crosses a second time via some $e'$. $T − e' + e$ is again a spanning tree and $c(e) ≤ c(e')$, so it is also minimal.</p>
            <p>Prim uses the cut "tree vs. rest", Kruskal the cut "component of $u$ vs. rest".</p>`,
        st: { cut: 'b' }, ctl: [{ k: 'cut', l: 'side S', o: [['a', '{A}'], ['b', '{A,B,C}'], ['c', '{A,B,C,D}'], ['d', '{A,C,F}']] }],
        v: s => {
          const S = { a: ['A'], b: ['A', 'B', 'C'], c: ['A', 'B', 'C', 'D'], d: ['A', 'C', 'F'] }[s.cut];
          const cross = E.filter(e => S.includes(e[0]) !== S.includes(e[1]));
          const best = cross.reduce((a, e) => e[2] < a[2] ? e : a);
          return K.graph('m', G, {
            r: 3.8, node: id => ({ c: S.includes(id) ? 'blueS' : 'purS' }),
            edge: e => same(e, best) ? GREEN : cross.includes(e) ? { c: 'var(--yel)', w: .7, dash: '1.2 .7', wc: 'warn' } : { op: .25 },
          }).concat([T('cm', 4, 56, 92, 5.4, `crossing: ${cross.map(e => e[0] + e[1] + ' ' + e[2]).join(', ')}  ⇒  cheapest ${best[0]}${best[1]} (${best[2]}) is in an MST`, 'pill', 2.5)]);
        },
        tok: () => ({ title: 'Legend', toks: [['side S', 'blue'], ['V \\ S', 'pur'], ['crossing', 'yel'], ['cheapest crossing', 'green']] }),
        check: { type: 'mc', q: 'Cut $S = {A, B, C}$ in the module graph. Which edge must be in an MST by the cut property?', o: ['{B, D} with weight 2', '{B, C} with weight 1', '{C, D} with weight 4', '{C, F} with weight 7'], a: 0, hint: '{B, C} does not cross this cut.', why: 'Crossing edges: BD 2, CD 4, CF 7; the cheapest is BD.' },
      },
      {
        t: 'Prim: grow one tree, step by step', mile: 'Prim',
        b: `<p>Start at $s$. Every outside vertex $v$ keeps a key $d[v]$ = weight of the <b>cheapest edge from $v$ into the tree</b> (and $p[v]$ = its tree endpoint). Repeatedly <b>extract</b> the vertex with the smallest key, add its edge, then <b>update</b> the keys of its neighbours.</p>
            <p>Same skeleton as Dijkstra, only the key is $c(u, v)$ instead of $d[u] + c(u, v)$.</p>
            <p>Legend: <b class="c-green">green</b> = tree $T$, <b class="c-yel">yellow dashed</b> = current best connection $p[v]$, <b class="c-blue">blue</b> = edge being examined, orange = vertex just extracted. Right: the heap array and the finished set $S$.</p>`,
        st: { f: 0 }, sim: { n: PM.length, ms: 1100 },
        v: s => { const F = PM[s.f]; return primGraph(F).concat(heapList(F), [T('m2', 4, 56, 92, 5.4, F.msg, F.end ? 'okS' : 'panel', 2.5)]); },
        lad: s => ({ title: 'Prim(G, s)', lines: ['d[v] ← ∞, p[v] ← nil for all v;  d[s] ← 0', 'H ← min-heap of V by key d;  S, T ← ∅', 'while H ≠ ∅:', '    u ← extractMin(H);  S ← S ∪ {u}', '    if u ≠ s: T ← T ∪ {{p[u], u}}', '    for each neighbour v ∉ S of u:', '        if c(u, v) < d[v]:', '            d[v] ← c(u, v);  p[v] ← u', '            decreaseKey(H, v, d[v])', 'return T'], hl: { init: [0, 1], ext: [2, 3, 4], cmp: [5, 6], dec: [6, 7, 8], end: [9] }[PM[s.f].phase] }),
        tok: s => { const F = PM[s.f]; return { title: 'Tree T', badge: 'weight ' + wsum(F.T), toks: F.T.length ? F.T.map(e => [e[0] + e[1] + ' ' + e[2], 'green']) : [['∅', '']] }; },
        check: { type: 'mc', q: 'In Prim, what does the key $d[v]$ of a vertex $v$ outside the tree mean?', o: ['Weight of the cheapest edge from $v$ to a tree vertex', 'Length of a shortest path from $s$ to $v$', 'Number of edges between $s$ and $v$', 'Weight of the heaviest edge at $v$'], a: 0, hint: 'Compare the update rule with Dijkstra\'s.', why: 'Prim updates $d[v] ← c(u, v)$, not $d[u] + c(u, v)$.' },
      },
      {
        t: 'Prim\'s data structure: min-heap with decreaseKey', mile: 'Heap',
        b: `<p>The same run, now every <b>heap operation</b> in detail. The heap is an array $H[1..n]$ with $key(H[⌊i/2⌋]) ≤ key(H[i])$; the minimum sits at $H[1]$.</p>
            <ul><li><b>insert</b>: new last leaf, sift up. $O(log n)$</li><li><b>extractMin</b>: take the root, move the last leaf to the root, <b>sift down</b> (swap with the smaller child). $O(log n)$</li><li><b>decreaseKey(v, k)</b>: lower the key, <b>sift up</b>. $O(log n)$</li></ul>
            <div class="box warn"><span class="bt">pos[v]</span>A heap cannot search. decreaseKey must find $v$ in $O(1)$, so we keep a <b>position array</b> $pos[v]$ and update it on every swap.</div>`,
        st: { f: 0 }, sim: { n: PF.length, ms: 900 },
        v: s => heapView(PF[s.f]).concat([T('m3', 4, 56, 92, 5.4, PF[s.f].msg, PF[s.f].end ? 'okS' : 'panel', 2.5)]),
        lad: s => { const F = PF[s.f]; return { title: 'Heap operations', lines: ['insert(v):  H[n+1] ← v;  siftUp(n+1)', 'extractMin():  x ← H[1];  H[1] ← H[n]', '    n ← n − 1;  siftDown(1);  return x', 'decreaseKey(v, k):  key[v] ← k', '    siftUp(pos[v])     ▷ O(1) lookup', 'siftUp(i): while i > 1 and H[⌊i/2⌋] > H[i]:', '    swap H[i] ↔ H[⌊i/2⌋];  i ← ⌊i/2⌋', 'siftDown(i): while a child of i is smaller:', '    swap with the smaller child', '▷ every swap also updates pos[·]'], hl: F.sub ? { ext: [1], down: [2, 7, 8, 9], dec: [3], up: [4, 5, 6, 9] }[F.op] : { init: [0], ext: [2], dec: [4], cmp: [], end: [] }[F.phase] }; },
        tok: s => { const o = PF[s.f].ops; return { title: 'Operations so far', toks: [['insert × ' + o.ins, 'blue'], ['extractMin × ' + o.ext, 'green'], ['decreaseKey × ' + o.dec, 'yel']] }; },
        check: { type: 'mc', q: 'Why does Prim\'s heap need the extra array $pos[v]$?', o: ['decreaseKey must locate $v$ inside the heap in $O(1)$ before sifting up', 'To sort the vertices alphabetically', 'extractMin needs it to find the minimum', 'To detect cycles'], a: 0, why: 'Searching a heap for $v$ would cost $O(n)$, which ruins the $O(log n)$ bound.' },
      },
      {
        t: 'Runtime of Prim: count the operations', mile: 'Prim time',
        b: `<p>Every vertex is inserted and extracted once; every edge causes at most one decreaseKey (from the endpoint extracted first). Above: $6$ inserts, $6$ extractMins, $9 = m$ decreaseKeys.</p>
            <p>Binary heap: <b>$O((n + m) log n)$</b>, $= O(m log n)$ for connected graphs. With a plain array of keys (extractMin scans all $n$): $O(n^2)$, better when the graph is dense ($m ≈ n^2$).</p>`,
        st: { impl: 'heap' }, ctl: [{ k: 'impl', l: 'priority queue', o: [['heap', 'binary heap'], ['array', 'plain array']] }],
        v: s => {
          const H = s.impl === 'heap', row = (k, y, l, c) => [T(k, 4, y, 40, 8.4, l, 'tx r', 2.9), T(k + 'v', 46, y, 48, 8.4, c, c.includes('n)') && !H ? 'warnS' : 'okS', 2.9)];
          return [...row('pi', 4, 'insert × n', H ? 'O(log n) each' : 'O(1) each'), ...row('pe', 15, 'extractMin × n', H ? 'O(log n) each' : 'O(n) each'), ...row('pd', 26, 'decreaseKey × ≤ m', H ? 'O(log n) each' : 'O(1) each'),
            T('pt', 14, 42, 72, 9, H ? 'O((n + m) log n)' : 'O(n² + m) = O(n²)', 'solid big', 3.5)];
        },
        tok: () => ({ title: 'Prim vs. Dijkstra: only the key differs', toks: [['Dijkstra', ''], ['d[u] + c(u, v)', 'yel'], ['Prim', ''], ['c(u, v)', 'green']] }),
        check: { type: 'mc', q: 'At most how many decreaseKey calls does Prim make on a graph with $n$ vertices and $m$ edges?', o: ['$m$', '$n$', '$n − 1$', '$n · m$'], a: 0, why: 'Each edge is looked at once from the endpoint extracted first, and causes at most one decreaseKey.' },
      },
      {
        t: 'Kruskal: cheapest edges first, skip cycles', mile: 'Kruskal',
        b: `<p>Sort all edges by weight. Go through them in this order; take an edge if its endpoints lie in <b>different components</b> of the forest built so far, otherwise it would close a cycle.</p>
            <p>Each vertex shows its representative $rep[v]$ (colour = component). Right: the sorted edge list. You may stop once $n − 1$ edges are taken.</p>`,
        st: { f: 0 }, sim: { n: KF.length, ms: 1000 },
        v: s => { const F = KF[s.f]; return kruskalGraph(F).concat(sortedList(F), [T('m2', 4, 56, 92, 5.4, F.msg, F.end ? 'okS' : F.phase === 'skip' ? 'bad' : 'panel', 2.5)]); },
        lad: s => ({ title: 'Kruskal(G)', lines: ['make(V)          ▷ singletons', 'sort E by weight: e₁, …, eₘ;   T ← ∅', 'for i ← 1 … m:   {u, v} ← eᵢ', '    if not same(u, v):', '        T ← T ∪ {{u, v}}', '        union(u, v)', 'return T'], hl: { init: [0, 1], check: [2, 3], take: [4, 5], skip: [3], end: [6] }[KF[s.f].phase] }),
        tok: s => ({ title: 'Union-find sets', badge: 'T weight ' + wsum(KF[s.f].T), toks: sets(KF[s.f]) }),
        check: { type: 'mc', q: 'Kruskal looks at edge {u, v} with $rep[u] = rep[v]$. What happens?', o: ['Skip it: it would close a cycle', 'Take it', 'Restart', 'Merge the components'], a: 0, why: '$u$ and $v$ are already connected by tree edges.' },
      },
      {
        t: 'Kruskal\'s data structure: union-find', mile: 'Union-find',
        b: `<p>Union-find maintains a partition of $V$ into disjoint sets (= the components):</p>
            <ul><li>$rep[v]$: representative of the set of $v$,</li><li>$members[r]$: list of the vertices with representative $r$ (and its size).</li></ul>
            <p><b>make(V)</b> $O(n)$ · <b>same(u, v)</b>: compare $rep[u] = rep[v]$, $O(1)$ · <b>union(u, v)</b>: relabel every vertex of the <b>smaller</b> set and append its list, $O(min(|A|, |B|))$.</p>
            <p>Watch $F$: it is relabelled twice, first by union(E, F) ($F → E$), then by union(D, E), where the smaller set {E, F} moves to $B$.</p>`,
        st: { f: 0 }, sim: { n: KU.length, ms: 1300 },
        v: s => { const F = KU[s.f]; return ufView(F).concat([T('m4', 4, 56, 92, 5.4, F.msg, F.end ? 'okS' : F.phase === 'skip' ? 'bad' : 'panel', 2.5)]); },
        lad: s => ({ title: 'Union-find (relabel the smaller set)', lines: ['make(V):  rep[v] ← v, members[v] ← [v]', 'same(u, v):  return rep[u] = rep[v]   ▷ O(1)', 'union(u, v):  a ← rep[u];  b ← rep[v]', '  if |members[a]| < |members[b]|: swap a, b', '  for x ∈ members[b]: rep[x] ← a', '  members[a] ← members[a] ∘ members[b]', '  members[b] ← ∅      ▷ O(min(|A|, |B|))'], hl: { init: [0], skip: [1], take: [2, 3, 4, 5, 6], end: [] }[KU[s.f].phase] }),
        tok: s => {
          const F = KU[s.f], [u, v] = F.e || [];
          if (F.phase === 'take') return { title: 'This union', toks: [['union(' + u + ', ' + v + ')', 'hc'], 'sizes', [F.sizes[0] + ' vs ' + F.sizes[1], ''], '⇒ relabel', [F.moved.join(', '), 'yel'], '→', [F.a, TOKC[F.a]]] };
          if (F.phase === 'skip') return { title: 'This query', toks: [['same(' + u + ', ' + v + ')', 'hc'], '=', ['true', 'red'], '⇒ no union'] };
          return { title: 'Sets', toks: sets(F) };
        },
        check: { type: 'mc', q: 'union(A, C) where $A$ is alone and $C$ lies in the set ${B, C, D}$ with representative $B$. What changes?', o: ['Only $rep[A]$ becomes $B$', '$rep$ of B, C, D becomes $A$', 'All four vertices get a new representative', 'Nothing, same(A, C) is true'], a: 0, why: 'The smaller set ${A}$ is relabelled: one write instead of three.' },
      },
      {
        t: 'Why relabel the smaller set? O(n log n) for all unions', mile: 'Kruskal time',
        b: `<p>Whenever $x$ is relabelled, its set merges with one that is at least as large, so the size of $x$'s set at least <b>doubles</b>. Sizes never exceed $n$ ⇒ every vertex is relabelled at most $log_2 n$ times ⇒ all $n − 1$ unions together cost $O(n log n)$.</p>
            <p>Naive union (always relabel the second set) can cost $1 + 2 + … + (n − 1) = Θ(n^2)$. Bars: relabels per vertex for $n = 16$.</p>
            <p><b>Kruskal total</b>: sort $O(m log m)$ + $2m$ × same $O(m)$ + unions $O(n log n)$ = $O(m log m) = O(m log n)$, since $m ≤ n^2$.</p>`,
        st: { strat: 'size', seq: 'chain' }, ctl: [{ k: 'strat', l: 'union', o: [['size', 'relabel smaller'], ['naive', 'naive']] }, { k: 'seq', l: 'unions', o: [['chain', 'chain'], ['bal', 'balanced']] }],
        v: s => {
          const c = relabels(s.strat, s.seq), tot = c.reduce((a, b) => a + b, 0), mx = Math.max(...c);
          const o = { cx: 49, base: 42, maxH: 32, w: 4, gap: 1, maxV: 15, idx: true, fs: 2.5 }, x0 = K.barX(16, 0, o) - 2, x1 = K.barX(16, 15, o) + 2, y4 = 42 - 4 / 15 * 32;
          return [
            T('sq', 4, 1, 92, 5, s.seq === 'chain' ? 'chain: union(v, set of vertex 1) for v = 2 … 16' : 'balanced: merge pairs, then pairs of pairs, …', 'lb', 2.5),
            ...K.bars('rb', c.map((v, i) => ({ id: i, v })), Object.assign(o, { cls: (i, v) => v > 4 ? 'badS' : v === 4 ? 'warnS' : 'okS' })),
            Ln('lg', x0, y4, x1, y4, 'var(--hc)', .3, { dash: '1 .8' }), T('lgl', x1 + .5, y4 - 2, 10, 4, 'log₂ n', 'tx l', 2.3),
            T('tot', 14, 50, 72, 5.6, `total relabels ${tot} · max per vertex ${mx}`, tot > 60 ? 'badS' : 'okS', 2.8),
          ];
        },
        tok: s => ({ title: 'Kruskal runtime', toks: [['sort', ''], ['O(m log m)', 'blue'], '+', ['same × 2m', ''], ['O(m)', 'green'], '+', ['unions', ''], s.strat === 'size' ? ['O(n log n)', 'green'] : ['O(n²)', 'red'], '=', s.strat === 'size' ? ['O(m log n)', 'hc'] : ['O(m log m + n²)', 'red']] }),
        check: { type: 'mc', q: 'With "relabel the smaller set", how much do all $n − 1$ unions of Kruskal cost together?', o: ['$O(n log n)$', '$O(n)$', '$O(n^2)$', '$O(m log m)$'], a: 0, why: 'Each of the $n$ vertices is relabelled at most $log_2 n$ times.' },
      },
      {
        t: 'Prim vs. Kruskal', mile: 'Compare',
        b: `<p>Both build the same MST here (weight 13), in a different order. Edge labels show the order in which the edges are added.</p>
            <table><tr><th></th><th>Prim</th><th>Kruskal</th></tr><tr><td>idea</td><td>one growing tree</td><td>forest, merge components</td></tr><tr><td>data structure</td><td>min-heap + $pos[·]$</td><td>sorting + union-find</td></tr><tr><td>operations</td><td>$n$ insert, $n$ extractMin, ≤ $m$ decreaseKey</td><td>$2m$ same, $n − 1$ union</td></tr><tr><td>runtime</td><td>$O((n + m) log n)$; array: $O(n^2)$</td><td>$O(m log m + n log n)$</td></tr></table>`,
        st: { alg: 'prim' }, ctl: [{ k: 'alg', l: 'algorithm', o: [['prim', 'Prim (from A)'], ['kruskal', 'Kruskal']] }],
        v: s => {
          const ord = s.alg === 'prim' ? PM[PM.length - 1].T : MST;
          const k = e => ord.findIndex(f => same(e, f));
          return K.graph('m', G, { r: 3.8, node: id => ({ c: s.alg === 'prim' && id === 'A' ? 'solid' : 'okS' }), edge: e => k(e) >= 0 ? { c: 'var(--green)', w: 1.1, wc: 'solid', wt: (k(e) + 1) + '.' } : { op: .3 } })
            .concat([T('ord', 4, 56, 92, 5.4, ord.map(e => e[0] + e[1] + ' ' + e[2]).join('  →  '), 'pill', 2.6)]);
        },
        check: { type: 'mc', q: 'Very dense graph, $m ≈ n^2$. Which implementation is asymptotically best?', o: ['Prim with a plain array: $O(n^2)$', 'Prim with a binary heap: $O(n^2 log n)$', 'Kruskal: $O(n^2 log n)$', 'All are equally fast'], a: 0, why: 'Heap-Prim and Kruskal pay an extra $log n$ factor on $m ≈ n^2$ edges.' },
      },
    ],
    recap: [
      { type: 'num', q: 'A spanning tree of a connected graph with 12 vertices has how many edges?', a: 11, why: 'Trees have $n − 1$ edges.' },
      { type: 'mc', q: 'Which rule does Prim use?', o: ['Add the cheapest edge leaving the current tree', 'Add the globally cheapest edge that closes no cycle', 'Remove the most expensive edge on a cycle', 'BFS from the start'], a: 0, why: 'Option 2 is Kruskal.' },
      { type: 'text', q: 'Prim from A on the module graph: in which order are the vertices extracted? (e.g. <code>A B C D E F</code>)', a: ['A C B D E F', 'ACBDEF'], norm: s => s.replace(/[^A-Za-z]/g, '').toUpperCase(), hint: 'After A: keys B 4, C 3. After C: B drops to 1.', why: 'A (0), C (3), B (1), D (2), E (5), F (2).' },
      { type: 'text', q: 'Kruskal on the module graph: which edges are taken, in order? (e.g. <code>BC BD …</code>)', a: ['BC BD EF AC DE'], norm: s => s.replace(/[^A-Za-z]/g, '').toUpperCase(), hint: 'Sorted: BC 1, BD 2, EF 2, AC 3, AB 4, CD 4, DE 5, …', why: 'AB and CD close cycles and are skipped; DE connects {A,B,C,D} with {E,F}.' },
      { type: 'mc', q: 'Which heap operation does Prim call when a vertex gets a cheaper connection to the tree?', o: ['decreaseKey (sift up)', 'extractMin (sift down)', 'insert', 'increaseKey (sift down)'], a: 0, why: 'The key only gets smaller, so the element can only move up.' },
      { type: 'mc', q: 'Union-find in Kruskal (relabel the smaller set): costs of same and union?', o: ['same $O(1)$, union $O(min(|A|, |B|))$, all unions $O(n log n)$', 'same $O(log n)$, union $O(1)$', 'same $O(n)$, union $O(n)$', 'both $O(1)$'], a: 0, why: 'same compares two array entries; union rewrites the smaller set.' },
      { type: 'mc', q: 'Union-find in Kruskal (relabel the smaller set): how often can a single vertex be relabelled?', o: ['At most $log_2 n$ times', 'At most once', '$n$ times', '$m$ times'], a: 0, why: 'Each relabelling at least doubles the size of its set.' },
      { type: 'mc', q: 'Runtime of Kruskal with union-find?', o: ['$O(m log m + n log n) = O(m log n)$', '$O(n + m)$', '$O(n · m)$', '$O(n^2 log n)$ always'], a: 0, why: 'Sorting dominates; $log m ≤ 2 log n$.' },
    ],
  });
})();
