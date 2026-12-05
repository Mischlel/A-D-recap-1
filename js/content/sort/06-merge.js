(function () {
  const { T, K } = AD;
  const A = [38, 27, 43, 3, 9, 82, 10, 19];
  // frames of the divide / merge morph
  const sortedGroups = g => { const out = []; for (let i = 0; i < 8; i += 8 / g) out.push(A.slice(i, i + 8 / g).slice().sort((a, b) => a - b)); return out; };
  const rawGroups = g => { const out = []; for (let i = 0; i < 8; i += 8 / g) out.push(A.slice(i, i + 8 / g)); return out; };
  const TREE = [
    { g: rawGroups(1), y: 6, msg: 'unsorted input, n = 8' },
    { g: rawGroups(2), y: 17, msg: 'divide: two halves of size 4' },
    { g: rawGroups(4), y: 28, msg: 'divide again: size 2' },
    { g: rawGroups(8), y: 39, msg: 'size 1: trivially sorted (base case)' },
    { g: sortedGroups(4), y: 28, msg: 'merge pairs', m: 1 },
    { g: sortedGroups(2), y: 17, msg: 'merge into sorted quadruples', m: 1 },
    { g: sortedGroups(1), y: 6, msg: 'final merge: sorted!', m: 1, end: 1 },
  ];
  function treeTiles(F) {
    const G = F.g.length, w = 8, gap = 1, gg = [0, 0, 6, 0, 3.4, 0, 0, 0, 2.2][G] || 0;
    const total = 8 * w + 7 * gap + (G - 1) * gg, x0 = 50 - total / 2;
    const out = []; let idx = 0;
    F.g.forEach((grp, gi) => grp.forEach(v => { out.push(T('m' + v, x0 + idx * (w + gap) + gi * gg, F.y, w, 8, v, F.end ? 'okS' : F.m ? 'hl' : '', 3.4)); idx++; }));
    return out;
  }
  // merge trace
  const L = [3, 27, 38, 43], R = [9, 10, 19, 82];
  const MF = []; {
    let i = 0, j = 0; const B = []; let cmp = 0;
    MF.push({ i, j, B: [...B], cmp, msg: 'pointers at the start of both halves' });
    while (i < 4 && j < 4) { cmp++; if (L[i] <= R[j]) { B.push(L[i]); MF.push({ i: i + 1, j, B: [...B], cmp, msg: `${L[i]} ≤ ${R[j]}: take ${L[i]} from the left`, side: 'L' }); i++; } else { B.push(R[j]); MF.push({ i, j: j + 1, B: [...B], cmp, msg: `${L[i]} > ${R[j]}: take ${R[j]} from the right`, side: 'R' }); j++; } }
    while (i < 4) { B.push(L[i]); i++; MF.push({ i, j, B: [...B], cmp, msg: 'right half empty: copy the rest of the left' }); }
    while (j < 4) { B.push(R[j]); j++; MF.push({ i, j, B: [...B], cmp, msg: 'left half empty: copy the rest of the right' }); }
    MF.push({ i, j, B: [...B], cmp, msg: `copy B back into A[ℓ..r]. ${cmp} comparisons for 8 elements`, back: true });
  }

  AD.module('sort', {
    id: 'merge', title: 'MergeSort', sub: 'Divide, conquer, merge: the two-pointer merge, cost per level, T(n) = dn log n + cn',
    glyph: '⋔', shape: 'clover', tags: ['divide & conquer', 'recurrence'],
    steps: [
      {
        t: 'Divide until trivial, then merge back up', mile: 'Big picture',
        b: `<p><b>MergeSort(A, ℓ, r)</b>: if the range has more than one element, split at $m = ⌊(ℓ+r)/2⌋$, sort both halves recursively, then <b>merge</b> the two sorted halves.</p>
            <p>All the real work happens while merging. Play it and follow single numbers: they slide into place level by level.</p>`,
        st: { f: 0 }, sim: { n: TREE.length, ms: 1300 },
        v: s => {
          const F = TREE[s.f];
          return [...treeTiles(F), T('msg', 10, 52, 80, 7, F.msg, F.end ? 'okS' : 'panel', 3),
            ...[0, 1, 2, 3].map(l => T('lv' + l, 1, 6 + l * 11, 9, 8, 'lvl ' + l, 'lb', 2.4))];
        },
        lad: s => ({ title: 'MergeSort(A, ℓ, r)', lines: ['if ℓ < r then', '    m ← ⌊(ℓ + r)/2⌋', '    MergeSort(A, ℓ, m)', '    MergeSort(A, m+1, r)', '    Merge(A, ℓ, m, r)'], hl: s.f === 0 ? [0] : s.f <= 3 ? [1, 2, 3] : [4] }),
      },
      {
        t: 'Merge: two pointers, one comparison per element', mile: 'Merge',
        b: `<p>Both halves are sorted. Pointer $i$ starts at $A[ℓ]$, $j$ at $A[m+1]$. Repeatedly compare $A[i]$ with $A[j]$, copy the <b>smaller</b> into the auxiliary array $B$ and advance that pointer.</p>
            <p>When one half runs out, copy the rest of the other. Finally copy $B$ back to $A[ℓ..r]$. At most $n − 1$ comparisons for $n$ elements.</p>`,
        st: { f: 0 }, sim: { n: MF.length, ms: 900 },
        v: s => {
          const F = MF[s.f], out = [];
          const used = new Set(F.B);
          L.forEach((v, k) => { out.push(T('ls' + k, 6 + k * 10, 8, 9, 8, '', 'ghost', 3)); if (!used.has(v)) out.push(T('m' + v, 6 + k * 10, 8, 9, 8, v, k === F.i ? 'blueS' : 'blue', 3.4)); });
          R.forEach((v, k) => { out.push(T('rs' + k, 54 + k * 10, 8, 9, 8, '', 'ghost', 3)); if (!used.has(v)) out.push(T('m' + v, 54 + k * 10, 8, 9, 8, v, k === F.j ? 'purS' : 'pur', 3.4)); });
          if (F.i < 4) out.push(K.ptr('pi', 6 + F.i * 10 + 4.5, 18, 'i', 'blueS'));
          if (F.j < 4) out.push(K.ptr('pj', 54 + F.j * 10 + 4.5, 18, 'j', 'purS'));
          out.push(T('Bl', 2, 31, 6, 8, 'B', 'lb', 3.2));
          for (let k = 0; k < 8; k++) out.push(T('bs' + k, 9 + k * 10.2, 31, 9, 8, '', 'ghost', 3));
          F.B.forEach((v, k) => out.push(T('m' + v, 9 + k * 10.2, 31, 9, 8, v, F.back ? 'okS' : (L.includes(v) ? 'blue' : 'pur'), 3.4)));
          out.push(T('msg', 6, 46, 88, 8, F.msg, F.back ? 'ok' : 'panel', 2.9));
          return out;
        },
        tok: s => ({ title: 'Comparisons', toks: [['cmp = ' + MF[s.f].cmp, 'blue'], '≤', ['n − 1 = 7', 'pur']] }),
        lad: s => ({ title: 'Merge(A, ℓ, m, r)', lines: ['i ← ℓ;  j ← m+1;  k ← 1', 'while i ≤ m and j ≤ r do', '    if A[i] ≤ A[j]: B[k] ← A[i]; i++', '    else: B[k] ← A[j]; j++', '    k++', 'copy the rest of the non-empty half to B', 'copy B back to A[ℓ..r]'], hl: MF[s.f].back ? [6] : MF[s.f].side === 'L' ? [2] : MF[s.f].side === 'R' ? [3] : s.f === 0 ? [0] : [5] }),
        check: { type: 'mc', q: 'What happens when the left half runs out of elements during Merge?', o: ['The remaining elements of the right half are copied over in order', 'The algorithm compares them with $+∞$ and fails', 'The right half is sorted again', 'Merge restarts from the beginning'], a: 0, why: 'They are already sorted and all larger than everything copied so far.' },
      },
      {
        t: 'Cost per level: ≤ n comparisons, 2n copies', mile: 'Per level',
        b: `<p>On every level of the recursion tree, the merges together touch each of the $n$ elements:</p>
            <ul><li>at most $n$ comparisons (each comparison outputs one element),</li><li>exactly $2n$ copy operations: every element goes into $B$ and back to $A$.</li></ul>
            <p>For $n = 2^{k}$ there are $k + 1 = log_2 n + 1$ levels (top level to leaves), so the total is $O(n log n)$ comparisons and copies.</p>`,
        st: { k: 3 }, ctl: [{ k: 'k', l: '$n = 2^k$, $k =$', o: [2, 3, 4] }],
        v: s => {
          const N = Math.pow(2, s.k), out = [];
          for (let l = 0; l <= s.k; l++) {
            const g = Math.pow(2, l), w = 60 / g;
            for (let q = 0; q < g; q++) out.push(T('g' + l + '_' + q, 6 + q * (60 / g) + .4, 5 + l * (44 / (s.k + 1)), Math.max(.8, w - .8), Math.min(7, 40 / (s.k + 1)), g <= 8 ? String(N / g) : '', l === s.k ? 'blue' : 'hl', 2.4));
            out.push(T('c' + l, 70, 5 + l * (44 / (s.k + 1)), 26, Math.min(7, 40 / (s.k + 1)), l === s.k ? 'leaves: no merge' : `≤ ${N} cmp · ${2 * N} copies`, 'pill', 2.4));
          }
          out.push(T('tot', 10, 53, 80, 7, `${s.k + 1} levels = log₂ ${N} + 1`, 'solid pill', 3));
          return out;
        },
        tok: s => ({ title: 'Totals', toks: [['comparisons', ''], '≤', ['n·log₂ n', 'blue'], ['copies', ''], '=', ['2n·log₂ n', 'yel']] }),
      },
      {
        t: 'Solving T(n) ≤ 2T(n/2) + dn exactly', mile: 'Recurrence',
        b: `<p>With $T(1) = c$ and $n = 2^{k}$, unroll the recurrence. The merges contribute $dn$ per level for $log_2 n$ levels, and the $n$ leaves contribute $c$ each:</p>
            <div class="box thm"><span class="bt">Closed form</span>$T(n) = dn·log_2 n + c·n$ ⇒ $T(n) = Θ(n log n)$ (proof by induction: insert the formula on the right side).</div>`,
        st: { f: 0 }, sim: { n: 4, ms: 1300 },
        v: s => [
          T('r0', 10, 6, 80, 8, 'T(n) = 2T(n/2) + dn', s.f === 0 ? 'solid' : 'hl', 3.4),
          T('r1', 10, 17, 80, 8, '= 4T(n/4) + 2dn', s.f === 1 ? 'solid' : s.f > 1 ? 'hl' : 'faint', 3.4),
          T('r2', 10, 28, 80, 8, '= 2^{i}·T(n/2^{i}) + i·dn', s.f === 2 ? 'solid' : s.f > 2 ? 'hl' : 'faint', 3.4),
          T('r3', 10, 39, 80, 8, 'i = log₂ n:  = n·c + dn·log₂ n', s.f === 3 ? 'okS' : 'faint', 3.4),
        ],
        lad: () => ({ mode: 'deriv', title: 'Induction check', lines: [['T(1) = c = d·1·0 + c·1', 'base ✓'], ['T(2n) = 2T(n) + 2dn', 'recurrence'], ['= 2(dn log n + cn) + 2dn', 'hypothesis'], ['= d(2n)log(2n) + c(2n)', '✓ since log 2n = log n + 1']] }),
        tok: () => ({ title: 'Leaf term', toks: [['n', 'blue'], 'leaves ×', ['c', 'pur'], '=', ['c·n', 'green']] }),
      },
      {
        t: 'The price: Θ(n) extra memory', mile: 'Not in place',
        b: `<p>Merge writes into the auxiliary array $B$ of length $r − ℓ + 1$. At the top level that is $n$ cells, so MergeSort is <b>not in-place</b>: it needs $Θ(n)$ additional memory (Bubble, Selection, Insertion, Heap need $O(1)$).</p>
            <p>In exchange: $Θ(n log n)$ in the <b>worst case</b>, good memory locality, and it is stable.</p>`,
        st: {},
        v: () => [
          T('al', 4, 10, 8, 9, 'A', 'lb', 3.4), ...K.cells('a', [3, 9, 10, 19, 27, 38, 43, 82], { x: 12, y: 10, w: 9, h: 9, gap: 1.4, cls: () => 'blue' }),
          T('bl', 4, 28, 8, 9, 'B', 'lb', 3.4), ...K.cells('bb', ['', '', '', '', '', '', '', ''], { x: 12, y: 28, w: 9, h: 9, gap: 1.4, cls: () => 'warn' }),
          T('mem', 12, 45, 80, 9, '+ n extra cells ⇒ Θ(n) memory', 'badS big', 3.4),
        ],
      },
    ],
    recap: [
      { type: 'mc', q: 'Per level of the MergeSort recursion tree ($n = 2^{k}$), comparisons and copies are bounded by …', o: ['at most $n$ comparisons and exactly $2n$ copies', 'exactly $n log n$ comparisons and $n$ copies', 'at most $n/2$ comparisons and $n$ copies', 'at most $2n$ comparisons and $n$ copies'], a: 0, hint: 'Every element is moved into $B$ and back.', why: 'Each comparison places one element; copying into $B$ and back is $2n$.' },
      { type: 'text', q: '$T(n) ≤ 2T(n/2) + dn$, $T(1) = c$, $n = 2^{k}$. Then $T(n) = dn log_2 n +$ ___ $·n$.', a: ['c'], hint: 'What do the $n$ leaves cost?', why: '$n$ leaves times $c$.' },
      { type: 'text', q: 'For $n = 2^{k}$ the recursion tree has exactly ___ $+ 1$ levels. (answer in terms of $k$ or $n$)', a: ['k', 'log2n', 'log2(n)', 'log₂n', 'logn'], why: 'Halving $k$ times reaches size 1; plus the top level gives $k + 1$.' },
      { type: 'mc', q: 'Why is MergeSort not in-place?', o: ['Merge uses an auxiliary array $B$, $Θ(n)$ extra memory', 'The recursion depth is $Θ(n)$', 'It swaps neighbours only', 'It needs a heap'], a: 0, why: 'Recursion depth is only $log n$; the auxiliary array is the problem.' },
      { type: 'num', q: 'How many comparisons does merging $[1, 2, 3]$ with $[4, 5, 6]$ need?', a: 3, hint: 'Count until one half is empty; the rest is copied without comparing.', why: '1 vs 4, 2 vs 4, 3 vs 4; then the left half is empty: 3 comparisons.' },
    ],
  });
})();
