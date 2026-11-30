(function () {
  const { T, K } = AD;
  const PARTS = ['Graph: vertices, edges, directed?, weights', 'Algorithm from the lecture + how it is used', 'Extract the answer from the output', 'Runtime: build + run + extract', 'Correctness: why the model fits'];
  const HW = { directed: true, nodes: { C1: [14, 16], C2: [44, 10], C3: [76, 18], C4: [60, 46], C5: [24, 46] }, edges: [['C1', 'C2'], ['C2', 'C3'], ['C3', 'C4'], ['C4', 'C5'], ['C5', 'C1'], ['C2', 'C4']] };

  AD.module('graph', {
    id: 'modeling', title: 'Modelling Problems as Graphs', sub: 'The exam answer template and three worked examples from the exercise sheets',
    glyph: '⇝', shape: 'gem', tags: ['exam part B', 'exercises 10.2 / 10.5'],
    steps: [
      {
        t: 'The five things every answer must contain', mile: 'Template',
        b: `<p>Exercise sheets and exams ask: "Model the problem as a graph problem and describe an algorithm…". Points are given for exactly these elements; write them as separate, labelled paragraphs.</p>
            <p>Use lecture algorithms as black boxes with their runtimes; never re-prove Dijkstra.</p>`,
        st: { f: 0 }, sim: { n: 5, ms: 900 },
        v: s => PARTS.map((t, i) => T('p' + i, 6 + i * 1.5, 5 + i * 10.6, 86, 8.6, (i + 1) + ' · ' + t, i < s.f ? 'ok' : i === s.f ? 'solid' : 'faint', 3, i * 50)),
      },
      {
        t: 'Example: one-way highways (exercise 10.2)', mile: 'Strong conn.',
        b: `<p>"Can every city reach every other city?"</p>
            <ol><li><b>Graph:</b> vertices = cities, directed edge $(C_i, C_j)$ per highway direction, unweighted.</li><li><b>Algorithm:</b> DFS (or BFS) from $C_1$ in $G$, and from $C_1$ in the reversed graph $G^{R}$ (all edges flipped).</li><li><b>Answer:</b> yes iff both searches mark all $n$ vertices.</li><li><b>Runtime:</b> build $G$ and $G^{R}$ $O(n + m)$, two searches $O(n + m)$.</li><li><b>Correct:</b> $C_1$ reaches all (search in $G$) and all reach $C_1$ (search in $G^{R}$) ⇒ any $u ⇝ C_1 ⇝ v$.</li></ol>`,
        st: { rev: false }, ctl: [{ k: 'rev', l: 'search in', o: [[false, 'G'], [true, 'reversed G']] }],
        v: s => { const G = s.rev ? { ...HW, edges: HW.edges.map(e => [e[1], e[0]]) } : HW; return K.graph('hw', G, { r: 4.4, fs: 2.4, node: id => ({ c: id === 'C1' ? 'solid' : 'okS' }) }).concat([T('c', 14, 56, 72, 5.4, s.rev ? 'everyone reaches C1 ✓' : 'C1 reaches everyone ✓', 'ok pill', 2.6)]); },
      },
      {
        t: 'Example: Zurich → Geneva with passengers (exercise 10.5)', mile: 'Bellman-Ford',
        b: `<ol><li><b>Graph:</b> vertices = cities; for every highway two directed edges; weight $c(u, v)$ = fuel cost $u→v$ minus the best passenger payment $u→v$ (0 if none). Weights may be negative.</li><li><b>Algorithm:</b> no profitable round trip ⇒ no negative cycle ⇒ <b>Bellman-Ford</b> from Zurich.</li><li><b>Answer:</b> $T[Geneva]$.</li><li><b>Runtime:</b> build $O(n + m)$, Bellman-Ford $O(n·m)$.</li><li><b>Correct:</b> walks in $G$ ↔ trips; cost of a walk = net cost of the trip.</li></ol>`,
        st: {},
        v: () => {
          const G = { directed: true, nodes: { ZH: [10, 30], BE: [42, 14], LU: [42, 48], LS: [72, 30], GE: [92, 30] }, edges: [['ZH', 'BE', 20], ['ZH', 'LU', 8], ['LU', 'BE', -5], ['BE', 'LS', 15], ['LU', 'LS', 25], ['LS', 'GE', 9]] };
          return K.graph('zh', G, { r: 4.4, fs: 2.3, node: id => ({ c: id === 'ZH' ? 'solid' : id === 'GE' ? 'okS' : 'hl' }), edge: e => ({ wc: e[2] < 0 ? 'badS' : '' }) }).concat([T('n', 10, 56, 80, 5.4, 'LU → BE: fuel 7, passenger pays 12 ⇒ weight −5', 'pill', 2.5)]);
        },
      },
      {
        t: 'Example: state graphs (edit distance as paths)', mile: 'States',
        b: `<p>Vertices need not be places. The script turns <b>edit distance</b> into a shortest-path problem: a vertex $(i, j)$ means "first $i$ letters of A turned into the first $j$ of B"; right = delete, down = insert, diagonal = replace (cost 1) or keep (cost 0).</p>
            <p>Grid graphs like this are DAGs, so a DP in topological order (= the ED table) solves them in $O(nm)$; with 0/1 weights BFS-like methods also work.</p>`,
        st: {},
        v: () => {
          const out = [];
          for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
            const x = 14 + j * 18, y = 6 + i * 15;
            out.push(T('v' + i + j, x - 3, y - 3, 6, 6, '', 'round ' + (i === 0 && j === 0 ? 'solid' : i === 3 && j === 4 ? 'okS' : 'hl'), 2));
            if (j < 4) out.push(AD.Arr('r' + i + j, x, y, x + 18, y, 'var(--mut)', .3, { r1: 3.2, r2: 3.2 }));
            if (i < 3) out.push(AD.Arr('d' + i + j, x, y, x, y + 15, 'var(--mut)', .3, { r1: 3.2, r2: 3.2 }));
            if (i < 3 && j < 4) out.push(AD.Arr('g' + i + j, x, y, x + 18, y + 15, 'var(--pur)', .3, { r1: 3.2, r2: 3.2 }));
          }
          return out;
        },
      },
      {
        t: 'Pick the algorithm', mile: 'Quiz',
        b: `<p>Decision chart for shortest paths and friends:</p>
            <ul><li>reachability / components / cycles / topological order → DFS</li><li>fewest edges → BFS</li><li>weights ≥ 0 → Dijkstra</li><li>negative weights, no negative cycles → Bellman-Ford (DAG: topological DP)</li><li>cheapest network connecting everything → MST (Prim / Kruskal)</li></ul>`,
        st: {},
        v: () => ['DFS', 'BFS', 'Dijkstra', 'Bellman-Ford', 'MST'].map((t, i) => T('a' + i, 6 + (i % 3) * 30, 12 + Math.floor(i / 3) * 18, 28, 12, t, ['purS', 'blueS', 'okS', 'warnS', 'badS'][i] + ' big', 3.6, i * 80)),
        check: { type: 'mc', q: 'A metro network: stations and lines; every ride between neighbouring stations takes 2 minutes. Fastest route?', o: ['BFS (all edge weights equal)', 'Dijkstra is required', 'Bellman-Ford', 'DFS'], a: 0, why: 'Equal weights: fewest edges = fastest; BFS in $O(n + m)$.' },
      },
    ],
    recap: [
      { type: 'multi', q: 'Which elements belong to a complete modelling answer?', o: ['vertices and edges (directed? weighted?)', 'the algorithm and how it is applied', 'how to extract the answer', 'runtime of all steps', 'source code in Java'], a: [0, 1, 2, 3], why: 'Pseudocode-level descriptions are enough.' },
      { type: 'mc', q: 'Strong connectivity check in $O(n + m)$?', o: ['Search from one vertex in G and in the reversed graph', 'Run DFS from every vertex', 'Run Dijkstra from every vertex', 'Count edges'], a: 0, why: 'Exercise 10.2.' },
      { type: 'mc', q: 'Edges have costs 1 or 2 only, non-negative. Which algorithm is correct?', o: ['Dijkstra', 'BFS without modification', 'DFS', 'Topological sort'], a: 0, why: 'BFS ignores weights (unless you subdivide edges of cost 2).' },
    ],
  });
})();
