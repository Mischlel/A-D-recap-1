(function () {
  const { T, K } = AD;
  const G = { nodes: { A: [10, 30], B: [34, 10], C: [34, 50], D: [60, 30], E: [84, 10], F: [88, 48] }, edges: [['A', 'B', 4], ['A', 'C', 3], ['B', 'C', 1], ['B', 'D', 2], ['C', 'D', 4], ['C', 'F', 7], ['D', 'E', 5], ['D', 'F', 6], ['E', 'F', 2]] };
  const KF = AD.GA.kruskal(G), PF = AD.GA.prim(G, 'A');
  const same = (e, f) => f && ((e[0] === f[0] && e[1] === f[1]) || (e[0] === f[1] && e[1] === f[0]));
  const inT = (T_, e) => T_.some(f => same(e, f));
  const COMP = { A: 'blueS', B: 'purS', C: 'warnS', D: 'okS', E: 'badS', F: 'solid' };

  AD.module('graph', {
    id: 'mst', title: 'Minimum Spanning Trees', sub: 'Cut property, Prim, Kruskal with union-find (newest lectures)',
    glyph: 'MST', shape: 'clover', tags: ['bonus · newest', 'script ch. 12'],
    steps: [
      {
        t: 'Connect everything as cheaply as possible', mile: 'Problem',
        b: `<p>Undirected, connected graph with edge weights. A <b>spanning tree</b> connects all $n$ vertices with $n − 1$ edges and no cycle. Wanted: one of minimum total weight (MST), e.g. the cheapest cable network.</p>
            <p><b>Cut property:</b> for any split of the vertices into two sides, the cheapest edge crossing the split belongs to some MST. Both algorithms below repeatedly use it.</p>`,
        st: {},
        v: () => { const Tf = KF[KF.length - 1].T; return K.graph('m', G, { r: 3.8, node: () => ({ c: 'hl' }), edge: e => inT(Tf, e) ? { c: 'var(--green)', w: 1.1, wc: 'okS' } : { op: .35 } }).concat([T('w', 30, 56, 40, 5.4, 'MST weight 13', 'okS pill', 2.8)]); },
      },
      {
        t: 'Prim: grow one tree', mile: 'Prim',
        b: `<p>Start at any vertex. Repeatedly add the <b>cheapest edge leaving the current tree</b> (cut property with the cut "tree vs. rest").</p>
            <p>With a min-heap on the distance of each outside vertex to the tree (like Dijkstra, with $c(u,v)$ instead of $d[u] + c(u,v)$): $O((n + m) log n)$.</p>`,
        st: { f: 0 }, sim: { n: PF.length, ms: 1000 },
        v: s => { const F = PF[s.f]; return K.graph('m', G, { r: 3.8, node: id => ({ c: F.inT.includes(id) ? 'okS' : 'hl' }), edge: e => same(e, F.e) ? { c: 'var(--hc)', w: 1.2, wc: 'solid' } : inT(F.T, e) ? { c: 'var(--green)', w: 1.1, wc: 'okS' } : (F.inT.includes(e[0]) !== F.inT.includes(e[1])) ? { c: 'var(--yel)', w: .6, dash: '1 .7' } : { op: .3 } }).concat([T('m2', 4, 56, 92, 5.4, F.msg, F.end ? 'okS' : 'panel', 2.6)]); },
      },
      {
        t: 'Kruskal: cheapest edges first, skip cycles', mile: 'Kruskal',
        b: `<p>Sort all edges by weight. Go through them; take an edge if it connects two <b>different components</b> (otherwise it would close a cycle).</p>
            <p>Components are tracked with <b>union-find</b>: $rep[v]$ names the component of $v$; union relabels the <b>smaller</b> component. Each vertex is relabelled ≤ $log_2 n$ times ⇒ total $O(m log m + n log n)$.</p>`,
        st: { f: 0 }, sim: { n: KF.length, ms: 1100 },
        v: s => { const F = KF[s.f]; return K.graph('m', G, { r: 3.8, node: id => ({ c: COMP[F.rep[id]], sub: 'rep ' + F.rep[id], sc: 'pill' }), edge: e => same(e, F.e) ? { c: F.skip ? 'var(--red)' : 'var(--hc)', w: 1.2, wc: F.skip ? 'badS' : 'solid' } : inT(F.T, e) ? { c: 'var(--green)', w: 1.1, wc: 'okS' } : { op: .35 } }).concat([T('m2', 4, 56, 92, 5.4, F.msg, F.end ? 'okS' : 'panel', 2.6)]); },
        lad: () => ({ title: 'Kruskal(G)', lines: ['sort edges by weight; T ← ∅', 'for each edge {u, v} in this order:', '    if find(u) ≠ find(v):', '        T ← T ∪ {{u, v}};  union(u, v)', 'return T'] }),
        check: { type: 'mc', q: 'Kruskal looks at edge {u, v} with $rep[u] = rep[v]$. What happens?', o: ['Skip it: it would close a cycle', 'Take it', 'Restart', 'Merge the components'], a: 0, why: '$u$ and $v$ are already connected by tree edges.' },
      },
    ],
    recap: [
      { type: 'num', q: 'A spanning tree of a connected graph with 12 vertices has how many edges?', a: 11, why: 'Trees have $n − 1$ edges.' },
      { type: 'mc', q: 'Which rule does Prim use?', o: ['Add the cheapest edge leaving the current tree', 'Add the globally cheapest edge that closes no cycle', 'Remove the most expensive edge on a cycle', 'BFS from the start'], a: 0, why: 'Option 2 is Kruskal.' },
      { type: 'mc', q: 'Union-find in Kruskal (relabel the smaller set): how often can a single vertex be relabelled?', o: ['At most $log_2 n$ times', 'At most once', '$n$ times', '$m$ times'], a: 0, why: 'Each relabelling at least doubles the size of its set.' },
    ],
  });
})();
