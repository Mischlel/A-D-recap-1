(function () {
  const { T, K } = AD;
  const lg = Math.log2;
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  // decision tree for sorting a, b, c
  const L = (id, t) => ({ id, t, c: 'okS', w: 7.4, fs: 2.2 });
  const Q = (id, t, ch) => ({ id, t, box: 1, w: 8.4, fs: 2.4, ch });
  const DT = Q('r', 'a<b?', [
    Q('x', 'b<c?', [L('1', 'abc'), Q('y', 'a<c?', [L('2', 'acb'), L('3', 'cab')])]),
    Q('u', 'a<c?', [L('4', 'bac'), Q('v', 'b<c?', [L('5', 'bca'), L('6', 'cba')])]),
  ]);
  const BUCK = [3, 1, 4, 1, 5, 2, 6, 5, 3, 5];

  AD.module('sort', {
    id: 'lower', title: 'Sorting Lower Bound & BucketSort', sub: 'Why no comparison sort beats Ω(n log n), how BucketSort cheats, and the big comparison table',
    glyph: 'n!', shape: 'square', tags: ['decision tree', 'overview'],
    steps: [
      {
        t: 'Every comparison sort is a decision tree', mile: 'Tree',
        b: `<p>Fix $n$. A comparison-based algorithm only branches on questions "$A[i] &lt; A[j]$?". Draw all possible runs as a binary tree: inner nodes are comparisons, leaves are the output orders.</p>
            <p>For 3 elements $a, b, c$ there are $3! = 6$ possible orders, and each needs its own leaf. Here the worst case needs 3 comparisons = the height.</p>`,
        st: {},
        v: () => [...K.tree('dt', AD.clone(DT), { x0: 4, x1: 96, y0: 7, dy: 13, nh: 6.4, nw: 7 }), T('cap', 4, 56, 92, 5, 'left = yes, right = no · 6 leaves = 3! orders', 'lb', 2.5)],
        tok: () => ({ title: 'Leaves', toks: [['#leaves', ''], '≥', ['n!', 'blue'], '=', ['6', 'pur']] }),
      },
      {
        t: 'n! leaves force height Ω(n log n)', mile: 'Ω(n log n)',
        b: `<p>A binary tree of height $h$ has at most $2^{h}$ leaves. We need $n!$ leaves, so</p>
            <div class="box thm"><span class="bt">Theorem</span>$2^{h} ≥ n!$ ⇒ $h ≥ log_2(n!) ≥ log_2((n/2)^{n/2}) = (n/2)·log_2(n/2) = Ω(n log n)$.</div>
            <p>Half of the factors of $n!$ are at least $n/2$, which gives the inequality. Slide $n$ and compare $log_2 n!$ with $n log_2 n$.</p>`,
        st: { n: 8 }, ctl: [{ k: 'n', l: 'n =', o: [4, 8, 16, 32, 64] }],
        v: s => {
          const a = lg(fact(Math.min(s.n, 170))), b = s.n * lg(s.n), c = s.n / 2 * lg(s.n / 2), mx = b;
          return [
            T('l1', 4, 8, 24, 8, 'n log₂ n', 'tx r', 3), T('b1', 30, 8, 64 * b / mx, 8, b.toFixed(0), 'blueS', 3),
            T('l2', 4, 20, 24, 8, 'log₂ n!', 'tx r', 3), T('b2', 30, 20, 64 * a / mx, 8, a.toFixed(0), 'solid', 3),
            T('l3', 4, 32, 24, 8, '(n/2) log₂(n/2)', 'tx r', 2.6), T('b3', 30, 32, Math.max(2, 64 * c / mx), 8, c.toFixed(0), 'okS', 3),
            T('res', 12, 48, 76, 8, `n = ${s.n}: at least ${Math.ceil(a)} comparisons in the worst case`, 'hl pill', 2.9),
          ];
        },
        tok: () => ({ title: 'Chain', toks: [['2^{h}', 'pur'], '≥', ['n!', 'blue'], '⇒', ['h', ''], '≥', ['log₂ n!', 'yel'], '=', ['Θ(n log n)', 'green']] }),
        check: { type: 'mc', q: 'Why does the decision tree for sorting need at least $n!$ leaves?', o: ['Every permutation of the input requires a different output order', 'Every comparison doubles the leaves', 'Each element can be at $n$ positions, so $n·n$', 'Because MergeSort makes $n!$ comparisons'], a: 0, why: 'If two different input orders ended at the same leaf, one of them would be sorted wrongly.' },
      },
      {
        t: 'BucketSort: no comparisons, linear time', mile: 'BucketSort',
        b: `<p>The bound only holds for comparison-based sorting. If all keys lie in {1, …, n} we can <b>count</b>: $B[i]$ = how often $i$ occurs. Then write $B[1]$ ones, $B[2]$ twos, … back into $A$.</p>
            <p>Runtime $O(n)$ (or $O(n + k)$ for keys in {1, …, k}). Play it:</p>`,
        st: { f: 0 }, sim: { n: BUCK.length + 2, ms: 600 },
        v: s => {
          const out = [], counted = Math.min(s.f, BUCK.length);
          BUCK.forEach((v, i) => out.push(T('a' + i, 6 + i * 8.8, 4, 7.6, 7, v, i < counted ? 'dim' : i === counted ? 'solid' : '', 3)));
          const cnt = [0, 0, 0, 0, 0, 0];
          BUCK.slice(0, counted).forEach(v => cnt[v - 1]++);
          for (let b = 0; b < 6; b++) {
            out.push(T('bl' + b, 10 + b * 14, 46, 10, 5, String(b + 1), 'lb', 2.6));
            for (let k = 0; k < cnt[b]; k++) out.push(T('ch' + b + '_' + k, 10 + b * 14, 40 - k * 6.4, 10, 5.6, String(b + 1), 'hl', 2.6));
            out.push(T('bc' + b, 10 + b * 14, 51, 10, 5, 'B=' + cnt[b], 'pill', 2.3));
          }
          if (s.f === BUCK.length + 1) {
            const sorted = BUCK.slice().sort((a, b) => a - b);
            sorted.forEach((v, i) => out.push(T('a' + i, 6 + i * 8.8, 4, 7.6, 7, v, 'okS', 3, i * 50)));
          }
          return out;
        },
        lad: s => ({ title: 'BucketSort(A)  ▷ entries in {1..n}', lines: ['B[1..n] ← 0', 'for i ← 1…n: B[A[i]] ← B[A[i]] + 1', 'j ← 1', 'for v ← 1…n: write v B[v] times at A[j…]', 'return A'], hl: s.f < BUCK.length ? [1] : [3] }),
      },
      {
        t: 'The big table', mile: 'Overview',
        b: `<p>Everything in one place. In the exam you are usually asked to <b>compare</b> two algorithms or to pick the right one for a constraint (memory, worst case, few writes, nearly sorted input).</p>
            <ul><li>few writes → Selection</li><li>nearly sorted → Insertion</li><li>guaranteed $n log n$ + little memory → Heap</li><li>guaranteed $n log n$, memory ok → Merge</li><li>fast on average → (random) Quick</li></ul>`,
        st: { col: 'worst' }, ctl: [{ k: 'col', l: 'highlight', o: [['worst', 'worst case'], ['mem', 'memory'], ['best', 'best case']] }],
        v: s => {
          const rows = [
            ['Bubble', 'n²', 'n²', 'O(1)'], ['Selection', 'n²', 'n²', 'O(1)'], ['Insertion', 'n²', 'n', 'O(1)'],
            ['Merge', 'n log n', 'n log n', 'Θ(n)'], ['Quick', 'n²', 'n log n', 'O(1)*'], ['Heap', 'n log n', 'n log n', 'O(1)'],
          ];
          const colI = { worst: 1, best: 2, mem: 3 }[s.col];
          const good = v => /log|^n$|O\(1\)/.test(v) && v !== 'n²';
          const out = [T('h0', 4, 3, 24, 6, 'algorithm', 'lb', 2.6), T('h1', 30, 3, 20, 6, 'worst', 'lb', 2.6), T('h2', 52, 3, 20, 6, 'best', 'lb', 2.6), T('h3', 74, 3, 20, 6, 'extra mem', 'lb', 2.6)];
          rows.forEach((r, i) => {
            out.push(T('n' + i, 4, 10 + i * 8, 24, 6.8, r[0], 'tx r big', 3));
            [1, 2, 3].forEach(c => out.push(T('v' + i + c, 8 + c * 22, 10 + i * 8, 20, 6.8, r[c], c === colI ? (good(r[c]) ? 'okS' : 'badS') : '', 2.9, i * 40)));
          });
          out.push(T('ft', 4, 59, 92, 3, '* plus recursion stack · comparisons of Insertion with binary search: O(n log n)', 'lb', 2.1));
          return out;
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Lower bound for comparison-based sorting in the worst case?', o: ['$Ω(n log n)$', '$Ω(n)$', '$Ω(n^2)$', '$Ω(log n!)$ which is only $Ω(n)$'], a: 0, why: '$log_2 n! = Θ(n log n)$.' },
      { type: 'num', q: 'Minimum number of leaves of a decision tree that sorts 4 elements?', a: 24, why: '$4! = 24$ possible orders.' },
      { type: 'mc', q: 'BucketSort runs in $O(n)$. Does that contradict the $Ω(n log n)$ bound?', o: ['No, BucketSort is not comparison-based and needs keys from a small range', 'Yes, the bound is wrong', 'No, BucketSort is actually $Θ(n log n)$', 'Yes, but only for $n &lt; 100$'], a: 0, why: 'It uses the key values as array indices, not comparisons.' },
      { type: 'mc', q: 'You must sort and memory writes are extremely expensive. Best pick?', o: ['SelectionSort ($O(n)$ swaps)', 'BubbleSort', 'InsertionSort', 'MergeSort'], a: 0, why: 'Selection performs at most $n − 1$ swaps.' },
      { type: 'multi', q: 'Which algorithms guarantee $O(n log n)$ in the worst case?', o: ['MergeSort', 'HeapSort', 'QuickSort (last element as pivot)', 'InsertionSort'], a: [0, 1], why: 'QuickSort and InsertionSort are $Θ(n^2)$ in the worst case.' },
    ],
  });
})();
