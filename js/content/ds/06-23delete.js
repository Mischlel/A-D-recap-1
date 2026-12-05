(function () {
  const { T, K } = AD;
  const X = AD.T23;
  const D0 = X.make([[3, 5], [12, 15, 17], [20, 24]]);
  const ADOPT = X.remove(D0, 24);
  const MERGE = X.remove(X.make([[3, 5], [12, 15], [20, 24]]), 3);
  const SHRINK = X.remove(X.make([[[3, 5], [8, 10]], [[12, 15], [20, 24]]]), 3);
  const SIMPLE = X.remove(X.make([[3, 5], [12, 15, 17], [20, 24, 31]]), 31);
  const show = (R, s) => { const F = R.frames[Math.min(s.f, R.frames.length - 1)]; return [...X.render(F.root, F.hl, { dy: 13 }), T('msg', 4, 53, 92, 7, F.msg, F.kind === 'done' ? 'okS' : /adopt|merge|shrink/.test(F.kind) ? 'warn' : 'panel', 2.8)]; };
  // get(i) with subtree counts
  const G = X.make([[3, 5], [12, 15, 17], [20, 24, 31]]);

  AD.module('ds', {
    id: 'tree23del', title: '2-3 Trees: Delete & Extensions', sub: 'Remove a leaf, then adopt or merge; the root can disappear; get(i) via subtree counts',
    glyph: '−', shape: 'cookie', tags: ['script 5.3', 'exercise 6.2'],
    steps: [
      {
        t: 'Easy case: the parent keeps ≥ 2 children', mile: 'Simple',
        b: `<p><b>delete(x):</b> search the leaf, remove it and one separator of its parent. If the parent still has 2 or 3 children, nothing else happens.</p>`,
        st: { f: 0 }, sim: { n: SIMPLE.frames.length, ms: 1300 },
        v: s => show(SIMPLE, s),
      },
      {
        t: 'Underflow, case 1: adopt from a rich neighbour', mile: 'Adopt',
        b: `<p>If the parent $v$ is left with <b>one</b> child, look at a direct neighbour $u$. If $u$ has <b>3</b> children, $v$ <b>adopts</b> the closest one. The separators in the common parent are updated; the tree is balanced again. Delete 24:</p>`,
        st: { f: 0 }, sim: { n: ADOPT.frames.length, ms: 1400 },
        v: s => show(ADOPT, s),
      },
      {
        t: 'Underflow, case 2: merge with a poor neighbour', mile: 'Merge',
        b: `<p>If the neighbour $u$ has only <b>2</b> children, <b>merge</b> $v$ into $u$ ($u$ now has 3). The parent loses a child, which may cause an underflow one level up: repeat there.</p>
            <p>Delete 3:</p>`,
        st: { f: 0 }, sim: { n: MERGE.frames.length, ms: 1400 },
        v: s => show(MERGE, s),
        check: { type: 'mc', q: 'After deleting a leaf, its parent $v$ has 1 child and the neighbour $u$ has 3 children. What do you do?', o: ['$v$ adopts one child of $u$', 'merge $v$ and $u$', 'delete $u$', 'split $u$'], a: 0, why: 'Adoption fixes the underflow locally; merging would create a node with 4 children.' },
      },
      {
        t: 'Merges can reach the root: the tree shrinks', mile: 'Root',
        b: `<p>If merging propagates up to the root and the root is left with a single child, delete the root: the height drops by 1. (Exception $n = 1$: a root with one leaf is tolerated.)</p>
            <p>All of insert, delete and search do $O(1)$ work per level ⇒ <b>$O(log n)$</b>.</p>`,
        st: { f: 0 }, sim: { n: SHRINK.frames.length, ms: 1400 },
        v: s => show(SHRINK, s),
        tok: s => ({ title: 'Height', toks: [['h = ' + X.height(SHRINK.frames[Math.min(s.f, SHRINK.frames.length - 1)].root), 'hc']] }),
      },
      {
        t: 'Extensions: min, max and get(i)', mile: 'get(i)',
        b: `<p>Minimum: always go left; maximum: always go right: $O(log n)$ each (a heap only does one of them).</p>
            <p>Exercise 6.2: store in every node the leaf counts $s_l, s_m, s_r$ of its subtrees. To find the $i$-th smallest key, skip whole subtrees: if $i ≤ s_l$ go left, else if $i ≤ s_l + s_m$ go middle with $i − s_l$, else right with $i − s_l − s_m$. Update the counts on the search path during insert/delete.</p>`,
        st: { i: 6 }, ctl: [{ k: 'i', l: 'get(i), i =', range: [1, 8, 1] }],
        v: s => {
          // annotate counts and the path
          const hl = {}; let n = G, i = s.i; const steps = [];
          while (!n.leaf) { hl[n.id] = 'solid'; const c = n.ch.map(X.leaves); let j = 0; while (j < c.length - 1 && i > c[j]) { i -= c[j]; j++; } steps.push(`counts (${c.join(', ')}) → child ${j + 1}, i = ${i}`); n = n.ch[j]; }
          hl[n.id] = 'okS';
          const out = X.render(G, hl, { y0: 6, dy: 13 });
          out.push(T('cnt', 3, 3.5, 34, 5, 'root counts: 2 · 3 · 3', 'lb l', 2.5));
          steps.forEach((t, k) => out.push(T('st' + k, 6, 38 + k * 7, 88, 6, t, 'panel', 2.7)));
          out.push(T('res', 30, 53.5, 40, 6.5, `${s.i}-th smallest = ${n.k}`, 'okS pill', 2.9));
          return out;
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'After a delete, node $v$ has one child and its neighbour has 2 children. Next step?', o: ['Merge $v$ into the neighbour; the parent loses a child (maybe repeat upward)', 'Adopt a child', 'Split the neighbour', 'Nothing'], a: 0, why: 'The merged node has 3 children; the underflow may move up.' },
      { type: 'mc', q: 'When does a 2-3 tree become shorter?', o: ['When the root is left with a single (inner) child and is deleted', 'After every delete', 'When a leaf is removed', 'Never'], a: 0, why: 'Root removal is the only way the height decreases.' },
      { type: 'mc', q: 'How can get(i) run in $O(log n)$ in a 2-3 tree?', o: ['Store the number of leaves of each child subtree and skip whole subtrees', 'Use binary search on the leaves', 'Walk the leaves from the left', 'Impossible, it is $Θ(n)$'], a: 0, why: 'Exercise 6.2c: counts guide the descent, one node per level.' },
      { type: 'multi', q: 'Which operations take $O(log n)$ in a 2-3 tree?', o: ['search', 'insert', 'delete', 'finding the minimum and the maximum'], a: [0, 1, 2, 3], why: 'All walk a single root-leaf path.' },
    ],
  });
})();
