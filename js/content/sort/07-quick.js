(function () {
  const { T, K } = AD;
  const SRC = [3, 6, 8, 5, 1, 7, 2, 9, 4];
  const ids = SRC.map((v, i) => ({ id: i, v }));
  const CO = { y: 16, w: 8.4, h: 9, gap: 1.2, idx: true };

  // partition exactly as in the script (1-indexed l..r)
  function partition(a, l, r, F, base) {
    const p = a[r - 1].v; let i = l, j = r - 1;
    const snap = (msg, line, extra) => F && F.push({ a: a.map(x => ({ ...x })), l, r, i, j, p, msg, line, ...base, ...extra });
    snap(`pivot p = A[${r}] = ${p}; i ← ${l}, j ← ${r - 1}`, 0);
    do {
      while (i < r && a[i - 1].v <= p) { i++; snap(`A[${i - 1}] = ${a[i - 2].v} ≤ ${p}: i → ${i}`, 1); }
      while (j > l && a[j - 1].v > p) { j--; snap(`A[${j + 1}] = ${a[j].v} > ${p}: j → ${j}`, 2); }
      if (i < j) { [a[i - 1], a[j - 1]] = [a[j - 1], a[i - 1]]; snap(`i < j: swap A[${i}] ↔ A[${j}]`, 3, { sw: [i, j] }); }
    } while (i < j);
    [a[i - 1], a[r - 1]] = [a[r - 1], a[i - 1]];
    snap(`i ≥ j: put the pivot at position i = ${i}`, 4, { sw: [i, r], done: true });
    return i;
  }
  const PF = []; partition(ids.map(x => ({ ...x })), 1, 9, PF, {});
  // full quicksort frames
  const QF = []; {
    const a = ids.map(x => ({ ...x })), fin = new Set();
    QF.push({ a: a.map(x => ({ ...x })), fin: new Set(fin), msg: 'QuickSort(A, 1, 9)', depth: 0 });
    (function qs(l, r, d) {
      if (l < r) {
        QF.push({ a: a.map(x => ({ ...x })), fin: new Set(fin), l, r, msg: `partition A[${l}..${r}] with pivot ${a[r - 1].v}`, depth: d });
        const k = partition(a, l, r, null, {}); fin.add(a[k - 1].id);
        QF.push({ a: a.map(x => ({ ...x })), fin: new Set(fin), l, r, k, msg: `pivot ${a[k - 1].v} is final at ${k}; recurse on both sides`, depth: d });
        qs(l, k - 1, d + 1); qs(k + 1, r, d + 1);
      } else if (l === r) { fin.add(a[l - 1].id); }
    })(1, 9, 0);
    a.forEach(x => fin.add(x.id));
    QF.push({ a: a.map(x => ({ ...x })), fin: new Set(fin), msg: 'sorted!', end: true });
  }
  const tiles = (a, cls) => a.map((x, k) => T('q' + x.id, K.cellX(a.length, k, CO) - CO.w / 2, CO.y, CO.w, CO.h, x.v, cls(k, x), 3.8));
  const idxs = n => AD.range(0, n - 1).map(k => T('ix' + k, K.cellX(n, k, CO) - CO.w / 2, CO.y + CO.h + .6, CO.w, 4, String(k + 1), 'lb', 2.5));

  AD.module('sort', {
    id: 'quick', title: 'QuickSort', sub: 'Pivot, in-place partition with two pointers, best vs. worst case, why it is still popular',
    glyph: 'p', shape: 'burst', tags: ['partition invariant', 'Θ(n²) worst'],
    steps: [
      {
        t: 'MergeSort backwards: split cleverly, combine for free', mile: 'Idea',
        b: `<p>MergeSort splits blindly and works hard when merging. QuickSort works hard when <b>splitting</b>: choose a <b>pivot</b> $p$, move everything $≤ p$ to its left and everything $&gt; p$ to its right. Now $p$ is at its final position $k$, and the two sides are sorted independently. No merge needed!</p>
            <p>The script always takes the <b>last</b> element as pivot: $p ← A[r]$.</p>`,
        st: { split: false }, ctl: [{ act: 'Partition around 4', fn: s => { s.split = !s.split; } }],
        v: s => {
          const a = s.split ? PF[PF.length - 1].a : ids;
          return [...tiles(a, (k, x) => s.split ? (x.v === 4 ? 'okS' : x.v < 4 ? 'blue' : 'pur') : (k === 8 ? 'warnS' : '')), ...idxs(9),
            T('l1', 10, 38, 36, 7, s.split ? '≤ p: sort recursively' : '', 'blue pill', 2.8), T('l2', 54, 38, 36, 7, s.split ? '> p: sort recursively' : '', 'pur pill', 2.8)].filter(t => t.t !== '' || t.k.startsWith('q') || t.k.startsWith('ix'));
        },
        lad: () => ({ title: 'QuickSort(A, ℓ, r)', lines: ['if ℓ < r then', '    k ← Aufteilen(A, ℓ, r)', '    QuickSort(A, ℓ, k − 1)', '    QuickSort(A, k + 1, r)'], hl: [1] }),
      },
      {
        t: 'Aufteilen (partition) in place, step by step', mile: 'Partition',
        b: `<p>Pointer $i$ walks right <b>while</b> $A[i] ≤ p$; pointer $j$ walks left <b>while</b> $A[j] &gt; p$. Both stop at an element on the wrong side; if $i &lt; j$ swap them. When they meet, swap $A[i]$ with the pivot.</p>
            <div class="box def"><span class="bt">Invariant</span>$A[ℓ..i−1] ≤ p$ (blue) and $A[j+1..r−1] &gt; p$ (purple). It shows that the final position $k = i$ is correct.</div>`,
        st: { f: 0 }, sim: { n: PF.length, ms: 900 },
        v: s => {
          const F = PF[s.f];
          const out = [...tiles(F.a, (k, x) => {
            const pos = k + 1;
            if (F.done && pos === F.i) return 'okS';
            if (F.sw && F.sw.includes(pos)) return 'warnS';
            if (pos === F.r) return 'warn';
            if (pos < F.i) return 'blue';
            if (pos > F.j && pos < F.r) return 'pur';
            return '';
          }), ...idxs(9)];
          out.push(K.ptr('pi', K.cellX(9, Math.min(F.i, 9) - 1, CO), 9.5, 'i', 'blueS'));
          out.push(K.ptr('pj', K.cellX(9, Math.max(F.j, 1) - 1, CO), F.i === F.j ? 4 : 9.5, 'j', 'purS'));
          out.push(T('pp', 80, 2, 16, 6, 'p = ' + F.p, 'warnS pill', 3));
          out.push(T('msg', 6, 38, 88, 8, F.msg, F.done ? 'okS' : 'panel', 3));
          return out;
        },
        tok: s => { const F = PF[s.f]; return { title: 'Invariant', toks: [['A[ℓ..' + (F.i - 1) + ']', 'blue'], '≤', ['p = ' + F.p, 'yel'], '<', ['A[' + (F.j + 1) + '..r−1]', 'pur']] }; },
        lad: s => ({ title: 'Aufteilen(A, ℓ, r)', lines: ['i ← ℓ;  j ← r − 1;  p ← A[r]', 'repeat: while i < r and A[i] ≤ p: i ← i + 1', '        while j > ℓ and A[j] > p: j ← j − 1', '        if i < j: swap A[i] ↔ A[j]', 'until i ≥ j;  swap A[i] ↔ A[r];  return i'], hl: PF[s.f].line }),
        check: { type: 'text', q: 'Partition $[2, 8, 7, 1, 3, 5, 6, 4]$ with pivot 4 (script version). Resulting array? (type the 8 numbers in order)', a: ['2 3 1 4 8 5 6 7'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'First $i$ stops at 8 (index 2) and $j$ at 3 (index 5): swap. Next $i$ stops at 7 (index 3) and $j$ at 1 (index 4): swap. Then the pointers cross.', why: 'Swaps give $[2, 3, 7, 1, 8, 5, 6, 4]$ and then $[2, 3, 1, 7, 8, 5, 6, 4]$. Now $i = 4 ≥ j = 3$; swapping $A[4]$ with the pivot gives $[2, 3, 1, 4, 8, 5, 6, 7]$.' },
      },
      {
        t: 'The whole recursion', mile: 'Recursion',
        b: `<p>Every partition fixes one pivot forever (green). The two sides are independent subproblems; ranges of length ≤ 1 are already sorted.</p>
            <p>Correctness follows by strong induction over the range length, just like MergeSort.</p>`,
        st: { f: 0 }, sim: { n: QF.length, ms: 1100 },
        v: s => {
          const F = QF[s.f];
          return [...tiles(F.a, (k, x) => F.fin.has(x.id) ? 'okS' : (F.l && k + 1 >= F.l && k + 1 <= F.r) ? (F.k ? (k + 1 < F.k ? 'blue' : 'pur') : 'hl') : 'dim'), ...idxs(9),
            T('msg', 6, 38, 88, 8, F.msg, F.end ? 'okS' : 'panel', 3),
            T('dep', 6, 50, 40, 6, F.depth != null ? 'recursion depth ' + F.depth : '', 'lb l', 2.6)];
        },
      },
      {
        t: 'Best case vs. worst case', mile: 'Runtime',
        b: `<p>Partition costs $Θ(r − ℓ + 1)$. What matters is <b>where the pivot lands</b>:</p>
            <ul><li>always in the middle: $T(n) ≤ 2T(n/2) + cn$ ⇒ $O(n log n)$,</li><li>always at the edge (e.g. <b>already sorted input</b> with last-element pivot): $T(n) = T(n−1) + cn$ ⇒ $Θ(n^2)$.</li></ul>
            <p>Compare the recursion trees: each bar is one partition call, its width the range size.</p>`,
        st: { c: 'best' }, ctl: [{ k: 'c', l: 'case', o: [['best', 'balanced pivots'], ['worst', 'sorted input']] }],
        v: s => {
          const out = [];
          if (s.c === 'best') {
            for (let l = 0; l < 4; l++) { const g = Math.pow(2, l); for (let q = 0; q < g; q++) out.push(T('b' + l + '_' + q + '_' + (s.c), 8 + q * 84 / g + .3, 4 + l * 9, 84 / g - .6, 7, g < 8 ? String(16 / g) : '', 'hl', 2.4)); }
            out.push(T('res', 14, 46, 72, 9, 'log n levels × n work = Θ(n log n)', 'okS big', 3.2));
          } else {
            for (let l = 0; l < 8; l++) out.push(T('w' + l, 8, 3 + l * 5.3, 84 * (16 - l) / 16, 4.4, String(16 - l), l === 0 ? 'badS' : 'warn', 2.3));
            out.push(T('res', 14, 47, 72, 9, 'n levels: n + (n−1) + … = Θ(n²)', 'badS big', 3.2));
          }
          return out;
        },
        tok: s => ({ title: 'Recurrence', toks: s.c === 'best' ? [['T(n)', 'blue'], '=', ['2T(n/2)', 'pur'], '+', ['cn', 'yel'], '=', ['Θ(n log n)', 'green']] : [['T(n)', 'blue'], '=', ['T(n−1)', 'pur'], '+', ['cn', 'yel'], '=', ['Θ(n²)', 'red']] }),
      },
      {
        t: 'Why QuickSort is still everywhere', mile: 'Verdict',
        b: `<ul><li><b>Random pivot</b>: expected $O(n log n)$ for every input (analysed next semester in <i>Algorithmen und Wahrscheinlichkeit</i>).</li><li><b>In place</b>: partition needs no auxiliary array (only the recursion stack).</li><li>Very fast in practice: sequential memory access, few moves.</li></ul>
            <div class="box warn"><span class="bt">Exam trap</span>Deterministic QuickSort (last element as pivot) is $Θ(n^2)$ in the worst case, and that worst case is the harmless-looking <b>sorted</b> array.</div>`,
        st: {},
        v: () => [
          T('h1', 6, 6, 28, 7, '', 'tx', 3), T('h2', 36, 6, 28, 7, 'MergeSort', 'blue pill', 3), T('h3', 66, 6, 28, 7, 'QuickSort', 'warnS pill', 3),
          ...[['worst case', 'n log n', 'n²'], ['expected', 'n log n', 'n log n (random p)'], ['extra memory', 'Θ(n)', 'O(1) + stack'], ['work happens', 'merging', 'partitioning']].flatMap((r, i) => [
            T('c0' + i, 6, 16 + i * 10, 28, 8, r[0], 'tx r', 2.8), T('c1' + i, 36, 16 + i * 10, 28, 8, r[1], i === 2 ? 'bad' : 'ok', 2.8, i * 100), T('c2' + i, 66, 16 + i * 10, 28, 8, r[2], i === 0 ? 'bad' : 'ok', 2.8, i * 100 + 50)]),
        ],
      },
    ],
    recap: [
      { type: 'mc', q: 'Which pivot does the script\'s QuickSort use?', o: ['The last element $A[r]$', 'The first element $A[ℓ]$', 'The median', 'A random element'], a: 0, why: '$p ← A[r]$. That is why sorted input is the worst case.' },
      { type: 'mc', q: 'Worst-case runtime of deterministic QuickSort and a worst-case input?', o: ['$Θ(n^2)$, e.g. an already sorted array', '$Θ(n log n)$, no bad input exists', '$Θ(n^2)$, only for arrays with duplicates', '$Θ(n)$, sorted array'], a: 0, why: 'The pivot always lands at the edge: $T(n) = T(n−1) + cn$.' },
      { type: 'mc', q: 'The partition invariant (before the final swap) states …', o: ['$A[ℓ..i−1] ≤ p$ and $A[j+1..r−1] &gt; p$', '$A[ℓ..i] &gt; p$', 'the left part is sorted', '$i = j$ throughout'], a: 0, why: 'This is exactly what makes $k = i$ the correct pivot position.' },
      { type: 'text', q: 'Partition $[5, 1, 4, 2, 3]$ around $p = 3$ (script version). Resulting array?', a: ['2 1 3 5 4', '21354'], norm: s => s.replace(/[^0-9]/g, ''), hint: '$i$ stops at 5 (index 1), $j$ stops at 2 (index 4): swap. Then $i$ stops at 4 (index 3), $j$ at 1 (index 2): crossed.', why: '$[2, 1, 4, 5, 3]$ after the swap, then pivot swap with $A[3]$: $[2, 1, 3, 5, 4]$.' },
      { type: 'multi', q: 'Select all true statements about QuickSort vs. MergeSort.', o: ['QuickSort sorts in place (apart from the recursion)', 'MergeSort needs $Θ(n)$ extra memory', 'MergeSort is $Θ(n log n)$ in the worst case', 'QuickSort is $Θ(n log n)$ in the worst case'], a: [0, 1, 2], why: 'Only randomised QuickSort achieves $O(n log n)$, and only in expectation.' },
    ],
  });
})();
