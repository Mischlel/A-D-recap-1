(function () {
  const { T, K } = AD;
  const G = { directed: true, nodes: { A: [8, 30], B: [28, 12], C: [28, 48], D: [48, 12], E: [48, 34], F: [68, 22], G: [68, 50], H: [90, 32] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'G'], ['D', 'F'], ['E', 'F'], ['G', 'H'], ['F', 'H']] };
  const F = AD.GA.bfs(G, 'A');
  const DF = AD.GA.dfs(G, ['A']);
  const LCOL = ['solid', 'blueS', 'purS', 'warnS', 'okS'];

  AD.module('graph', {
    id: 'bfs', title: 'Breadth-First Search', sub: 'A queue explores layer by layer: fewest-edge distances and a shortest-path tree in O(n + m)',
    glyph: 'BFS', shape: 'gem', tags: ['script 10.5', 'exercise 10.4'],
    steps: [
      {
        t: 'Layers of increasing distance', mile: 'Idea',
        b: `<p>In an <b>unweighted</b> graph the distance $d(s, v)$ is the minimum number of edges of an $s$-$v$ path. BFS discovers all vertices at distance 1, then 2, then 3, …: like ripples in water.</p>
            <p>The trick: a <b>queue</b> (FIFO) processes vertices in the order they were discovered, i.e. by distance.</p>`,
        st: { f: 0 }, sim: { n: F.length, ms: 850 },
        v: s => {
          const Fr = F[s.f];
          const out = K.graph('b', G, { r: 3.6, node: id => ({ c: Fr.d[id] == null ? 'hl' : Fr.done.includes(id) ? LCOL[Fr.d[id] % 5] : 'ring ' + LCOL[Fr.d[id] % 5], sub: Fr.d[id] != null ? 'd = ' + Fr.d[id] : null, sc: 'pill' }), edge: e => Fr.par[e[1]] === e[0] ? { c: 'var(--ink)', w: .9 } : Fr.e && Fr.e[0] === e[0] && Fr.e[1] === e[1] ? { c: 'var(--hc)', w: .9 } : { op: .35 } });
          out.push(T('q', 2, 56, 46, 5.4, 'queue: [' + Fr.Q.join(', ') + ']', 'pill', 2.5), T('m', 50, 56, 48, 5.4, Fr.msg, Fr.end ? 'okS' : 'panel', 2.4));
          return out;
        },
        lad: () => ({ title: 'BFS(s)', lines: ['d[s] ← 0;  Q ← [s];  mark s', 'while Q not empty:', '    u ← dequeue(Q)', '    for each unmarked successor v of u:', '        mark v; d[v] ← d[u] + 1; parent[v] ← u; enqueue v'] }),
      },
      {
        t: 'The BFS tree contains shortest paths', mile: 'Tree',
        b: `<p>The edges $(parent[v], v)$ form the <b>BFS tree</b> (shortest-path tree): following parents from $v$ back to $s$ gives a path with exactly $d(s, v)$ edges.</p>
            <p>Order of visit here (alphabetical neighbours): <b>A, B, C, D, E, G, F, H</b>. Each vertex enters the queue once, each edge is checked once: $O(n + m)$.</p>`,
        st: {},
        v: () => { const Fr = F[F.length - 1]; return K.graph('b', G, { r: 3.6, node: id => ({ c: LCOL[Fr.d[id] % 5], sub: 'd = ' + Fr.d[id], sc: 'pill' }), edge: e => Fr.par[e[1]] === e[0] ? { c: 'var(--ink)', w: 1 } : { op: .2, dash: '1 1' } }); },
        check: { type: 'text', q: 'In the graph shown, what is the BFS order of visit from A (alphabetical neighbours)?', a: ['A B C D E G F H', 'ABCDEGFH'], norm: s => s.replace(/[^A-Za-z]/g, '').toUpperCase(), hint: 'Dequeue A: B, C. Dequeue B: D, E. Dequeue C: G (E is known).', why: 'A | B C | D E G | F H.' },
      },
      {
        t: 'BFS vs DFS', mile: 'vs DFS',
        b: `<p>Same graph, same alphabetical order. DFS dives deep (stack/recursion), BFS spreads in layers (queue). Both $O(n + m)$.</p>
            <ul><li>DFS: timestamps, cycles, topological sort, components.</li><li>BFS: <b>shortest paths in unweighted graphs</b>.</li></ul>
            <div class="box warn"><span class="bt">Weighted graphs</span>BFS ignores weights. With weights use Dijkstra (≥ 0) or Bellman-Ford.</div>`,
        st: { a: 'bfs' }, ctl: [{ k: 'a', l: 'order', o: [['bfs', 'BFS'], ['dfs', 'DFS']] }],
        v: s => {
          const fin = DF[DF.length - 1];
          const order = s.a === 'bfs' ? ['A', 'B', 'C', 'D', 'E', 'G', 'F', 'H'] : Object.keys(G.nodes).sort((a, b) => fin.pre[a] - fin.pre[b]);
          return K.graph('b', G, { r: 3.6, node: id => ({ t: String(order.indexOf(id) + 1), c: s.a === 'bfs' ? 'blueS' : 'purS', sub: id, sc: 'lb' }) }).concat([T('o', 10, 56, 80, 5.4, order.join(' → '), 'pill', 2.6)]);
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Which data structure makes BFS visit vertices by distance?', o: ['Queue', 'Stack', 'Priority queue', 'Heap'], a: 0, why: 'FIFO: earlier discovered = closer.' },
      { type: 'mc', q: 'BFS computes shortest paths for …', o: ['unweighted graphs (fewest edges)', 'graphs with non-negative weights', 'arbitrary weights', 'DAGs only'], a: 0, why: 'For weights use Dijkstra / Bellman-Ford.' },
      { type: 'mc', q: 'Runtime of BFS with adjacency lists?', o: ['$O(n + m)$', '$O(n^2)$', '$O((n + m) log n)$', '$O(nm)$'], a: 0, why: 'Each vertex enqueued once, each edge checked once.' },
      { type: 'num', q: 'In a BFS tree, $d(s, v) = 3$. How many edges does the tree path from $s$ to $v$ have?', a: 3, why: 'Tree paths are shortest paths.' },
    ],
  });
})();
