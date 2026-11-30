(function () {
  const { T, K } = AD;
  const A = [4, 7, 1, 9, 3, 6];
  const n = A.length;
  const CO = { y: 14, w: 10, h: 10, gap: 1.4, idx: true };
  const B = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
  const BF = []; { let l = 1, r = 10; const b = 23; BF.push({ l, r }); while (l <= r) { const m = Math.floor((l + r) / 2); if (B[m - 1] === b) { BF.push({ l, r, m, found: true }); break; } if (b < B[m - 1]) r = m - 1; else l = m + 1; BF.push({ l, r, m }); } }

  AD.module('ind', {
    id: 'loopinv', title: 'Loop Invariants', sub: 'Initialisation, maintenance, termination: induction over the iterations of a loop',
    glyph: '⟳', shape: 'soft', tags: ['correctness', 'exam proofs'],
    steps: [
      {
        t: 'An invariant is true every time the loop condition is checked', mile: 'Definition',
        b: `<p>A <b>loop invariant</b> is a statement $I$ about the variables that holds <b>before every iteration</b> (and after the last one). Proof pattern:</p>
            <ul><li><b>Initialisation:</b> $I$ holds before the first iteration.</li><li><b>Maintenance:</b> if $I$ holds before an iteration, it holds after it.</li><li><b>Termination:</b> the loop stops, and $I$ + exit condition give the result.</li></ul>
            <p>That is exactly induction over the number of iterations. Example: summing an array. Invariant: <b>before iteration $i$, $s = A[1] + … + A[i−1]$</b>.</p>`,
        st: { f: 0 }, sim: { n: n + 1, ms: 900 },
        v: s => {
          const i = s.f + 1, sum = A.slice(0, s.f).reduce((a, b) => a + b, 0);
          return [
            ...K.cells('a', A, { ...CO, cls: k => k < s.f ? 'okS' : k === s.f ? 'hl' : '' }),
            i <= n ? K.ptr('pi', K.cellX(n, s.f, CO), 7, 'i', 'solid') : null,
            T('sv', 30, 36, 40, 9, 's = ' + sum, 'okS big', 3.8),
            T('inv', 10, 49, 80, 7, i <= n ? `invariant before iteration i = ${i}: s = A[1..${i - 1}] ✓` : 'exit: i = n+1 ⇒ s = A[1..n] = total ✓', i <= n ? 'ok' : 'okS', 2.8),
          ];
        },
        lad: s => ({ title: 'Sum(A)', lines: ['s ← 0;  i ← 1           ▷ Init: s = sum of A[1..0] = 0', 'while i ≤ n do          ▷ I holds here', '    s ← s + A[i]', '    i ← i + 1             ▷ I holds again', 'return s                ▷ i = n+1 ⇒ s = Σ A'], hl: s.f === 0 ? [0] : s.f === n ? [4] : [1, 2, 3] }),
        tok: s => ({ title: 'Invariant I(i)', badge: 'holds ✓', toks: [['s', 'blue'], '=', ['A[1] + … + A[i−1]', 'green']] }),
      },
      {
        t: 'Maximum scan: m = max(A[1..i])', mile: 'Max',
        b: `<p>Loop: $m ← A[1]$; for $i = 2 … n$: if $A[i] &gt; m$ then $m ← A[i]$.</p>
            <p><b>Invariant</b> (after iteration $i$): $m = max(A[1..i])$.</p>
            <ul><li>Init ($i = 1$): $m = A[1] = max(A[1..1])$ ✓</li><li>Maintenance: $max(A[1..i]) = max(max(A[1..i−1]), A[i]) = max(m, A[i])$, which is what the update computes ✓</li><li>Termination: after $i = n$, $m = max(A[1..n])$ ✓</li></ul>`,
        st: { f: 0 }, sim: { n: n, ms: 900 },
        v: s => {
          const m = Math.max(...A.slice(0, s.f + 1)), mi = A.indexOf(m);
          return [
            ...K.cells('a', A, { ...CO, cls: k => k === mi ? 'warnS' : k <= s.f ? 'ok' : 'dim' }),
            K.ptr('pi', K.cellX(n, s.f, CO), 7, 'i', 'solid'),
            T('mv', 30, 36, 40, 9, 'm = ' + m, 'warnS big', 3.8),
            T('inv', 10, 49, 80, 7, `m = max(A[1..${s.f + 1}]) ✓`, 'ok', 2.9),
          ];
        },
        tok: s => ({ title: 'Maintenance', toks: [['max(A[1..i])', 'green'], '=', 'max(', ['max(A[1..i−1])', 'blue'], ',', ['A[i]', 'yel'], ')'] }),
      },
      {
        t: 'Binary search: the target never leaves [ℓ, r]', mile: 'Binary search',
        b: `<p><b>Invariant:</b> if $b$ occurs in $A$, then it occurs in $A[ℓ..r]$.</p>
            <ul><li>Init: $[ℓ, r] = [1, n]$ is the whole array ✓</li><li>Maintenance: if $b &lt; A[m]$, sortedness implies $b$ is not in $A[m..r]$, so it is in $A[ℓ..m−1]$ ✓ (symmetric for $&gt;$)</li><li>Termination: $r − ℓ$ shrinks every round; when $ℓ &gt; r$ the range is empty, so by the invariant $b ∉ A$ ✓</li></ul>`,
        st: { f: 0 }, sim: { n: BF.length, ms: 1000 },
        v: s => {
          const F = BF[s.f];
          return [
            ...K.cells('b', B, { y: 16, w: 7.6, h: 8.6, gap: 1, idx: true, cls: k => F.found && k + 1 === F.m ? 'okS' : k + 1 >= F.l && k + 1 <= F.r ? 'hl' : 'dim' }),
            K.ptr('pl', K.cellX(10, F.l - 1, { w: 7.6, gap: 1 }), 9, 'ℓ', 'blueS'),
            K.ptr('pr', K.cellX(10, F.r - 1, { w: 7.6, gap: 1 }), F.l === F.r ? 3.5 : 9, 'r', 'purS'),
            T('inv', 8, 38, 84, 8, F.found ? 'found inside [ℓ, r], as the invariant promised' : `23 ∈ A ⇒ 23 ∈ A[${F.l}..${F.r}] ✓   (size ${F.r - F.l + 1})`, F.found ? 'okS' : 'ok', 2.9),
          ];
        },
        tok: s => ({ title: 'Variant (termination)', toks: [['r − ℓ', 'pur'], '=', [String(BF[s.f].r - BF[s.f].l), 'yel'], '↘'] }),
      },
      {
        t: 'Strong enough? The invariant must imply the goal', mile: 'Choosing I',
        b: `<p>"$s ≥ 0$" is also invariant for summing non-negative numbers, but useless: at the end it does not tell you $s$ is the sum. A good invariant is <b>strong enough</b> that</p>
            <p style="text-align:center"><b>invariant ∧ exit condition ⇒ postcondition</b>.</p>
            <p>Typical recipe: generalise the postcondition with the loop variable ("the goal, restricted to the part processed so far").</p>`,
        st: { pick: 'good' }, ctl: [{ k: 'pick', l: 'candidate', o: [['weak', 's ≥ 0'], ['good', 's = Σ A[1..i−1]'], ['wrong', 's = Σ A[1..i]']] }],
        v: s => {
          const r = { weak: ['true before every iteration ✓', 'at exit: s ≥ 0 … but which value? ✗', 'too weak'], good: ['true before every iteration ✓', 'at exit (i = n+1): s = Σ A[1..n] ✓', 'perfect'], wrong: ['false at init: s = 0 ≠ A[1] ✗', '—', 'not an invariant'] }[s.pick];
          return [
            T('c1', 8, 8, 84, 9, r[0], /✗/.test(r[0]) ? 'bad' : 'ok', 3),
            T('c2', 8, 21, 84, 9, r[1], /✗/.test(r[1]) ? 'bad' : r[1] === '—' ? 'ghost' : 'ok', 3),
            T('v', 30, 38, 40, 10, r[2], s.pick === 'good' ? 'okS big' : 'badS big', 3.4),
          ];
        },
        check: { type: 'mc', q: 'Loop: <code>p ← 1; for i ← 1..n: p ← p·x</code>. Which invariant (before iteration $i$) proves $p = x^{n}$ at the end?', o: ['$p = x^{i−1}$', '$p ≥ 1$', '$p = x^{i}$', '$p = x^{n}$'], a: 0, hint: 'It must hold at the very start where $p = 1$ and $i = 1$.', why: 'Init: $x^{0} = 1$ ✓. Exit with $i = n+1$: $p = x^{n}$.' },
      },
      {
        t: 'Termination: find a quantity that decreases', mile: 'Termination',
        b: `<p>Correctness needs the loop to <b>stop</b>. Show a non-negative integer quantity (a <i>variant</i>) that strictly decreases each iteration:</p>
            <ul><li>for-loops: $n − i$,</li><li>binary search: $r − ℓ + 1$ (size of the range),</li><li>partition: $j − i$,</li><li>Euclid's gcd: the second argument.</li></ul>
            <p>A strictly decreasing natural number can only decrease finitely often.</p>`,
        st: { f: 0 }, sim: { n: 6, ms: 700 },
        v: s => [
          ...[10, 5, 2, 1, 0].map((v, i) => T('v' + i, 10 + i * 17, 46 - v * 3.4 - 4, 12, v * 3.4 + 4, String(v), 'bar ' + (i <= s.f ? (v === 0 ? 'okS' : 'solid') : 'faint'), 3)),
          T('cap', 10, 52, 80, 6, s.f >= 4 ? 'range is empty ⇒ loop ends' : 'r − ℓ + 1 shrinks every round', 'lb', 2.8),
        ],
      },
    ],
    recap: [
      { type: 'order', q: 'The three parts of a loop-invariant proof, in order:', items: ['Initialisation', 'Maintenance', 'Termination'], a: ['Initialisation', 'Maintenance', 'Termination'], why: 'Exactly like base case, induction step, conclusion.' },
      { type: 'mc', q: 'Which statement is an invariant of binary search?', o: ['If $b ∈ A$ then $b ∈ A[ℓ..r]$', '$A[ℓ..r]$ contains $b$', '$ℓ ≤ r$', '$m = ⌊n/2⌋$'], a: 0, hint: 'It must also hold when $b$ is absent.', why: 'The "if" makes it true also for absent $b$; $ℓ ≤ r$ fails at termination.' },
      { type: 'mc', q: 'Loop <code>m ← A[1]; for i ← 2..n: m ← max(m, A[i])</code>. Invariant after iteration $i$?', o: ['$m = max(A[1..i])$', '$m = A[i]$', '$m ≥ A[1]$ only', '$A$ is sorted'], a: 0, why: 'This is what lets you conclude $m = max(A[1..n])$.' },
      { type: 'mc', q: 'What does the termination part of the proof show?', o: ['The loop stops and invariant + exit condition imply the desired result', 'The invariant holds initially', 'The loop body is $O(1)$', 'The invariant is false at the end'], a: 0, why: 'You need both: the loop stops, and the final state is correct.' },
    ],
  });
})();
