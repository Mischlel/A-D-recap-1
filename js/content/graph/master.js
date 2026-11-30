(function () {
  const { K } = AD;
  const GA = AD.GA;
  // answers are computed by the same algorithms that drive the animations
  const DG = { directed: true, nodes: { A: [10, 26], B: [32, 8], C: [32, 44], D: [56, 26], E: [78, 8], F: [80, 44] }, edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'B'], ['D', 'E'], ['D', 'F'], ['C', 'F'], ['E', 'F']] };
  const dF = GA.dfs(DG), dfin = dF[dF.length - 1], V = Object.keys(DG.nodes);
  const TG = { directed: true, nodes: DG.nodes, edges: DG.edges.filter(e => !(e[0] === 'D' && e[1] === 'B')) };
  const BG = { directed: false, nodes: { S: [10, 26], A: [30, 8], B: [30, 44], C: [52, 8], D: [52, 44], E: [74, 26], F: [92, 26] }, edges: [['S', 'A'], ['S', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'E'], ['E', 'F']] };
  const bF = GA.bfs(BG, 'S'), bfin = bF[bF.length - 1];
  const WG = { directed: true, nodes: { s: [8, 26], a: [32, 8], b: [32, 44], c: [58, 8], d: [62, 44], t: [90, 26] }, edges: [['s', 'a', 7], ['s', 'b', 2], ['b', 'a', 3], ['a', 'c', 4], ['b', 'd', 8], ['c', 'd', 1], ['c', 't', 6], ['d', 't', 2]] };
  const jF = GA.dijkstra(WG, 's'), jfin = jF[jF.length - 1], jorder = jF.filter(f => f.cur && !f.e).map(f => f.cur);
  const NG = { directed: true, nodes: { s: [10, 26], a: [36, 8], b: [36, 44], c: [64, 26], d: [90, 26] }, edges: [['s', 'a', 5], ['s', 'b', 2], ['b', 'a', -2], ['a', 'c', 1], ['b', 'c', 4], ['c', 'd', -1]] };
  const nF = GA.bellmanFord(NG, 's'), nfin = nF[nF.length - 1];
  const MG = { nodes: { A: [10, 26], B: [34, 8], C: [34, 44], D: [62, 8], E: [62, 44], F: [90, 26] }, edges: [['A', 'B', 3], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 5], ['C', 'E', 4], ['D', 'E', 2], ['D', 'F', 3], ['E', 'F', 6]] };
  const kF = GA.kruskal(MG), mstW = kF[kF.length - 1].T.reduce((a, e) => a + e[2], 0);
  const fig = (G, o) => () => K.graph('mx', G, { r: 3.8, ...o });
  const topo = V.slice().sort((a, b) => GA.dfs(TG).slice(-1)[0].post[b] - GA.dfs(TG).slice(-1)[0].post[a]);

  AD.master('graph', {
    intro: 'Eight exam-style graph exercises: traces of DFS, BFS, Dijkstra and Bellman-Ford, Euler, topological sorting, a modelling task and an MST.',
    exercises: [
      {
        title: 'DFS with timestamps', intro: 'Start at A, process successors alphabetically (as on exercise sheet 9).', fig: fig(DG),
        parts: [
          { type: 'cells', pts: 3, q: 'Fill in pre and post for every vertex.', cells: { heads: V, rows: [{ l: 'pre', a: V.map(v => String(dfin.pre[v])) }, { l: 'post', a: V.map(v => String(dfin.post[v])) }] }, why: 'Order of calls: ' + V.slice().sort((a, b) => dfin.pre[a] - dfin.pre[b]).join(', ') + '.' },
          { type: 'mc', pts: 1, q: 'Class of the edge $(D, B)$?', o: ['back edge', 'cross edge', 'forward edge', 'tree edge'], a: ['back', 'cross', 'forward', 'tree'].indexOf(dfin.cls['D>B']), fixed: true, why: 'When D is visited, B is still active.' },
          { type: 'mc', pts: 1, q: 'Class of the edge $(C, F)$?', o: ['back edge', 'cross edge', 'forward edge', 'tree edge'], a: ['back', 'cross', 'forward', 'tree'].indexOf(dfin.cls['C>F']), fixed: true, why: 'F finished before C was visited ($post[F] &lt; pre[C]$).' },
        ],
        sol: '<p>Simulate the recursion with a stack and a running counter $T$; classify each edge when it is examined.</p>',
      },
      {
        title: 'Topological sorting', intro: 'Same graph without the edge $(D, B)$.', fig: fig(TG),
        parts: [
          { type: 'mc', pts: 1, q: 'Why does a topological order exist now?', o: ['The graph is acyclic (the only cycle B→D→B is gone)', 'All in-degrees are ≤ 2', 'It is connected', 'It always exists'], a: 0, why: 'DAG ⇔ topological order exists.' },
          { type: 'order', pts: 2, q: 'Give a topological order.', items: V, valid: seq => TG.edges.every(([u, v]) => seq.indexOf(u) < seq.indexOf(v)) ? true : 'Some edge points backwards in your order.', a: topo, why: 'One valid answer (reverse post-order): ' + topo.join(', ') + '.' },
        ],
        sol: '<p>Reverse post-order of DFS, or repeatedly remove a vertex without incoming edges.</p>',
      },
      {
        title: 'BFS', intro: 'Undirected graph, start S, neighbours alphabetically.', fig: fig(BG),
        parts: [
          { type: 'cells', pts: 2, q: 'Distances $d(S, v)$.', cells: { heads: Object.keys(BG.nodes), rows: [{ l: 'd', a: Object.keys(BG.nodes).map(v => String(bfin.d[v])) }] }, why: 'Layers: S | A B | C D | E | F.' },
          { type: 'text', pts: 1, q: 'Order in which vertices are dequeued?', a: [bfin.done.join(' ')], norm: s => s.replace(/[^A-Za-z]/g, '').toUpperCase(), why: bfin.done.join(', ') },
        ],
        sol: '<p>Queue simulation: dequeue, discover unmarked neighbours in alphabetical order, enqueue them with $d + 1$.</p>',
      },
      {
        title: 'Dijkstra', intro: 'Start $s$.', fig: fig(WG),
        parts: [
          { type: 'cells', pts: 3, q: 'Final distances.', cells: { heads: Object.keys(WG.nodes), rows: [{ l: 'd', a: Object.keys(WG.nodes).map(v => String(jfin.d[v])) }] }, why: 'e.g. $d(a) = 2 + 3 = 5$ via b.' },
          { type: 'text', pts: 1, q: 'Order in which the vertices become final?', a: [jorder.join(' ')], norm: s => s.replace(/[^A-Za-z]/g, '').toLowerCase(), why: jorder.join(', ') },
        ],
        sol: '<p>Repeatedly extract the vertex with the smallest tentative distance, relax its edges.</p>',
      },
      {
        title: 'Bellman-Ford', intro: 'Start $s$; note the negative weights.', fig: fig(NG, { edge: e => ({ wc: e[2] < 0 ? 'badS' : '' }) }),
        parts: [
          { type: 'cells', pts: 2, q: 'Final distances.', cells: { heads: Object.keys(NG.nodes), rows: [{ l: 'd', a: Object.keys(NG.nodes).map(v => String(nfin.d[v])) }] }, why: '$d(a) = 2 − 2 = 0$, $d(c) = 1$, $d(d) = 0$.' },
          { type: 'mc', pts: 1, q: 'Is Dijkstra <b>guaranteed</b> to be correct on this graph?', o: ['No, the guarantee needs non-negative weights', 'Yes, because there is no negative cycle', 'Yes, because the graph is a DAG', 'Yes, always'], a: 0, why: 'On this instance it happens to work (b is extracted before a), but the correctness proof needs $c(e) ≥ 0$.' },
          { type: 'mc', pts: 1, q: 'How many rounds does Bellman-Ford need at most here?', o: ['n − 1 = 4', '5', '6', '2'], a: 0, why: 'Plus one extra round to test for negative cycles.' },
        ],
        sol: '<p>Relax all edges in rounds until nothing changes (at most $n − 1$ rounds).</p>',
      },
      {
        title: 'Euler and degrees', intro: 'Undirected graph with degrees 2, 4, 4, 2, 3, 3.',
        parts: [
          { type: 'num', pts: 1, q: 'Number of edges?', a: 9, why: '$Σ deg = 18 = 2m$.' },
          { type: 'mc', pts: 1, q: 'Assuming it is connected: Euler tour?', o: ['No, two vertices have odd degree (but an Euler walk exists)', 'Yes', 'Only if it is a tree', 'Cannot be decided'], a: 0, why: 'Euler tour ⇔ all degrees even.' },
        ],
        sol: '<p>Handshake lemma and Euler\'s theorem.</p>',
      },
      {
        title: 'Modelling', intro: 'A robot moves on an $n × n$ grid with blocked cells, one step (up/down/left/right) per second. Find the fastest route from S to T.',
        parts: [
          { type: 'self', pts: 4, q: 'Model the problem and give algorithm, extraction and runtime.', sol: 'Graph: one vertex per free cell; undirected edge between horizontally/vertically adjacent free cells; unweighted. $N = n^2$ vertices, $≤ 2n^2$ edges. Algorithm: BFS from S. Answer: $d(S, T)$ (∞ if unreachable); the route is obtained by following parent pointers from T. Runtime: building $O(n^2)$, BFS $O(N + M) = O(n^2)$, extraction $O(n^2)$. Correct: grid paths ↔ robot routes, every step costs 1 second, BFS computes fewest-edge paths.', rubric: ['vertices = free cells, edges = adjacent free cells, unweighted', 'BFS from S (not Dijkstra needed)', 'answer d(S, T) + route via parents', 'runtime O(n²) with justification', 'correctness argument'] },
        ],
        sol: '<p>See the model answer.</p>',
      },
      {
        title: 'MST (bonus)', intro: 'Undirected weighted graph.', fig: fig(MG),
        parts: [
          { type: 'num', pts: 2, q: 'Weight of a minimum spanning tree?', a: mstW, hint: 'Kruskal: take edges by increasing weight unless they close a cycle.', why: 'Edges ' + kF[kF.length - 1].T.map(e => e[0] + e[1] + '(' + e[2] + ')').join(', ') + '.' },
        ],
        sol: '<p>Kruskal or Prim; both give the same weight.</p>',
      },
    ],
  });
})();
