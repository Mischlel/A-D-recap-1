(function () {
  const { T, K } = AD;
  const mk = a => a.map((v, i) => ({ id: 'h' + i, v }));
  function draw(a, hl = [], o = {}) {
    const out = [...K.tree('t', K.heapTree(a, i => hl.includes(i) ? (o.c || 'solid') : ''), { x0: 12, x1: 88, y0: 7, dy: 11, nw: 6.6, nh: 6.6, fs: 3 })];
    const w = 7.6, gap = .8, x0 = 50 - (a.length * (w + gap) - gap) / 2;
    a.forEach((x, i) => { out.push(T('c' + x.id, x0 + i * (w + gap), 48, w, 7, x.v, hl.includes(i) ? (o.c || 'solid') : '', 3)); out.push(T('ci' + i, x0 + i * (w + gap), 55.4, w, 3.6, String(i + 1), 'lb', 2.2)); });
    return out;
  }
  function siftUpFrames(start, i, msg0) {
    const a = start.map(x => ({ ...x })), F = [{ a: a.map(x => ({ ...x })), hl: [i], msg: msg0 }];
    while (i > 0) {
      const p = (i - 1) >> 1;
      F.push({ a: a.map(x => ({ ...x })), hl: [i, p], msg: `compare ${a[i].v} with parent ${a[p].v}`, c: 'warnS' });
      if (a[p].v >= a[i].v) { F.push({ a: a.map(x => ({ ...x })), hl: [i], msg: `${a[p].v} ≥ ${a[i].v}: heap condition holds, stop`, c: 'okS' }); return F; }
      [a[p], a[i]] = [a[i], a[p]]; i = p;
      F.push({ a: a.map(x => ({ ...x })), hl: [i], msg: `swap: ${a[i].v} moves up`, c: 'solid' });
    }
    F.push({ a: a.map(x => ({ ...x })), hl: [0], msg: 'reached the root', c: 'okS' });
    return F;
  }
  const H0 = mk([50, 30, 40, 10, 20, 35]);
  const INS = siftUpFrames([...H0, { id: 'new', v: 45 }], 6, 'insert 45 as the next leaf (index 7)');
  const INC = (() => { const a = H0.map(x => ({ ...x })); a[3] = { ...a[3], v: 60 }; return siftUpFrames(a, 3, 'increaseKey: 10 becomes 60 at index 4'); })();
  const IMPL = {
    unsorted: { ins: 'O(1)', ext: 'O(n)', why: 'append anywhere; extractMax scans everything' },
    sorted: { ins: 'O(n)', ext: 'O(1)', why: 'insert must find its place and shift; the max sits at the end' },
    heap: { ins: 'O(log n)', ext: 'O(log n)', why: 'one root-to-leaf path in a tree of height ⌊log₂ n⌋' },
  };

  AD.module('ds', {
    id: 'pq', title: 'Priority Queues', sub: 'insert & extractMax, implementations compared, sift-up, increaseKey / decreaseKey',
    glyph: '↑p', shape: 'gem', tags: ['script 4.4', 'used by Dijkstra & Prim'],
    steps: [
      {
        t: 'Serve by priority, not by arrival', mile: 'ADT',
        b: `<p>A <b>priority queue</b> stores keys with priorities. Core operations: <code>insert(k, p, P)</code> and <code>extractMax(P)</code> (or extractMin). Ties may be broken arbitrarily, so despite the name it is not a FIFO queue.</p>
            <p>Which implementation? Compare the costs:</p>`,
        st: { impl: 'heap' }, ctl: [{ k: 'impl', l: 'implementation', o: [['unsorted', 'unsorted list'], ['sorted', 'sorted array'], ['heap', 'max-heap']] }],
        v: s => {
          const I = IMPL[s.impl], cost = v => v === 'O(1)' ? 8 : v === 'O(log n)' ? 24 : 64;
          return [
            T('l1', 4, 10, 22, 9, 'insert', 'tx r big', 3.2), T('b1', 28, 10, cost(I.ins), 9, I.ins, I.ins === 'O(n)' ? 'badS' : 'okS', 3.2),
            T('l2', 4, 24, 22, 9, 'extractMax', 'tx r big', 3.2), T('b2', 28, 24, cost(I.ext), 9, I.ext, I.ext === 'O(n)' ? 'badS' : 'okS', 3.2),
            T('why', 8, 42, 84, 10, I.why, 'panel', 2.9),
          ];
        },
        tok: () => ({ title: 'Best trade-off', toks: [['heap', 'hc'], ':', ['insert', ''], ['O(log n)', 'green'], ['extractMax', ''], ['O(log n)', 'green']] }),
      },
      {
        t: 'Heap insert: new leaf, then sift up', mile: 'insert',
        b: `<p>Put the new key into the next free leaf (end of the array) so the tree stays complete. It may now be larger than its parent: <b>sift up</b>, swapping with the parent while it is larger.</p>
            <p>At most one swap per level ⇒ $O(log n)$. Parent of index $i$: $⌊i/2⌋$.</p>`,
        st: { f: 0 }, sim: { n: INS.length, ms: 1000 },
        v: s => draw(INS[s.f].a, INS[s.f].hl, { c: INS[s.f].c }),
        cap: s => INS[s.f].msg,
        lad: () => ({ title: 'insert(k)', lines: ['n ← n + 1;  A[n] ← k', 'i ← n', 'while i > 1 and A[⌊i/2⌋] < A[i]:', '    swap A[i] ↔ A[⌊i/2⌋];  i ← ⌊i/2⌋'] }),
        check: { type: 'text', q: 'Insert 55 into the max-heap $[50, 30, 40, 10, 20, 35]$. Resulting array?', a: ['55 30 50 10 20 35 40'], norm: s => s.replace(/[^0-9]/g, ''), hint: '55 starts at index 7, its parent is index 3 (40).', why: 'Swap with 40 (index 3), then with 50 (root): $[55, 30, 50, 10, 20, 35, 40]$.' },
      },
      {
        t: 'increaseKey (and decreaseKey for min-heaps)', mile: 'increaseKey',
        b: `<p><code>increaseKey(k, p)</code> raises the priority of an element whose <b>position is known</b>; the heap condition can only break towards the parent ⇒ sift up, $O(log n)$.</p>
            <p>Dijkstra and Prim use the mirror image: a <b>min</b>-heap with <code>extractMin</code> and <code>decreaseKey</code>. A heap cannot <i>search</i> for a key efficiently, so implementations keep an extra index from keys to positions.</p>`,
        st: { f: 0 }, sim: { n: INC.length, ms: 1000 },
        v: s => draw(INC[s.f].a, INC[s.f].hl, { c: INC[s.f].c }),
        cap: s => INC[s.f].msg,
      },
      {
        t: 'Recap: extractMax keeps the shape', mile: 'extractMax',
        b: `<p>From the HeapSort module: swap the root with the last leaf, shrink the heap, <b>sift down</b> the new root by swapping with its larger child. $O(log n)$.</p>
            <div class="box tip"><span class="bt">Remember</span>insert / increaseKey → sift <b>up</b>. extractMax / decreaseKey (in a max-heap) → sift <b>down</b>.</div>`,
        st: { f: 0 }, sim: { n: 4, ms: 1100 },
        v: s => {
          const S = [[50, 30, 40, 10, 20, 35], [35, 30, 40, 10, 20], [40, 30, 35, 10, 20], [40, 30, 35, 10, 20]];
          const ids = [['h0', 'h1', 'h2', 'h3', 'h4', 'h5'], ['h5', 'h1', 'h2', 'h3', 'h4'], ['h2', 'h1', 'h5', 'h3', 'h4'], ['h2', 'h1', 'h5', 'h3', 'h4']];
          const a = S[s.f].map((v, i) => ({ id: ids[s.f][i], v }));
          return draw(a, [[0], [0], [2], []][s.f], { c: s.f === 2 ? 'warnS' : 'solid' }).concat(s.f >= 1 ? [T('out', 82, 6, 12, 7, '50', 'okS round big', 3)] : []);
        },
        cap: s => ['max 50 at the root', 'last leaf 35 replaces the root; 50 is returned', '35 < 40: swap with the larger child', 'heap condition restored'][s.f],
      },
    ],
    recap: [
      { type: 'mc', q: 'Runtimes of insert and extractMax with a binary max-heap?', o: ['$O(log n)$ and $O(log n)$', '$O(1)$ and $O(n)$', '$O(n)$ and $O(1)$', '$O(log n)$ and $O(1)$'], a: 0, why: 'Both walk one root-leaf path.' },
      { type: 'mc', q: 'After <code>increaseKey</code> in a max-heap, the element must …', o: ['sift up', 'sift down', 'move to the last leaf', 'nothing, heaps tolerate it'], a: 0, why: 'It can only be too large for its parent.' },
      { type: 'mc', q: 'Priority queue as an <b>unsorted</b> list: runtime of extractMax?', o: ['$O(n)$', '$O(1)$', '$O(log n)$', '$O(n log n)$'], a: 0, why: 'The maximum can be anywhere.' },
      { type: 'text', q: 'Insert 60 into the max-heap $[50, 30, 40, 10, 20]$. Resulting array?', a: ['60 30 50 10 20 40'], norm: s => s.replace(/[^0-9]/g, ''), hint: '60 starts at index 6; its parent is index ⌊6/2⌋ = 3.', why: 'Index 6, parent 3 (40): swap → index 3, parent 1 (50): swap → root. Array $[60, 30, 50, 10, 20, 40]$.' },
    ],
  });
})();
