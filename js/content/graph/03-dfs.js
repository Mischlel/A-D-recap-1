(function () {
  const { T, K } = AD;
  const POS = { A: [9, 30], B: [29, 13], C: [29, 47], D: [50, 47], E: [50, 13], F: [71, 7], H: [71, 30], G: [91, 18] };
  const BASE = [['A', 'B'], ['A', 'C'], ['B', 'E'], ['C', 'D'], ['E', 'F'], ['E', 'H'], ['F', 'G'], ['H', 'G']];
  const EXTRA = [['F', 'B', null, 5], ['D', 'A', null, -4], ['A', 'E', null, 3], ['D', 'H']];
  const G0 = { directed: true, nodes: POS, edges: BASE };
  const G1 = { directed: true, nodes: POS, edges: BASE.concat(EXTRA) };
  const F0 = AD.GA.dfs(G0), F1 = AD.GA.dfs(G1);
  const ECOL = { tree: 'var(--ink)', back: 'var(--red)', forward: 'var(--blue)', cross: 'var(--yel)' };
  function view(G, F, o = {}) {
    const out = K.graph('d', G, {
      r: 3.5,
      node: id => ({ c: F.cur === id ? 'warnS' : F.post[id] != null ? 'okS' : F.pre[id] != null ? 'solid' : 'hl', sub: F.pre[id] != null ? `${F.pre[id]}/${F.post[id] ?? '·'}` : null, sc: 'pill' }),
      edge: e => { const c = F.cls[e[0] + '>' + e[1]]; const act = F.e && F.e[0] === e[0] && F.e[1] === e[1]; return c ? { c: ECOL[c], w: c === 'tree' ? .9 : .6, dash: c === 'tree' ? null : '1.2 .7' } : act ? { c: 'var(--hc)', w: .8 } : { op: .45 }; },
    });
    if (o.stack !== false) out.push(T('stk', 2, 56, 50, 5.4, 'call stack: ' + (F.stack.join(' → ') || '—'), 'pill', 2.4));
    if (o.msg !== false) out.push(T('msg', 54, 56, 44, 5.4, F.msg, 'panel', 2.4));
    return out;
  }

  AD.module('graph', {
    id: 'dfs', title: 'Depth-First Search', sub: 'Timestamps pre/post, the parenthesis property, tree/back/forward/cross edges, cycle detection',
    glyph: 'DFS', shape: 'clover', tags: ['script 10.4', 'exercise 9.1'],
    steps: [
      {
        t: 'Go deep first, stamp the times', mile: 'Timestamps',
        b: `<p><b>Visit(u):</b> $pre[u] ← T$, $T ← T + 1$; mark $u$; recursively visit every unmarked successor; $post[u] ← T$, $T ← T + 1$. The frame program calls Visit on every still-unmarked vertex.</p>
            <p>Convention for exercises: start at A, process successors in <b>alphabetical order</b>. Labels show $pre/post$. Runtime $O(n + m)$ with adjacency lists.</p>`,
        st: { f: 0 }, sim: { n: F0.length, ms: 750 },
        v: s => view(G0, F0[s.f]),
        lad: () => ({ title: 'Visit(u)', lines: ['pre[u] ← T;  T ← T + 1', 'mark u', 'while u has an unmarked successor v: Visit(v)', 'post[u] ← T;  T ← T + 1'] }),
      },
      {
        t: 'Intervals nest like parentheses', mile: 'Intervals',
        b: `<p>$I_u = [pre[u], post[u]]$ is the time Visit(u) is active. Calls are nested, so any two intervals are either <b>nested</b> or <b>disjoint</b>, never overlapping.</p>
            <p>$I_v ⊂ I_u$ ⇔ $v$ is a descendant of $u$ in the DFS tree. (Script Abb. 10.11.)</p>`,
        st: {},
        v: () => {
          const F = F0[F0.length - 1], ids = Object.keys(POS).sort((a, b) => F.pre[a] - F.pre[b]), out = [];
          const depth = {}; ids.forEach(v => { depth[v] = ids.filter(u => F.pre[u] < F.pre[v] && F.post[u] > F.post[v]).length; });
          ids.forEach(v => { const x = 4 + (F.pre[v] - 1) * 5.8, w = (F.post[v] - F.pre[v]) * 5.8 + 4.6; out.push(T('iv' + v, x, 6 + depth[v] * 9, w, 7, `${v}  [${F.pre[v]}, ${F.post[v]}]`, depth[v] % 2 ? 'blue' : 'hl', 2.6, depth[v] * 120)); });
          for (let t = 1; t <= 16; t++) out.push(T('tk' + t, 4 + (t - 1) * 5.8, 54, 4.6, 4, String(t), 'lb', 2.2));
          return out;
        },
      },
      {
        t: 'Classifying the non-tree edges', mile: 'Edge classes',
        b: `<p>Add four extra edges and rerun. When Visit(u) looks at edge $(u, v)$:</p>
            <ul><li>$v$ unmarked ⇒ <b>tree edge</b> (solid),</li><li>$v$ active (on the stack, no post yet) ⇒ <b class="c-red">back edge</b>: $I_u ⊂ I_v$,</li><li>$v$ finished and $pre[u] &lt; pre[v]$ ⇒ <b class="c-blue">forward edge</b>: $I_v ⊂ I_u$,</li><li>$v$ finished and $pre[v] &lt; pre[u]$ ⇒ <b class="c-yel">cross edge</b>: $post[v] &lt; pre[u]$.</li></ul>`,
        st: { f: 0 }, sim: { n: F1.length, ms: 700 },
        v: s => view(G1, F1[s.f]),
        tok: () => ({ title: 'Legend', toks: [['tree', ''], ['back', 'red'], ['forward', 'blue'], ['cross', 'yel']] }),
        check: { type: 'mc', q: 'During DFS, edge $(u, v)$ is examined and $v$ has a $pre$ but no $post$ value yet. Which class?', o: ['back edge', 'tree edge', 'forward edge', 'cross edge'], a: 0, why: '$v$ is still on the call stack, so it is an ancestor of $u$.' },
      },
      {
        t: 'Directed cycle ⇔ back edge', mile: 'Cycles',
        b: `<p><b>Theorem:</b> a directed graph has a directed cycle iff DFS finds a back edge.</p>
            <p>"⇐" a back edge $(u, v)$ plus the tree path $v ⇝ u$ is a cycle. "⇒" let $v$ be the first vertex of the cycle that DFS visits; all others are reached while Visit(v) is active, in particular the cycle's predecessor $u$ of $v$, and the edge $(u, v)$ then points to an active vertex: back edge.</p>
            <p>Here: $F → B$ closes $B → E → F → B$; $D → A$ closes $A → C → D → A$.</p>`,
        st: {},
        v: () => { const F = F1[F1.length - 1]; return K.graph('d', G1, { r: 3.5, node: id => ({ c: ['B', 'E', 'F'].includes(id) ? 'badS' : ['A', 'C', 'D'].includes(id) ? 'warnS' : 'hl', sub: `${F.pre[id]}/${F.post[id]}`, sc: 'pill' }), edge: e => { const c = F.cls[e[0] + '>' + e[1]]; return c === 'back' ? { c: 'var(--red)', w: 1 } : c === 'tree' ? { w: .6 } : { op: .3 }; } }); },
      },
      {
        t: 'Undirected graphs: components in O(n + m)', mile: 'Undirected',
        b: `<p>DFS works the same on undirected graphs (visit unmarked <b>neighbours</b>). Back and forward edges coincide, cross edges cannot exist. Each call of the frame program marks exactly one <b>connected component</b>, so DFS computes all components in $O(n + m)$.</p>
            <div class="box warn"><span class="bt">Only undirected!</span>In directed graphs reachability is not symmetric, so "components" do not work like this (exercise 10.2 needs DFS on $G$ and on the reversed graph).</div>`,
        st: {},
        v: () => {
          const U = { nodes: { a: [12, 14], b: [30, 10], c: [22, 34], d: [55, 16], e: [72, 10], f: [66, 36], g: [86, 46], h: [40, 50] }, edges: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['d', 'e'], ['e', 'f'], ['d', 'f'], ['f', 'g']] };
          const comp = { a: 0, b: 0, c: 0, d: 1, e: 1, f: 1, g: 1, h: 2 }, col = ['okS', 'blueS', 'purS'];
          return K.graph('u', U, { r: 3.6, node: id => ({ c: col[comp[id]] }) }).concat([T('c', 20, 56, 60, 5.4, '3 calls of Visit from the frame program = 3 components', 'pill', 2.6)]);
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Can the DFS intervals $[1, 6]$ and $[4, 9]$ occur in the same run?', o: ['No, intervals are nested or disjoint', 'Yes', 'Only in undirected graphs', 'Only with cycles'], a: 0, why: 'Parenthesis property.' },
      { type: 'mc', q: 'Edge $(u, v)$ with $post[v] &lt; pre[u]$ is a …', o: ['cross edge', 'back edge', 'forward edge', 'tree edge'], a: 0, why: 'Disjoint intervals, $v$ earlier.' },
      { type: 'mc', q: 'A directed graph is acyclic iff DFS produces …', o: ['no back edge', 'no cross edge', 'no forward edge', 'only tree edges'], a: 0, why: 'Cross and forward edges are fine in DAGs.' },
      { type: 'num', q: 'DFS on a graph with $n = 7$ vertices. What is the largest timestamp?', a: 14, why: 'Every vertex gets two stamps: $1 … 2n$.' },
      { type: 'mc', q: 'Runtime of DFS with adjacency lists?', o: ['$O(n + m)$', '$O(n^2)$', '$O(m log n)$', '$O(n·m)$'], a: 0, why: 'Each vertex visited once, each edge examined once (twice if undirected).' },
    ],
  });
})();
