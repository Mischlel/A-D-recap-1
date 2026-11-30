(function () {
  const { T, K } = AD;
  const KB = { nodes: { C: [50, 8], A: [50, 31], B: [50, 54], D: [84, 31] }, edges: [['A', 'C', null, -5], ['A', 'C', null, 5], ['A', 'B', null, -5], ['A', 'B', null, 5], ['A', 'D'], ['C', 'D'], ['B', 'D']] };
  const EU = { nodes: { A: [12, 12], B: [32, 31], C: [12, 50], D: [50, 10], E: [66, 31], F: [50, 52], G: [88, 12], H: [88, 50] }, edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'B'], ['E', 'G'], ['G', 'H'], ['H', 'E']] };
  const deg = (G, v) => G.edges.filter(e => e[0] === v || e[1] === v).length;
  const EF = AD.GA.euler(EU, 'A');
  const CYC = ['var(--green)', 'var(--blue)', 'var(--pur)'];
  const inCycle = (cy, u, v) => { for (let i = 0; i + 1 < cy.length; i++) if ((cy[i] === u && cy[i + 1] === v) || (cy[i] === v && cy[i + 1] === u)) return true; return false; };

  AD.module('graph', {
    id: 'basics', title: 'Graphs, Degrees & Euler Tours', sub: 'Königsberg, definitions, the handshake lemma, Euler\'s theorem and Hierholzer\'s algorithm',
    glyph: 'deg', shape: 'burst', tags: ['script ch. 9'],
    steps: [
      {
        t: 'Seven bridges of Königsberg', mile: 'Königsberg',
        b: `<p>Is there a walk through the city that crosses every bridge <b>exactly once</b> and returns to the start? Euler (1736) abstracted the map: districts become <b>vertices</b>, bridges become <b>edges</b>. Shapes and lengths are irrelevant.</p>
            <p>Each time the walk passes through a vertex it uses one edge in and one out. So every vertex needs an <b>even</b> degree. Here all four degrees are odd: impossible.</p>`,
        st: { show: true }, ctl: [{ k: 'show', l: 'degrees', o: [[true, 'show'], [false, 'hide']] }],
        v: s => K.graph('kb', KB, { multi: true, r: 4, node: id => ({ c: s.show ? 'badS' : 'hl', sub: s.show ? 'deg ' + deg(KB, id) : null, sc: 'bad' }) }),
        tok: () => ({ title: 'Degrees', toks: [['A: 5', 'red'], ['B: 3', 'red'], ['C: 3', 'red'], ['D: 3', 'red']] }),
      },
      {
        t: 'Vocabulary and the handshake lemma', mile: 'Definitions',
        b: `<p>$G = (V, E)$ with $n = |V|$ vertices and $m = |E|$ edges. $u, v$ are <b>adjacent</b> if the edge {u, v} is in $E$; it is <b>incident</b> to both. $deg(v)$ = number of incident edges.</p>
            <p><b>Handshake lemma:</b> $Σ_{v} deg(v) = 2m$ (each edge has two ends). Consequence: the number of odd-degree vertices is even. Tap vertices to see their degrees add up.</p>`,
        st: { sel: [] },
        v: (s, api) => K.graph('eu', EU, { r: 3.6, node: id => ({ c: s.sel.includes(id) ? 'solid' : 'hl', sub: 'deg ' + deg(EU, id), sc: s.sel.includes(id) ? 'hl' : 'lb', on: () => { const i = s.sel.indexOf(id); i < 0 ? s.sel.push(id) : s.sel.splice(i, 1); api.draw(); } }) }),
        tok: s => ({ title: 'Selected degrees', toks: [['Σ = ' + s.sel.reduce((a, v) => a + deg(EU, v), 0), 'pur'], 'of', ['2m = ' + 2 * EU.edges.length, 'green']] }),
      },
      {
        t: 'Walks, paths, cycles', mile: 'Walks',
        b: `<ul><li><b>Walk</b> (Weg): sequence of adjacent vertices; vertices and edges may repeat.</li><li><b>Path</b> (Pfad): a walk without repeated vertices.</li><li><b>Closed walk / cycle</b> (Zyklus): start = end, no repeated edge.</li><li><b>Kreis</b>: cycle that repeats no vertex (except start = end).</li></ul>
            <p>$G$ is <b>connected</b> if every vertex reaches every other. Every walk contains a path between its ends (cut out the detours).</p>`,
        st: { k: 'walk' }, ctl: [{ k: 'k', l: 'show a', o: [['walk', 'walk'], ['path', 'path'], ['cycle', 'Kreis']] }],
        v: s => {
          const W = { walk: ['A', 'B', 'D', 'E', 'F', 'B', 'C'], path: ['A', 'B', 'D', 'E', 'G'], cycle: ['B', 'D', 'E', 'F', 'B'] }[s.k];
          return K.graph('eu', EU, { r: 3.6, edge: e => inCycle(W, e[0], e[1]) ? { c: 'var(--hc)', w: .9 } : { op: .35 }, node: id => ({ c: W.includes(id) ? 'solid' : 'hl' }) }).concat([T('w', 4, 56, 92, 5, '(' + W.join(', ') + ')', 'pill', 2.6)]);
        },
      },
      {
        t: 'Euler\'s theorem', mile: 'Theorem',
        b: `<div class="box thm"><span class="bt">Theorem 9.12</span>A connected graph (or multigraph) has an Euler tour <b>iff</b> all its degrees are even.</div>
            <p>"⇒": every visit uses an in- and an out-edge. "⇐": constructive, Hierholzer's algorithm (next step), runs in $O(n + m)$.</p>
            <p>Contrast: a <b>Hamilton cycle</b> visits every <i>vertex</i> once. No simple criterion is known; the problem is NP-complete.</p>`,
        st: {},
        v: () => K.graph('eu', EU, { r: 3.6, node: id => ({ c: 'okS', sub: 'deg ' + deg(EU, id), sc: 'ok' }) }),
        check: { type: 'mc', q: 'A connected graph has exactly two vertices of odd degree. What exists?', o: ['An Euler walk (not closed) between the two odd vertices', 'An Euler tour', 'A Hamilton cycle', 'Nothing'], a: 0, hint: 'Add an imaginary edge between the two odd vertices.', why: 'With the extra edge all degrees are even ⇒ Euler tour; removing that edge leaves an open walk.' },
      },
      {
        t: 'Hierholzer: walk until stuck, then splice', mile: 'Hierholzer',
        b: `<p><b>FindeZyklus(v):</b> walk along unused edges, deleting each used edge, until you are stuck. With all degrees even you can only get stuck at the start: a cycle.</p>
            <p>The remaining graph still has even degrees. Repeat from a vertex on a found cycle with unused edges, then <b>splice</b> the cycles at common vertices into one Euler tour. Each edge is handled once: $O(n + m)$.</p>`,
        st: { f: 0 }, sim: { n: EF.length, ms: 800 },
        v: s => {
          const F = EF[s.f];
          return K.graph('eu', EU, {
            r: 3.6, edge: e => {
              const ci = F.cycles.findIndex(c => inCycle(c, e[0], e[1]));
              if (ci >= 0) return { c: CYC[ci % 3], w: 1 };
              if (F.W && inCycle(F.W, e[0], e[1])) return { c: 'var(--yel)', w: 1, flow: true, dash: '1.4 .8' };
              return { op: .4 };
            }, node: id => ({ c: F.W && F.W[F.W.length - 1] === id ? 'warnS' : 'hl' }),
          }).concat([T('msg', 4, 56, 92, 5.6, F.msg, F.end ? 'okS' : 'panel', 2.6)]);
        },
      },
    ],
    recap: [
      { type: 'num', q: 'A graph has degrees 3, 3, 2, 2, 4. How many edges?', a: 7, why: '$Σ deg = 14 = 2m$.' },
      { type: 'mc', q: 'Why can the number of odd-degree vertices never be 3?', o: ['$Σ deg = 2m$ is even', 'Because of Euler\'s theorem', 'Graphs are always bipartite', 'It can be 3'], a: 0, why: 'A sum with an odd number of odd terms is odd.' },
      { type: 'mc', q: 'Connected graph, all degrees even. Then …', o: ['it has an Euler tour', 'it has a Hamilton cycle', 'it is a tree', 'it is bipartite'], a: 0, why: 'Euler\'s theorem.' },
      { type: 'mc', q: 'Difference between "Pfad" and "Weg"?', o: ['A path (Pfad) repeats no vertex; a walk (Weg) may', 'They are the same', 'A walk repeats no edge', 'A path must be closed'], a: 0, why: 'Script definitions.' },
      { type: 'mc', q: 'Runtime of Hierholzer\'s algorithm?', o: ['$O(n + m)$', '$O(n!)$', '$O(n·m)$', '$O(m^2)$'], a: 0, why: 'Every edge is used and deleted once.' },
    ],
  });
})();
