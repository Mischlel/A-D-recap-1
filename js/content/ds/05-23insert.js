(function () {
  const { T, K } = AD;
  const X = AD.T23;
  const S0 = X.make([[3, 5], [12, 15, 17], [20, 24, 31]]);
  const I7 = X.insert(S0, 7);
  const I16 = X.insert(I7.root, 16);
  const SEQ = [...I7.frames, ...I16.frames];
  // search path frames for a given x
  function searchFrames(root, x) {
    const F = []; let n = root; const vis = [];
    while (!n.leaf) {
      vis.push(n.id); const s = X.seps(n), i = X.childIndex(n, x);
      F.push({ hl: Object.fromEntries(vis.map(v => [v, 'solid'])), msg: `separators ${s.join(', ')}: ${x} goes to child ${i + 1}` });
      n = n.ch[i];
    }
    const hit = n.k === x;
    F.push({ hl: { ...Object.fromEntries(vis.map(v => [v, 'solid'])), [n.id]: hit ? 'okS' : 'badS' }, msg: hit ? `leaf ${n.k}: found` : `leaf ${n.k} ≠ ${x}: not in the tree` });
    return F;
  }

  AD.module('ds', {
    id: 'tree23', title: '2-3 Trees: Structure & Insert', sub: 'Keys in the leaves, separators inside, all leaves on one level; insert with splitting',
    glyph: '2·3', shape: 'flower', tags: ['script 5.3', 'balanced O(log n)'],
    steps: [
      {
        t: 'Flexible nodes, perfect balance', mile: 'Rules',
        b: `<p>A 2-3 tree (external search tree) satisfies:</p>
            <ul><li>every inner node has <b>2 or 3 children</b>,</li><li>all leaves are on the <b>same level</b>,</li><li>keys live <b>only in the leaves</b> (one per leaf),</li><li>inner nodes hold <b>separators</b>: with 2 children $s_1$: left $≤ s_1 &lt;$ right; with 3 children $s_1 &lt; s_2$: left $≤ s_1 &lt;$ middle $≤ s_2 &lt;$ right.</li></ul>
            <p>Here every separator is the largest key of the subtree to its left (one valid choice).</p>`,
        st: {},
        v: () => [...X.render(S0), T('r1', 3, 40, 30, 6, '≤ 5', 'lb', 2.8), T('r2', 35, 40, 30, 6, '> 5 and ≤ 17', 'lb', 2.8), T('r3', 67, 40, 30, 6, '> 17', 'lb', 2.8),
          T('cap', 8, 52, 84, 6, 'root separators 5 · 17 route every search', 'panel', 2.8)],
      },
      {
        t: 'Height is logarithmic', mile: 'Height',
        b: `<p>All leaves share one level and every inner node has ≥ 2 children, so a tree of height $h$ has at least $2^{h}$ (and at most $3^{h}$) leaves:</p>
            <div class="box thm"><span class="bt">Bound</span>$2^{h} ≤ n ≤ 3^{h}$ ⇒ $log_3 n ≤ h ≤ log_2 n$ ⇒ $h = Θ(log n)$.</div>
            <p>That is the whole point: search, insert and delete walk one root-leaf path.</p>`,
        st: { h: 3 }, ctl: [{ k: 'h', l: 'height h =', o: [1, 2, 3, 4, 5, 10] }],
        v: s => {
          const a = Math.pow(2, s.h), b = Math.pow(3, s.h), mx = b;
          return [T('l1', 4, 12, 26, 9, 'fewest leaves 2^{h}', 'tx r', 3), T('b1', 32, 12, Math.max(6, 60 * a / mx), 9, a.toLocaleString('en'), 'blueS', 3.2),
            T('l2', 4, 26, 26, 9, 'most leaves 3^{h}', 'tx r', 3), T('b2', 32, 26, 60, 9, b.toLocaleString('en'), 'solid', 3.2),
            T('m', 10, 44, 80, 8, `height ${s.h} stores between ${a.toLocaleString('en')} and ${b.toLocaleString('en')} keys`, 'hl pill', 3)];
        },
      },
      {
        t: 'Search: follow the separators', mile: 'Search',
        b: `<p>At every inner node compare $x$ with the separators and descend into the matching child; at the leaf check whether it holds $x$. One node per level ⇒ $O(log n)$.</p>`,
        st: { x: 15, f: 0 }, ctl: [{ k: 'x', l: 'search', o: [15, 22, 31], fn: s => { s.f = 0; } }], sim: { n: 3, ms: 1000 },
        v: s => { const F = searchFrames(S0, s.x)[Math.min(s.f, 2)]; return [...X.render(S0, F.hl), T('msg', 4, 52, 92, 7, F.msg, 'panel', 2.8)]; },
      },
      {
        t: 'Insert: add a leaf, split overfull nodes', mile: 'Insert',
        b: `<p><b>insert(x):</b> search, then hang a new leaf next to where the search ended. The parent may now have <b>4 children</b>: split it into two nodes with 2 children each; the <b>middle separator moves up</b> into the grandparent. That may overflow too: the problem wanders up. A root split creates a new root, the only way a 2-3 tree grows taller.</p>
            <p>Play: first insert 7 (no split), then 16 (split cascade up to the root).</p>`,
        st: { f: 0 }, sim: { n: SEQ.length, ms: 1500 },
        v: s => { const F = SEQ[s.f]; return [...X.render(F.root, F.hl, { dy: 13 }), T('msg', 4, 53, 92, 7, F.msg, F.kind === 'done' ? 'okS' : F.kind === 'split' ? 'warn' : 'panel', 2.8)]; },
        lad: s => ({ title: 'insert(x)', lines: ['search for x; stop at the parent p of the leaves', 'add a leaf x to p (keep leaves sorted)', 'while a node v has 4 children:', '    split v into 2 + 2, push the middle separator up', '    if v was the root: new root (height + 1)'], hl: { search: [0], leaf: [1], split: [2, 3], done: [] }[SEQ[s.f].kind] }),
        tok: s => ({ title: 'Tree height', toks: [['h = ' + X.height(SEQ[s.f].root), 'hc'], ['n = ' + X.leaves(SEQ[s.f].root), 'blue']] }),
        check: { type: 'mc', q: 'An inner node has 4 children after an insert. What happens?', o: ['Split into two nodes with 2 children each; one separator moves up to the parent', 'One child is deleted', 'The tree is rebuilt from scratch', 'The node keeps 4 children until the next delete'], a: 0, why: 'This keeps all leaves on one level and only touches one node per level: $O(log n)$.' },
      },
    ],
    recap: [
      { type: 'multi', q: 'Which properties does every 2-3 tree (with $n ≥ 2$) have?', o: ['Inner nodes have 2 or 3 children', 'All leaves are on the same level', 'Keys are stored only in the leaves', 'Every inner node has exactly 2 separators'], a: [0, 1, 2], why: 'Nodes with 2 children have one separator.' },
      { type: 'mc', q: 'Height of a 2-3 tree with $n$ keys?', o: ['$Θ(log n)$, between $log_3 n$ and $log_2 n$', '$Θ(n)$ in the worst case', '$Θ(√n)$', 'always exactly $log_2 n$'], a: 0, why: '$2^{h} ≤ n ≤ 3^{h}$.' },
      { type: 'mc', q: 'When does the height of a 2-3 tree increase?', o: ['Only when the root splits', 'After every insert', 'When a leaf has 3 children', 'Never'], a: 0, why: 'Splitting the root creates a new root above it.' },
      { type: 'mc', q: 'Root with separators 10 · 20. In which child do we search for 20?', o: ['middle (keys > 10 and ≤ 20)', 'right (keys > 20)', 'left', 'any of them'], a: 0, why: 'Middle subtree holds keys in (10, 20].' },
    ],
  });
})();
