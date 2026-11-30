(function () {
  const { T, K } = AD;
  // getting dressed: classic dependency DAG
  const POS = { Socken: [10, 10], Unterhose: [30, 10], Hose: [30, 32], Schuhe: [12, 50], Hemd: [60, 10], Gürtel: [52, 34], Krawatte: [80, 22], Jacke: [76, 50] };
  const ED = [['Socken', 'Schuhe'], ['Unterhose', 'Hose'], ['Hose', 'Schuhe'], ['Hose', 'Gürtel'], ['Hemd', 'Gürtel'], ['Hemd', 'Krawatte'], ['Krawatte', 'Jacke'], ['Gürtel', 'Jacke']];
  const G = { directed: true, nodes: POS, edges: ED };
  const F = AD.GA.dfs(G);
  const fin = F[F.length - 1];
  const topo = Object.keys(POS).sort((a, b) => fin.post[b] - fin.post[a]);
  const short = v => v.slice(0, 5);

  AD.module('graph', {
    id: 'topo', title: 'Topological Sorting', sub: 'Dependencies as a DAG, why cycles forbid an order, and reverse post-order from DFS',
    glyph: '→→', shape: 'flower', tags: ['script 10.1–10.4'],
    steps: [
      {
        t: 'Order tasks so every arrow points forward', mile: 'Problem',
        b: `<p>A <b>topological sorting</b> of a directed graph is an order of all vertices such that for every edge $(u, v)$, $u$ comes before $v$. Example: getting dressed: socks before shoes, trousers before belt, …</p>
            <p>It exists <b>iff</b> the graph has no directed cycle (a DAG). A cycle $u_1 → … → u_k → u_1$ would need $u_1$ before itself.</p>`,
        st: { sorted: false }, ctl: [{ act: 'Line them up', fn: s => { s.sorted = !s.sorted; } }],
        v: s => {
          if (!s.sorted) return K.graph('t', G, { r: 5.4, fs: 2, node: id => ({ t: short(id) }) });
          const nodes = {}; topo.forEach((v, i) => nodes[v] = [7 + i * 12.2, 30]);
          return K.graph('t', { ...G, nodes }, { r: 5.4, fs: 2, node: id => ({ t: short(id), c: 'okS' }), edge: e => ({ bend: -(topo.indexOf(e[1]) - topo.indexOf(e[0])) * 2.6 }) }).concat([T('ok', 20, 52, 60, 6, 'all arrows point to the right ✓', 'ok pill', 2.8)]);
        },
      },
      {
        t: 'Reverse post-order is a topological order', mile: 'DFS',
        b: `<p>Run DFS (alphabetical). A vertex finishes only after everything reachable from it has finished. So for every edge $(u, v)$ in a DAG: $post[u] &gt; post[v]$ (it is a tree, forward or cross edge, never a back edge).</p>
            <p>⇒ sorting by <b>decreasing post</b> gives a topological order. $O(n + m)$. Watch the finished vertices pile up at the front of the order.</p>`,
        st: { f: 0 }, sim: { n: F.length, ms: 650 },
        v: s => {
          const Fr = F[s.f];
          const done = Object.keys(Fr.post).sort((a, b) => Fr.post[b] - Fr.post[a]);
          const out = K.graph('t', G, { r: 5.4, fs: 2, node: id => ({ t: short(id), c: Fr.cur === id ? 'warnS' : Fr.post[id] != null ? 'okS' : Fr.pre[id] != null ? 'solid' : 'hl', sub: Fr.pre[id] != null ? `${Fr.pre[id]}/${Fr.post[id] ?? '·'}` : null, sc: 'pill' }) });
          out.push(T('ord', 2, 57, 96, 4.6, 'reverse post-order: ' + (done.map(short).join(' → ') || '—'), 'pill', 2.3));
          return out;
        },
        tok: () => ({ title: 'Key fact', toks: [['(u, v) ∈ E', 'blue'], '⇒', ['post[u] > post[v]', 'green'], 'in a DAG'] }),
      },
      {
        t: 'Several orders can be valid', mile: 'Check',
        b: `<p>Topological orders are usually <b>not unique</b>; any order respecting all edges is correct. In the exam, check each edge of your answer, or derive it from the DFS timestamps you computed.</p>
            <p>The script's first algorithm repeatedly removes a <b>sink</b> (vertex without outgoing edges) and puts it at the end; DFS with timestamps is the efficient version of the same idea.</p>`,
        st: {},
        v: () => [T('a', 6, 10, 88, 8, topo.map(short).join(' → '), 'okS', 2.8), T('b', 6, 24, 88, 8, 'Unter → Hemd → Socke → Hose → Krawa → Gürte → Schuh → Jacke', 'ok', 2.8), T('c', 6, 38, 88, 8, 'Hose → Unter → … ✗ (edge Unterhose → Hose violated)', 'bad', 2.8)],
        check: { type: 'mc', q: 'DAG with edges $a→b$, $a→c$, $c→b$, $b→d$. Which is a topological order?', o: ['a, c, b, d', 'a, b, c, d', 'c, a, b, d', 'a, c, d, b'], a: 0, why: 'Needs $c$ before $b$ and $b$ before $d$.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'A topological order exists iff …', o: ['the graph has no directed cycle', 'the graph is connected', 'all in-degrees are ≤ 1', 'the graph is a tree'], a: 0, why: 'DAG.' },
      { type: 'mc', q: 'How do you get a topological order from DFS?', o: ['Sort vertices by decreasing post value', 'Sort by increasing pre value', 'Sort by increasing post value', 'Take the DFS tree level by level'], a: 0, why: 'For each edge $(u, v)$: $post[u] &gt; post[v]$.' },
      { type: 'text', q: 'DFS (alphabetical) on edges $A→B$, $A→C$, $B→D$, $C→D$. Give the reverse post-order.', a: ['A C B D', 'ACBD'], norm: s => s.replace(/[^A-Za-z]/g, '').toUpperCase(), hint: 'Timestamps: A 1/8, B 2/5, D 3/4, C 6/7.', why: 'Sort by post descending: A (8), C (7), B (5), D (4).' },
    ],
  });
})();
