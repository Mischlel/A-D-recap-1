(function () {
  const { T, K } = AD;
  const G = { directed: true, nodes: { 1: [12, 14], 2: [36, 8], 3: [36, 40], 4: [12, 46], 5: [26, 27] }, edges: [['1', '2'], ['1', '5'], ['2', '3'], ['5', '3'], ['3', '4'], ['4', '1'], ['5', '4']] };
  const V = ['1', '2', '3', '4', '5'];
  const has = (u, v) => G.edges.some(e => e[0] === u && e[1] === v);

  AD.module('graph', {
    id: 'repr', title: 'Storing Graphs', sub: 'Adjacency matrix vs. adjacency lists, and what each operation costs',
    glyph: 'A[ ]', shape: 'square', tags: ['script 9.5'],
    steps: [
      {
        t: 'Adjacency matrix: an n × n table of 0/1', mile: 'Matrix',
        b: `<p>$A[u][v] = 1$ iff $(u, v) ∈ E$. Checking a single edge is $O(1)$, but the matrix always needs $Θ(n^2)$ memory, and listing the neighbours of $u$ scans a whole row: $Θ(n)$.</p>
            <p>Undirected graphs give a symmetric matrix. Tap a vertex to highlight its row.</p>`,
        st: { u: '1' },
        v: (s, api) => [
          ...K.graph('g', G, { r: 3.6, node: id => ({ c: id === s.u ? 'solid' : 'hl', on: () => api.set('u', id) }), edge: e => e[0] === s.u ? { c: 'var(--hc)', w: .8 } : { op: .5 } }),
          ...K.table('m', { rows: 5, cols: 5, x: 52, y: 6, cw: 6.6, ch: 6.6, gap: .6, rowLab: i => V[i], colLab: j => V[j], lw: 5, hfs: 2.8, fs: 3, cell: (i, j) => ({ t: has(V[i], V[j]) ? '1' : '0', c: V[i] === s.u ? (has(V[i], V[j]) ? 'solid' : 'hl') : has(V[i], V[j]) ? 'ok' : '' }) }),
        ],
        tok: () => ({ title: 'Matrix', toks: [['memory Θ(n²)', 'red'], ['edge test O(1)', 'green'], ['neighbours Θ(n)', 'yel']] }),
      },
      {
        t: 'Adjacency lists: only what exists', mile: 'Lists',
        b: `<p>For every vertex a list of its (out-)neighbours. Memory $Θ(n + m)$, ideal for <b>sparse</b> graphs ($m ≪ n^2$, e.g. road networks). Listing the neighbours of $u$: $Θ(deg(u))$; iterating over all edges: $Θ(n + m)$, which is why DFS and BFS run in $O(n + m)$.</p>
            <p>Testing a specific edge $(u, v)$ costs $O(deg(u))$.</p>`,
        st: { u: '5' },
        v: (s, api) => {
          const out = K.graph('g', G, { r: 3.6, node: id => ({ c: id === s.u ? 'solid' : 'hl', on: () => api.set('u', id) }), edge: e => e[0] === s.u ? { c: 'var(--hc)', w: .8 } : { op: .5 } });
          V.forEach((v, i) => {
            out.push(T('lv' + v, 52, 6 + i * 10, 7, 7, v, v === s.u ? 'solid' : 'hl', 3));
            G.edges.filter(e => e[0] === v).forEach((e, k) => { out.push(T('le' + v + e[1], 62 + k * 10, 6 + i * 10, 7, 7, e[1], v === s.u ? 'warnS' : '', 3)); out.push(AD.Arr('la' + v + k, 59 + k * 10 + (k ? 0 : 0), 9.5 + i * 10, 62 + k * 10, 9.5 + i * 10, 'var(--mut)', .3)); });
          });
          return out;
        },
        tok: () => ({ title: 'Lists', toks: [['memory Θ(n + m)', 'green'], ['edge test O(deg u)', 'yel'], ['neighbours Θ(deg u)', 'green']] }),
      },
      {
        t: 'Which one when?', mile: 'Compare',
        b: `<p>Most graph algorithms of the lecture (DFS, BFS, Dijkstra, Bellman-Ford, Prim, Kruskal) iterate over neighbourhoods, so we assume <b>adjacency lists</b> unless stated otherwise. A matrix is good for dense graphs and constant-time edge queries; Floyd-Warshall-style table algorithms like it too.</p>`,
        st: { m: 'sparse' }, ctl: [{ k: 'm', l: 'graph with n = 1000 and', o: [['sparse', 'm = 3000'], ['dense', 'm = 400 000']] }],
        v: s => {
          const n = 1000, m = s.m === 'sparse' ? 3000 : 400000, a = n * n, l = n + m, mx = a;
          return [T('l1', 4, 10, 26, 9, 'matrix n²', 'tx r', 3), T('b1', 32, 10, 60, 9, a.toLocaleString('en'), 'pur', 3),
            T('l2', 4, 24, 26, 9, 'lists n + m', 'tx r', 3), T('b2', 32, 24, Math.max(3, 60 * l / mx), 9, l.toLocaleString('en'), 'okS', 3),
            T('v', 10, 42, 80, 8, s.m === 'sparse' ? 'lists use ~250× less memory' : 'dense: both are Θ(n²), matrix gives O(1) edge tests', 'hl pill', 2.9)];
        },
        check: { type: 'mc', q: 'Runtime to list all neighbours of $u$ with an adjacency matrix?', o: ['$Θ(n)$', '$Θ(deg(u))$', '$O(1)$', '$Θ(m)$'], a: 0, why: 'You must scan the whole row of $u$.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Memory of adjacency lists?', o: ['$Θ(n + m)$', '$Θ(n^2)$', '$Θ(m^2)$', '$Θ(n·m)$'], a: 0, why: 'One entry per vertex and per edge (two for undirected).' },
      { type: 'mc', q: 'Why do DFS and BFS run in $O(n + m)$?', o: ['With adjacency lists each vertex and each edge is looked at a constant number of times', 'Because they use a queue', 'Because the graph is a tree', 'Because $m ≤ n$'], a: 0, why: 'With a matrix it would be $Θ(n^2)$.' },
      { type: 'mc', q: 'In an undirected graph the adjacency matrix is …', o: ['symmetric', 'upper triangular', 'the identity', 'always full'], a: 0, why: '$A[u][v] = A[v][u]$.' },
    ],
  });
})();
