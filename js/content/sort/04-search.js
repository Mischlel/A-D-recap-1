(function () {
  const { T, K } = AD;
  const A = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
  const n = A.length;
  const CO = { y: 18, w: 7.6, h: 8.6, gap: 1, idx: true };
  function trace(b) {
    const fr = []; let l = 1, r = n;
    fr.push({ l, r, m: null, msg: `start: ℓ = 1, r = ${n}` });
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      if (A[m - 1] === b) { fr.push({ l, r, m, found: true, msg: `m = ⌊(${l}+${r})/2⌋ = ${m}: A[${m}] = ${b}. Found!` }); return fr; }
      if (b < A[m - 1]) { fr.push({ l, r, m, msg: `m = ${m}: ${b} < A[${m}] = ${A[m - 1]} ⇒ r ← ${m - 1}` }); r = m - 1; }
      else { fr.push({ l, r, m, msg: `m = ${m}: ${b} > A[${m}] = ${A[m - 1]} ⇒ ℓ ← ${m + 1}` }); l = m + 1; }
      fr.push({ l, r, m: null, msg: `new range ℓ = ${l}, r = ${r}` });
    }
    fr.push({ l, r, m: null, miss: true, msg: `ℓ = ${l} > r = ${r}: not found. Insert at position ℓ = ${l}.` });
    return fr;
  }
  const TR = { 23: trace(23), 72: trace(72), 20: trace(20), 2: trace(2) };
  const LIN = [31, 7, 18, 4, 25, 12, 9, 40];
  const dtree = {
    id: 'r', t: 'b=A[3]?', box: 1, w: 11, ch: [
      { id: 'l3', t: '3', c: 'okS' },
      {
        id: 'q1', t: 'b &lt; A[3]?', box: 1, w: 11, ch: [
          { id: 'q2', t: 'b=A[1]?', box: 1, w: 11, ch: [{ id: 'l1', t: '1', c: 'okS' }, { id: 'q3', t: 'b=A[2]?', box: 1, w: 11, ch: [{ id: 'l2', t: '2', c: 'okS' }, { id: 'n1', t: '✗', c: 'bad' }] }] },
          { id: 'q4', t: 'b=A[5]?', box: 1, w: 11, ch: [{ id: 'l5', t: '5', c: 'okS' }, { id: 'q5', t: 'b &lt; A[5]?', box: 1, w: 11, ch: [{ id: 'q6', t: 'b=A[4]?', box: 1, w: 11, ch: [{ id: 'l4', t: '4', c: 'okS' }, { id: 'n2', t: '✗', c: 'bad' }] }, { id: 'q7', t: 'b=A[6]?', box: 1, w: 11, ch: [{ id: 'l6', t: '6', c: 'okS' }, { id: 'n3', t: '✗', c: 'bad' }] }] }] },
        ],
      },
    ],
  };

  AD.module('sort', {
    id: 'search', title: 'Searching', sub: 'Linear search, binary search step by step, insertion point, and the Ω(log n) lower bound',
    glyph: 'ℓmr', shape: 'gem', tags: ['script ch. 2', 'trace it'],
    steps: [
      {
        t: 'Unsorted: you must look at everything', mile: 'Linear',
        b: `<p>In an unsorted array, comparing $b$ with $A[k]$ tells you nothing about the other cells. Linear search checks one by one: worst case $n$ comparisons.</p>
            <p>And no algorithm can do better: if fewer than $n$ cells were inspected, the unseen cell could be $b$ and the algorithm could not decide. Searching $b = 40$:</p>`,
        st: { f: 0 }, sim: { n: 9, ms: 450 },
        v: s => [
          ...K.cells('u', LIN, { ...CO, cls: (i, x) => i < s.f ? (x === 40 ? 'okS' : 'dim') : i === s.f ? 'hl' : '' }),
          T('b', 40, 4, 20, 8, 'b = 40', 'solid pill', 3.4),
          T('cnt', 26, 38, 48, 10, `comparisons: ${Math.min(s.f, 8)}`, s.f >= 8 ? 'okS big' : 'hl big', 3.6),
          T('ex', 10, 52, 80, 6, s.f >= 8 ? 'found in the very last cell: n comparisons' : '…', 'lb', 2.8),
        ],
        lad: s => ({ title: 'Linear search', lines: ['for i ← 1 … n do', '    if A[i] = b: return i', 'return "not found"'], hl: s.f < 8 ? [0, 1] : [1] }),
        check: { type: 'mc', q: 'Why does every comparison-based search on an <b>unsorted</b> array need $n$ comparisons in the worst case?', o: ['An unexamined element could be $b$, so the algorithm cannot conclude', 'It must sort the array first', 'It must check all $n!$ permutations', 'The decision tree needs $2^{n}$ leaves'], a: 0, why: 'Adversary argument: whatever cell you skip, the adversary puts $b$ there.' },
      },
      {
        t: 'Binary search: halve the range each time', mile: 'Binary',
        b: `<p>On a <b>sorted</b> array, one comparison with the middle element rules out half of the candidates.</p>
            <p>Keep a range $[ℓ, r]$, compute $m = ⌊(ℓ + r)/2⌋$, compare, and continue in the half that can still contain $b$. Choose a target and play the trace.</p>`,
        st: { b: 23, f: 0 }, ctl: [{ k: 'b', l: 'search b =', o: [23, 72, 2], fn: s => { s.f = 0; } }], sim: { n: s => TR[s.b].length, ms: 1000 },
        v: s => {
          const F = TR[s.b][s.f];
          const out = [...K.cells('a', A, { ...CO, cls: i => { const p = i + 1; if (F.m === p) return F.found ? 'okS' : 'solid'; return p >= F.l && p <= F.r ? 'hl' : 'dim'; } })];
          out.push(K.ptr('pl', K.cellX(n, Math.min(F.l, n) - 1, CO), 11, 'ℓ', 'blueS'));
          out.push(K.ptr('pr', K.cellX(n, Math.max(F.r, 1) - 1, CO), 11.6 + (F.l === F.r ? -5.5 : 0), 'r', 'purS'));
          if (F.m) out.push(K.ptr('pm', K.cellX(n, F.m - 1, CO), 33, 'm', F.found ? 'okS' : 'warnS'));
          out.push(T('msg', 6, 42, 88, 9, F.msg, F.found ? 'ok wr' : 'panel wr', 2.9));
          out.push(T('bb', 2, 2, 18, 6, 'b = ' + s.b, 'solid pill', 3));
          return out;
        },
        lad: s => {
          const F = TR[s.b][s.f];
          return { title: 'Binary-Search(A, b)', lines: ['ℓ ← 1;  r ← n', 'while ℓ ≤ r do', '    m ← ⌊(ℓ + r)/2⌋', '    if A[m] = b: return m', '    else if b < A[m]: r ← m − 1', '    else: ℓ ← m + 1', 'return "not found"'], hl: F.found ? [3] : F.m ? (s.b < A[F.m - 1] ? [2, 4] : [2, 5]) : s.f === 0 ? [0] : [1] };
        },
        tok: s => { const ms = TR[s.b].slice(0, s.f + 1).filter(x => x.m).map(x => x.m); return { title: 'Midpoints evaluated', toks: ms.length ? ms.map((m, i) => [String(m), i === ms.length - 1 ? 'yel' : 'blue']) : [['—', '']] }; },
        check: { type: 'text', q: 'Search $b = 72$. Which midpoints $m$ are evaluated? (e.g. <code>5 8 6</code>)', a: ['5 8 9', '589'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'Start with $ℓ = 1$, $r = 10$. After the first comparison $ℓ = 6$.', why: '$m = 5$ (16 < 72, ℓ = 6), $m = 8$ (56 < 72, ℓ = 9), $m = 9$: found.' },
      },
      {
        t: 'Not found: the pointers cross at the insertion point', mile: 'Insert pos',
        b: `<p>When $b$ is missing the loop ends with $ℓ = r + 1$: the pointers have <b>crossed</b>. All of $A[1..r]$ are $&lt; b$ and all of $A[ℓ..n]$ are $&gt; b$.</p>
            <p>So $ℓ$ is exactly the index where $b$ must be inserted to keep $A$ sorted (script 2.2.2 "Einsortierung"). Search $b = 20$:</p>`,
        st: { f: 0 }, sim: { n: TR[20].length, ms: 1000 },
        v: s => {
          const F = TR[20][s.f], fin = F.miss;
          const out = [...K.cells('a', A, { ...CO, cls: i => { const p = i + 1; if (F.m === p) return 'solid'; if (fin) return p <= F.r ? 'blue' : 'pur'; return p >= F.l && p <= F.r ? 'hl' : 'dim'; } })];
          out.push(K.ptr('pl', K.cellX(n, Math.min(F.l, n) - 1, CO), 11, 'ℓ', 'blueS'));
          out.push(K.ptr('pr', K.cellX(n, Math.max(F.r, 1) - 1, CO), fin ? 11 : 11.6, 'r', 'purS'));
          if (F.m) out.push(K.ptr('pm', K.cellX(n, F.m - 1, CO), 33, 'm', 'warnS'));
          if (fin) out.push(T('ins', K.cellX(n, F.l - 1, CO) - 6.3, 31.5, 4, 8, '↑', 'tx big', 3.6), T('insb', K.cellX(n, F.l - 1, CO) - 9, 37, 9, 5, '20', 'okS pill', 2.8));
          out.push(T('msg', 6, 44, 88, 9, F.msg, fin ? 'ok wr' : 'panel wr', 2.9));
          return out;
        },
        tok: s => { const F = TR[20][s.f]; return { title: 'Pointers', badge: F.miss ? 'crossed' : '', toks: [['ℓ = ' + F.l, 'blue'], F.miss ? '>' : '≤', ['r = ' + F.r, 'pur']] }; },
      },
      {
        t: 'Runtime: T(n) ≤ T(n/2) + d', mile: 'O(log n)',
        b: `<p>Each round does constant work $d$ and leaves at most $n/2$ candidates. With $T(1) = c$ and $n = 2^{k}$ (proof by induction in the script):</p>
            <div class="box thm"><span class="bt">Result</span>$T(n) ≤ d·log_2 n + c$ ⇒ $T(n) ≤ O(log n)$. At most $⌊log_2 n⌋ + 1$ comparisons with the middle element.</div>
            <p>Slide $n$: a million elements need only about 20 rounds.</p>`,
        st: { k: 4 }, ctl: [{ k: 'k', l: '$n = 2^k$, $k =$', o: [2, 4, 6, 10, 20] }],
        v: s => {
          const N = Math.pow(2, s.k), out = [];
          const show = Math.min(s.k, 10);
          for (let i = 0; i <= show; i++) {
            const w = 84 * Math.pow(.5, i * (10 / Math.max(show, 1)) / (10 / Math.max(show, 1)) * (show === s.k ? 1 : s.k / show));
            out.push(T('r' + i, 8, 4 + i * 4.3, Math.max(1, 84 / Math.pow(2, i * s.k / show)), 3.4, '', i === show ? 'okS' : 'hl', 2));
          }
          out.push(T('lab', 8, 53, 84, 7, `n = ${N.toLocaleString('en')} ⇒ ${s.k} halvings, ${s.k + 1} comparisons`, 'solid pill', 3));
          return out;
        },
        tok: s => ({ title: 'Closed form', toks: [['T(n)', 'blue'], '≤', ['d', 'pur'], '·', ['log₂ n', 'yel'], '+', ['c', 'pur'], '=', ['O(log n)', 'green']] }),
        lad: () => ({ mode: 'deriv', title: 'Induction over k (n = 2^{k})', lines: [['T(1) = c = d·log₂ 1 + c', 'base k = 0'], ['T(2^{k+1}) ≤ T(2^{k}) + d', 'recurrence'], ['≤ d·k + c + d', 'hypothesis'], ['= d·log₂ 2^{k+1} + c', '✓']] }),
      },
      {
        t: 'Lower bound: decision trees', mile: 'Ω(log n)',
        b: `<p>Any comparison-based search is a <b>binary decision tree</b>: inner nodes = comparisons, leaves = answers. Worst-case comparisons = <b>height</b> $h$.</p>
            <p>It needs a leaf for each of the $n$ positions <b>plus</b> one for "not found": at least $n + 1$ nodes. A binary tree of height $h$ has at most $2^{h+1} − 1 &lt; 2^{h+1}$ nodes, so</p>
            <div class="box thm"><span class="bt">Information-theoretic argument</span>$n + 1 &lt; 2^{h+1}$ ⇒ $h &gt; log_2(n+1) − 1$ ⇒ $Ω(log n)$. With $h$ yes/no answers you can only tell $2^{h}$ cases apart. Binary search is optimal.</div>`,
        st: {},
        v: () => [...K.tree('dt', AD.clone(dtree), { x0: 2, x1: 98, y0: 4.5, dy: 9.6, nh: 5.0, fs: 2.2, nw: 5.0 }), T('cap', 2, 56.5, 58, 4.5, 'binary search on n = 6 (script Abb. 2.1)', 'lb l', 2.4)],
        tok: () => ({ title: 'Counting nodes', toks: [['n + 1', 'blue'], '≤', ['#nodes', ''], '<', ['2^{h+1}', 'pur'], '⇒', ['h > log₂(n+1) − 1', 'green']] }),
      },
    ],
    recap: [
      { type: 'text', q: 'Binary search for $b = 23$ in $A = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]$ with $m = ⌊(ℓ + r)/2⌋$. Sequence of midpoints?', a: ['568', '5 8 6'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'First $m = 5$, since $A[5] = 16 &lt; 23$ continue right with $ℓ = 6$.', why: '$m = 5$ (ℓ ← 6), $m = ⌊(6+10)/2⌋ = 8$ (r ← 7), $m = ⌊(6+7)/2⌋ = 6$: found.' },
      { type: 'mc', q: 'After an unsuccessful binary search, which relation holds and where should $b$ be inserted?', o: ['$ℓ = r + 1$; insert at index $ℓ$', '$ℓ = r$; insert at $r$', '$r = ℓ + 1$; insert at $r$', '$ℓ = r − 1$; insert at $ℓ + 1$'], a: 0, hint: 'The loop runs while $ℓ ≤ r$.', why: 'The loop stops exactly when the pointers cross: $ℓ = r + 1$. Everything left of $ℓ$ is smaller than $b$.' },
      { type: 'mc', q: 'Minimum number of leaves of a decision tree for search in a sorted array of $n$ elements?', o: ['$n + 1$', '$n$', '$2^{n}$', '$n!$'], a: 0, why: '$n$ possible positions plus "not found".' },
      { type: 'text', q: 'With $T(1) = c$ and $T(n) ≤ T(n/2) + d$ for $n = 2^{k}$: $T(n) ≤ d·$___$ + c$. Fill the blank.', a: ['log2n', 'log2(n)', 'log₂n', 'log₂(n)', 'k', 'logn', 'log(n)'], hint: 'How many halvings from $n$ to 1?', why: '$log_2 n$ rounds of cost $d$ each, plus the base case $c$.' },
      { type: 'mc', q: 'What is the "information-theoretic argument"?', o: ['$h$ yes/no comparisons can distinguish at most $2^{h}$ outcomes, so $h ≥ log_2(#outcomes)$', 'Information cannot be destroyed, so the array must be copied', 'Each comparison removes one element', 'Sorting must precede searching'], a: 0, why: 'Each comparison yields one bit. To separate $n + 1$ outcomes you need about $log_2(n+1)$ bits.' },
    ],
  });
})();
