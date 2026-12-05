(function () {
  const { T, K } = AD;
  // minimal BST
  function build(keys) { let root = null; keys.forEach(k => { root = ins(root, k); }); return root; }
  function ins(n, k) { if (!n) return { k, l: null, r: null }; if (k < n.k) n.l = ins(n.l, k); else if (k > n.k) n.r = ins(n.r, k); return n; }
  function path(n, k) { const p = []; while (n) { p.push(n.k); if (k === n.k) break; n = k < n.k ? n.l : n.r; } return p; }
  function height(n) { return n ? 1 + Math.max(height(n.l), height(n.r)) : -1; }
  function toTree(n, cls) { if (!n) return null; const kids = [toTree(n.l, cls), toTree(n.r, cls)]; return { id: n.k, t: n.k, c: cls ? cls(n.k) : '', ch: kids.some(Boolean) ? kids : [] }; }
  function del(n, k) {
    if (!n) return null;
    if (k < n.k) { n.l = del(n.l, k); return n; } if (k > n.k) { n.r = del(n.r, k); return n; }
    if (!n.l) return n.r; if (!n.r) return n.l;
    let s = n.r; while (s.l) s = s.l; const nn = { k: s.k, l: n.l, r: del(n.r, s.k) }; return nn;
  }
  const ORDER = [22, 7, 70, 3, 8, 27, 88, 12, 31, 89];
  const draw = (root, cls, o = {}) => K.tree('b', toTree(root, cls), { x0: o.x0 ?? 6, x1: o.x1 ?? 94, y0: 7, dy: o.dy ?? 11, nw: 6.6, nh: 6.6, fs: 3, nullSlots: true });

  AD.module('ds', {
    id: 'bst', title: 'Dictionaries & Binary Search Trees', sub: 'search / insert / delete, the search-tree condition, and why unbalanced trees are dangerous',
    glyph: '⋔', shape: 'clover', tags: ['script 5.1–5.2'],
    steps: [
      {
        t: 'The dictionary ADT', mile: 'Dictionary',
        b: `<p>A <b>dictionary</b> manages a set of distinct keys (often with data attached, like a phone book). Operations: <code>search(x, W)</code>, <code>insert(x, W)</code>, <code>delete(x, W)</code>.</p>
            <p>The structures we know so far all have a weak spot. Goal: <b>all three in $O(log n)$</b>.</p>`,
        st: { impl: 'sorted' }, ctl: [{ k: 'impl', l: 'implementation', o: [['unsorted', 'unsorted array'], ['sorted', 'sorted array'], ['list', 'linked list'], ['goal', 'goal']] }],
        v: s => {
          const R = { unsorted: ['O(n)', 'O(n)', 'O(n)'], sorted: ['O(log n)', 'O(n)', 'O(n)'], list: ['O(n)', 'O(n)', 'O(n)'], goal: ['O(log n)', 'O(log n)', 'O(log n)'] }[s.impl];
          const cost = v => v === 'O(log n)' ? 22 : 62;
          return ['search', 'insert', 'delete'].flatMap((op, i) => [T('o' + i, 4, 8 + i * 14, 20, 10, op, 'tx r big', 3.2), T('b' + i, 26, 8 + i * 14, cost(R[i]), 10, R[i], R[i] === 'O(n)' ? 'badS' : 'okS', 3.2)]).concat([T('n', 8, 52, 84, 6, s.impl === 'unsorted' ? 'insert must first check for duplicates: O(n)' : s.impl === 'sorted' ? 'binary search is fast, but insert/delete shift elements' : s.impl === 'list' ? 'no random access, everything walks' : 'balanced search trees (2-3 trees) achieve this', 'lb', 2.7)]);
        },
      },
      {
        t: 'Search-tree condition and search', mile: 'Search',
        b: `<p>Binary search tree: every node $x$ satisfies <b>keys in the left subtree $&lt; x.key &lt;$ keys in the right subtree</b>. Searching compares at the root and descends left or right, like binary search on a tree.</p>
            <p>Search follows one path: at most $h + 1$ comparisons, $h$ = height. Example tree from the script (Abb. 5.2):</p>`,
        st: { x: 27, f: 0 }, ctl: [{ k: 'x', l: 'search', o: [27, 12, 30], fn: s => { s.f = 0; } }], sim: { n: s => path(build(ORDER), s.x).length + 1, ms: 900 },
        v: s => {
          const root = build(ORDER), P = path(root, s.x), shown = P.slice(0, s.f);
          const found = shown.includes(s.x);
          return [...draw(root, k => found && k === s.x ? 'okS' : shown.includes(k) ? 'solid' : ''),
            T('q', 4, 53, 92, 7, s.f < P.length ? (shown.length ? `at ${shown[shown.length - 1]}: ${s.x < shown[shown.length - 1] ? 'go left' : s.x > shown[shown.length - 1] ? 'go right' : 'found'}` : `search(${s.x})`) : (P.includes(s.x) ? `found ${s.x} after ${P.length} comparisons` : `reached null: ${s.x} is not in the tree (${P.length} comparisons)`), s.f >= P.length ? (P.includes(s.x) ? 'okS' : 'badS') : 'panel', 2.8)];
        },
        lad: () => ({ title: 'search(x, p)', lines: ['if p = null: return "not found"', 'if x = p.key: return p', 'if x < p.key: search(x, p.left)', 'else: search(x, p.right)'] }),
      },
      {
        t: 'Insert = unsuccessful search + new leaf', mile: 'Insert',
        b: `<p>Search for $x$; at the <code>null</code> where the search fails, hang a new node. The script example inserts 5: $5 &lt; 22$, $5 &lt; 7$, $5 &gt; 3$ ⇒ right child of 3.</p>
            <p>Also $O(h)$. The shape depends heavily on the <b>insertion order</b>.</p>`,
        st: { n: 10 }, ctl: [{ k: 'n', l: 'keys inserted', range: [1, 11, 1] }],
        v: s => { const seq = ORDER.concat([5]).slice(0, s.n), root = build(seq); return draw(root, k => k === seq[seq.length - 1] ? 'warnS' : ''); },
        cap: s => { const seq = ORDER.concat([5]).slice(0, s.n); return 'insert order: ' + seq.join(', '); },
        check: { type: 'text', q: 'Insert 25 into the script tree (22, 7, 70, 3, 8, 27, 88, 12, 31, 89). Path of compared keys before hanging it?', a: ['22 70 27', '22,70,27'], norm: s => s.replace(/[^0-9]/g, ''), hint: '25 > 22, then 25 < 70 …', why: '22 → 70 → 27, then the left child of 27 is empty: 25 becomes the left child of 27.' },
      },
      {
        t: 'The danger: sorted insertions build a list', mile: 'Degenerate',
        b: `<p>Insert $1, 2, …, n$ in this order: every key goes to the right, the "tree" is a path of height $n − 1$ (script Abb. 5.4). Search, insert and delete degrade to $Θ(n)$.</p>
            <p>Fixing it by keeping the tree <i>perfectly</i> balanced (like a heap) is too rigid: inserting one key can force $Θ(n)$ restructuring (Abb. 5.5). We need <b>flexible</b> balance: 2-3 trees.</p>`,
        st: { mode: 'sorted' }, ctl: [{ k: 'mode', l: 'insert order', o: [['sorted', '1, 2, …, 7'], ['mixed', '4, 2, 6, 1, 3, 5, 7']] }],
        v: s => {
          if (s.mode === 'sorted') {
            const out = []; for (let k = 1; k <= 7; k++) { out.push(T('bn' + k, 10 + (k - 1) * 11, 4 + (k - 1) * 7.4, 6.6, 6.6, k, 'round warn', 3)); if (k > 1) out.push(AD.Ln('bl' + k, 10 + (k - 2) * 11 + 3.3, 4 + (k - 2) * 7.4 + 6.4, 10 + (k - 1) * 11 + 3.3, 4 + (k - 1) * 7.4 + .2, 'color-mix(in srgb, var(--ink) 40%, transparent)', .4)); }
            out.push(T('h', 6, 49, 38, 7.5, 'height 6 = n − 1', 'badS pill', 3)); return out;
          }
          return [...draw(build([4, 2, 6, 1, 3, 5, 7]), () => 'ok', { dy: 14 }), T('h', 26, 51, 48, 7, 'height 2 = log₂(n+1) − 1', 'okS pill', 3)];
        },
      },
      {
        t: 'Delete in a BST (three cases)', mile: 'Delete',
        b: `<p>The script skips the details, but it is good to know (also $O(h)$):</p>
            <ul><li><b>leaf:</b> just remove it;</li><li><b>one child:</b> replace the node by its child;</li><li><b>two children:</b> replace the key by its <b>in-order successor</b> (smallest key in the right subtree), then delete that successor (it has no left child).</li></ul>`,
        st: { x: 70 }, ctl: [{ k: 'x', l: 'delete', o: [[89, '89 (leaf)'], [8, '8 (one child)'], [70, '70 (two children)']] }, { act: 'apply', fn: s => { s.done = !s.done; } }],
        v: s => { const root = build(ORDER); const r2 = s.done ? del(build(ORDER), s.x) : root; return draw(r2, k => !s.done && k === s.x ? 'badS' : s.done && s.x === 70 && k === 88 ? 'okS' : ''); },
        cap: s => s.done ? (s.x === 70 ? '70 replaced by its successor 88; 88 removed from below' : s.x === 8 ? '8 replaced by its only child 12' : 'leaf 89 removed') : 'press apply',
      },
    ],
    recap: [
      { type: 'mc', q: 'Worst-case runtime of search in a binary search tree with $n$ keys (no balancing)?', o: ['$Θ(n)$', '$Θ(log n)$', '$Θ(1)$', '$Θ(n log n)$'], a: 0, why: 'Sorted insertions create a path of height $n − 1$.' },
      { type: 'text', q: 'Insert 50, 30, 70, 20, 40, 60, 80 into an empty BST. What is the height?', a: ['2'], why: 'A perfectly balanced tree with 7 nodes: height 2.' },
      { type: 'mc', q: 'Which key replaces a node with two children when deleting it?', o: ['Its in-order successor (minimum of the right subtree)', 'Its parent', 'The maximum of the right subtree', 'The root'], a: 0, why: 'The predecessor (max of the left subtree) also works; both keep the search-tree condition.' },
      { type: 'mc', q: 'Why not keep BSTs perfectly balanced like heaps?', o: ['A single insertion can force Θ(n) restructuring', 'Heaps cannot store keys', 'Perfectly balanced trees have height n', 'It is impossible to search them'], a: 0, why: 'There is only one perfectly balanced shape for a key set; inserting changes many positions.' },
    ],
  });
})();
