(function () {
  const { T, K } = AD;
  const mk = a => a.map((v, i) => ({ id: i, v }));
  const HEAP = mk([93, 40, 8, 39, 1, 4, 6, 11]);

  function siftDown(a, i, n, F, base) {
    // i, n are 1-indexed; heap = a[0..n-1]
    while (2 * i <= n) {
      let c = 2 * i; if (c + 1 <= n && a[c].v > a[c - 1].v) c++;
      F && F.push({ ...base(), a: a.map(x => ({ ...x })), n, hl: [i - 1, c - 1], msg: `compare ${a[i - 1].v} with larger child ${a[c - 1].v}`, line: 1 });
      if (a[i - 1].v >= a[c - 1].v) { F && F.push({ ...base(), a: a.map(x => ({ ...x })), n, hl: [i - 1], ok: true, msg: `${a[i - 1].v} ≥ ${a[c - 1].v}: heap condition restored`, line: 2 }); return; }
      [a[i - 1], a[c - 1]] = [a[c - 1], a[i - 1]];
      F && F.push({ ...base(), a: a.map(x => ({ ...x })), n, hl: [c - 1], sw: true, msg: `swap: ${a[c - 1].v} sinks down`, line: 3 });
      i = c;
    }
    F && F.push({ ...base(), a: a.map(x => ({ ...x })), n, hl: [i - 1], ok: true, msg: 'reached a leaf: done', line: 2 });
  }
  // extractMax frames
  const XF = []; {
    const a = HEAP.map(x => ({ ...x })); let n = a.length;
    XF.push({ a: a.map(x => ({ ...x })), n, hl: [0], msg: 'the maximum sits at the root: 93', line: 0 });
    const mx = a[0];
    [a[0], a[n - 1]] = [a[n - 1], a[0]]; n--;
    XF.push({ a: a.map(x => ({ ...x })), n, hl: [0], out: mx.id, msg: 'replace the root by the last leaf (11) and remove 93', line: 0 });
    siftDown(a, 1, n, XF, () => ({ out: mx.id }));
  }
  // build heap frames
  const BUILD = mk([4, 1, 3, 2, 16, 9, 10, 14, 8, 7]);
  const BF = []; {
    const a = BUILD.map(x => ({ ...x })), n = a.length;
    BF.push({ a: a.map(x => ({ ...x })), n, hl: [], msg: 'arbitrary array, viewed as a complete binary tree', line: 0 });
    for (let i = Math.floor(n / 2); i >= 1; i--) { BF.push({ a: a.map(x => ({ ...x })), n, hl: [i - 1], cur: i, msg: `i = ${i}: sift down A[${i}] = ${a[i - 1].v}`, line: 0 }); siftDown(a, i, n, BF, () => ({ cur: i })); }
    BF.push({ a: a.map(x => ({ ...x })), n, hl: [], end: true, msg: 'valid max-heap, built in O(n)', line: 0 });
  }
  // heapsort frames
  const HS = mk([5, 13, 2, 25, 7, 17]);
  const SF = []; {
    const a = HS.map(x => ({ ...x })), N = a.length;
    for (let i = Math.floor(N / 2); i >= 1; i--) siftDown(a, i, N, null);
    SF.push({ a: a.map(x => ({ ...x })), n: N, hl: [0], msg: 'phase 1 done: build max-heap', line: 0 });
    for (let k = N; k >= 2; k--) {
      [a[0], a[k - 1]] = [a[k - 1], a[0]];
      SF.push({ a: a.map(x => ({ ...x })), n: k - 1, hl: [k - 1], msg: `swap max ${a[k - 1].v} to position ${k}; heap shrinks to ${k - 1}`, line: 1 });
      siftDown(a, 1, k - 1, SF, () => ({}));
    }
    SF.push({ a: a.map(x => ({ ...x })), n: 0, hl: [], end: true, msg: 'sorted in place!', line: 3 });
  }

  // drawing: tree (top) + array (bottom)
  function draw(F, o = {}) {
    const n = F.a.length, out = [];
    const inHeap = i => i < F.n;
    const heapArr = F.a.slice(0, F.n);
    if (heapArr.length) {
      const tree = K.heapTree(heapArr.map((x, i) => ({ id: x.id, v: x.v })), i => F.hl.includes(i) ? (F.ok ? 'okS' : F.sw ? 'warnS' : 'solid') : (F.end ? 'ok' : (o.cur && i === F.cur - 1) ? 'hl' : ''));
      out.push(...K.tree('t', tree, { x0: 10, x1: 90, y0: 6, dy: 9.6, nw: 6.2, nh: 6.2, fs: 2.8 }));
    }
    // array
    const w = 7.2, gap = .8, x0 = 50 - (n * w + (n - 1) * gap) / 2;
    F.a.forEach((x, i) => {
      out.push(T('c' + x.id, x0 + i * (w + gap), 47, w, 7, x.v, F.hl.includes(i) ? (F.ok ? 'okS' : F.sw ? 'warnS' : 'solid') : inHeap(i) ? (F.end ? 'ok' : '') : 'okS', 3));
      out.push(T('ci' + i, x0 + i * (w + gap), 54.4, w, 3.6, String(i + 1), 'lb', 2.2));
    });
    if (F.out != null) out.push(T('tout', 84, 6, 10, 7, '93', 'okS round big', 3, 0));
    return out;
  }
  const SIFT = ['A[1] ← A[n]; n ← n − 1       ▷ extractMax', 'i: compare with the larger child c ∈ {2i, 2i+1}', 'if A[i] ≥ A[c]: stop', 'else swap A[i] ↔ A[c]; i ← c; repeat'];

  AD.module('sort', {
    id: 'heap', title: 'Heaps & HeapSort', sub: 'Max-heap in an array, extractMax and sift-down, building a heap in O(n), HeapSort in place',
    glyph: '△', shape: 'gem', tags: ['data structure', 'O(n log n) in place'],
    steps: [
      {
        t: 'A max-heap is a complete tree stored in an array', mile: 'Heap',
        b: `<p>A <b>max-heap</b> is a binary tree that is</p>
            <ul><li><b>complete</b>: all levels full except the last, which is filled from the left,</li><li>and satisfies the <b>heap condition</b>: every key ≥ the keys of its children.</li></ul>
            <p>So the maximum is always at the root. Because the tree is complete we store it level by level in an array, <b>no pointers</b>: children of $i$ are $2i$ and $2i+1$, the parent is $⌊i/2⌋$. Pick an index:</p>`,
        st: { i: 2 }, ctl: [{ k: 'i', l: 'node i =', o: [1, 2, 3, 4] }],
        v: s => {
          const F = { a: HEAP, n: 8, hl: [] };
          const out = draw(F);
          const mark = (idx, c) => { const x = HEAP[idx - 1]; if (!x) return; const t = out.find(o => o.k === 'tn' + x.id); if (t) t.c = 'round ' + c; const ce = out.find(o => o.k === 'c' + x.id); if (ce) ce.c = c; };
          mark(s.i, 'solid'); mark(2 * s.i, 'blueS'); mark(2 * s.i + 1, 'blueS'); if (s.i > 1) mark(Math.floor(s.i / 2), 'purS');
          return out;
        },
        tok: s => ({ title: 'Index arithmetic', toks: [['i = ' + s.i, 'hc'], ['children 2i = ' + 2 * s.i + ', 2i+1 = ' + (2 * s.i + 1), 'blue'], ['parent ⌊i/2⌋ = ' + (s.i > 1 ? Math.floor(s.i / 2) : '—'), 'pur']] }),
      },
      {
        t: 'extractMax: last leaf to the root, then sift down', mile: 'extractMax',
        b: `<p>Removing the maximum breaks the tree at the top. Repair:</p>
            <ol><li>Move the <b>last leaf</b> to the root (shape stays complete).</li><li><b>Sift down</b> ("versickern"): swap with the <b>larger</b> child while it is smaller than that child.</li></ol>
            <p>One swap per level ⇒ $O(log n)$ because a complete tree has height $⌊log_2 n⌋$.</p>`,
        st: { f: 0 }, sim: { n: XF.length, ms: 1100 },
        v: s => draw(XF[s.f]),
        cap: s => XF[s.f].msg,
        lad: s => ({ title: 'extractMax + sift down', lines: SIFT, hl: XF[s.f].line }),
        check: { type: 'text', q: 'Max-heap $[50, 30, 40, 10, 20, 35]$. Array after one extractMax?', a: ['40 30 35 10 20'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'Put 35 at the root, then compare with the larger child (40).', why: '$[35, 30, 40, 10, 20]$ → swap 35 with 40 → $[40, 30, 35, 10, 20]$; 35 at index 3 has no children.' },
      },
      {
        t: 'Building a heap bottom-up in O(n)', mile: 'Build',
        b: `<p>Leaves are already heaps. Sift down every inner node, from $i = ⌊n/2⌋$ down to 1. Each sift-down is cheap for low nodes: half the nodes are leaves (0 work), a quarter can sink 1 level, an eighth 2 levels …</p>
            <div class="box thm"><span class="bt">Linear!</span>$Σ_{h} h·n/2^{h+1} ≤ n$ ⇒ building takes $O(n)$, not $O(n log n)$.</div>`,
        st: { f: 0 }, sim: { n: BF.length, ms: 900 },
        v: s => draw(BF[s.f], { cur: true }),
        cap: s => BF[s.f].msg,
        lad: s => ({ title: 'Build max-heap', lines: ['for i ← ⌊n/2⌋ down to 1 do', '    SiftDown(A, i, n)'], hl: BF[s.f].end ? [] : [0, 1] }),
      },
      {
        t: 'HeapSort: build, then extract the max n times', mile: 'HeapSort',
        b: `<p>Phase 1: build a max-heap. Phase 2: for $k = n$ down to 2, swap $A[1]$ (the max) with $A[k]$; the heap shrinks by one and the green suffix grows; sift down the new root.</p>
            <p>Like SelectionSort it repeatedly moves the maximum to the end, but finds it in $O(log n)$ instead of $O(n)$. Total $O(n log n)$, <b>in place</b>.</p>`,
        st: { f: 0 }, sim: { n: SF.length, ms: 850 },
        v: s => draw(SF[s.f]),
        cap: s => SF[s.f].msg,
        lad: s => ({ title: 'HeapSort(A)', lines: ['build max-heap on A[1..n]', 'for k ← n down to 2: swap A[1] ↔ A[k]', '    SiftDown(A, 1, k − 1)', 'return A'], hl: SF[s.f].line === 1 ? [1] : SF[s.f].end ? [3] : s.f === 0 ? [0] : [2] }),
      },
      {
        t: 'Pros and cons', mile: 'Verdict',
        b: `<ul><li><b>+</b> $O(n log n)$ in the worst case, like MergeSort.</li><li><b>+</b> in place, $O(1)$ extra memory, unlike MergeSort.</li><li><b>−</b> poor locality: index $i$ jumps to $2i$, the array is accessed all over the place, so in practice slower than QuickSort.</li></ul>
            <p>The heap is also the classic implementation of the <b>priority queue</b> (see the Data Structures hub).</p>`,
        st: {},
        v: () => {
          const out = [];
          const xs = [8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88];
          xs.forEach((x, i) => out.push(T('m' + i, x - 3, 30, 6.4, 6.4, String(i + 1), 'pill', 2.6)));
          [[1, 2], [2, 4], [4, 8], [8, 16]].forEach(([a, b], k) => b <= 11 && out.push(AD.Arr('j' + k, xs[a - 1], 29.5, xs[b - 1], 29.5, 'var(--red)', .4, { bend: -6 - k * 2, r1: 1, r2: 1, draw: true, dl: k * 250 })));
          out.push(T('cap', 10, 42, 80, 7, 'sift-down jumps i → 2i → 4i: bad cache locality', 'bad pill', 2.8));
          return out;
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'In the array representation (root at index 1), the children of node $i$ are …', o: ['$2i$ and $2i + 1$', '$i + 1$ and $i + 2$', '$2i − 1$ and $2i$', '$⌊i/2⌋$ and $⌈i/2⌉$'], a: 0, why: 'Level-by-level numbering; parent is $⌊i/2⌋$.' },
      { type: 'mc', q: 'Runtime of building a max-heap bottom-up from $n$ arbitrary numbers?', o: ['$O(n)$', '$O(n log n)$', '$O(log n)$', '$O(n^2)$'], a: 0, hint: 'Most nodes sit near the bottom and can only sink a little.', why: '$Σ_{h} h·n/2^{h+1} = O(n)$.' },
      { type: 'multi', q: 'Which are true for HeapSort?', o: ['Worst case $O(n log n)$', 'In place ($O(1)$ extra memory)', 'Good memory locality', 'Every extractMax costs $O(log n)$'], a: [0, 1, 3], why: 'Locality is its weakness: jumps from $i$ to $2i$.' },
      { type: 'text', q: 'Build a max-heap from $[3, 9, 2, 1, 4, 5]$ (bottom-up). Resulting array?', a: ['9 4 5 1 3 2'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'Sift down $i = 3$ (2 vs child 5), then $i = 2$ (9 is fine), then $i = 1$ (3 sinks).', why: '$i = 3$: swap 2↔5 → $[3, 9, 5, 1, 4, 2]$. $i = 2$: 9 ≥ 1, 4. $i = 1$: 3 ↔ 9 → $[9, 3, 5, 1, 4, 2]$, then 3 ↔ 4 → $[9, 4, 5, 1, 3, 2]$.' },
      { type: 'mc', q: 'The height of a heap with $n$ elements is …', o: ['$⌊log_2 n⌋$', '$n/2$', '$√n$', '$log_2 n!$'], a: 0, why: 'A complete binary tree: level $k$ holds $2^{k}$ nodes.' },
    ],
  });
})();
