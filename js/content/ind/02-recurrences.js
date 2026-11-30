(function () {
  const { T, K } = AD;
  const lines = (p, L, f, o = {}) => L.map((ln, i) => i > f ? null : T(p + i, o.x ?? 6, (o.y ?? 5) + i * (o.dy ?? 9), o.w ?? 88, o.h ?? 7.4, ln[0], 'mathline ' + (i === f ? (ln[1] || 'hl') : (ln[2] || '')), o.fs || 3.1)).filter(Boolean);
  const fib = [0, 1]; for (let i = 2; i <= 14; i++) fib.push(fib[i - 1] + fib[i - 2]);
  const TEL = [
    ['F(n) = F(n−1) + 2', ''],
    ['= F(n−2) + 2 + 2 = F(n−2) + 2·2', 'hl'],
    ['= F(n−i) + i·2', 'hl'],
    ['i = n−2:  = F(2) + 2(n−2) = 2(n−1)', 'okS'],
  ];
  const FIB = [
    ['f_{k+1} = f_{k} + f_{k−1}', ''],
    ['≥ ⅓·1.5^{k} + ⅓·1.5^{k−1}       ← IH for k and k−1', 'warn'],
    ['= ⅓·1.5^{k−1}·(1.5 + 1)', 'hl'],
    ['≥ ⅓·1.5^{k−1}·1.5² = ⅓·1.5^{k+1}  ✓   (2.5 ≥ 2.25)', 'okS'],
  ];

  AD.module('ind', {
    id: 'recur', title: 'Recurrences & Strong Induction', sub: 'Telescoping, guess-and-verify, two base cases for Fibonacci, and the O-inside-induction trap',
    glyph: 'T(k)', shape: 'clover', tags: ['exercise 2.1b', 'runtime proofs'],
    steps: [
      {
        t: 'Telescoping: unroll, spot the pattern, plug in the base', mile: 'Telescoping',
        b: `<p>Lecture example (star search): $F(2) = 2$, $F(n) = F(n−1) + 2$ for $n &gt; 2$. Insert the recurrence into itself until the pattern is visible, then choose $i$ so that you hit the base case.</p>
            <p>Telescoping is how you <b>guess</b> the closed form; an induction proof then <b>verifies</b> it rigorously.</p>`,
        st: { f: 0 }, sim: { n: TEL.length, ms: 1300 },
        v: s => lines('t', TEL, s.f, { y: 8, dy: 11, fs: 3.3 }),
        lad: () => ({ mode: 'deriv', title: 'Verify by induction', lines: [['IA: F(2) = 2 = 2(2−1)', '✓'], ['IH: F(k) = 2(k−1)', 'some k ≥ 2'], ['F(k+1) = F(k) + 2 = 2(k−1) + 2', 'recurrence + IH'], ['= 2k = 2((k+1)−1)', '✓']] }),
        tok: s => ({ title: 'Pattern', toks: [['F(n)', 'blue'], '=', ['F(n−i)', 'pur'], '+', ['2i', 'yel']] }),
      },
      {
        t: 'Strong induction: Fibonacci grows exponentially', mile: 'Strong',
        b: `<p>Exercise 2.1b: $f_0 = 0$, $f_1 = 1$, $f_{n+1} = f_{n} + f_{n−1}$. Claim: $f_{n} ≥ ⅓·1.5^{n}$ for $n ≥ 1$.</p>
            <p>The step for $k+1$ uses <b>two</b> earlier values ($k$ and $k−1$), so the IH assumes the claim for all values up to $k$ (strong induction), and we need <b>two base cases</b>: $f_1 = 1 ≥ 0.5$ and $f_2 = 1 ≥ 0.75$.</p>`,
        st: { f: 0 }, sim: { n: FIB.length, ms: 1400 },
        v: s => [...lines('fb', FIB, s.f, { y: 4, dy: 9.5, fs: 3 }),
          ...AD.range(1, 10).map(n => {
            const a = fib[n], b = Math.pow(1.5, n) / 3, sc = 18 / 60;
            return [T('fa' + n, 4 + (n - 1) * 9.4, 60 - Math.min(18, a * sc), 4, Math.min(18, a * sc), '', 'bar okS', 2), T('fbb' + n, 8.2 + (n - 1) * 9.4, 60 - Math.min(18, b * sc), 4, Math.min(18, b * sc), '', 'bar hl', 2)];
          }).flat()],
        cap: () => 'green: fₙ · yellow: ⅓·1.5ⁿ (n = 1 … 10): the bound stays below',
        tok: () => ({ title: 'Two base cases', toks: [['f₁ = 1 ≥ 0.5', 'green'], ['f₂ = 1 ≥ 0.75', 'green']] }),
        check: { type: 'mc', q: 'Why does this proof need <b>two</b> base cases?', o: ['The step for $k+1$ uses the claim for $k$ and $k−1$', 'Because Fibonacci starts with two numbers', 'Because 1.5 is not an integer', 'It does not, one is enough'], a: 0, why: 'With only $f_1$ checked, the first step $k+1 = 2$ would need $f_0$, where the claim is not proven ($f_0 = 0 &lt; 1/3$).' },
      },
      {
        t: 'Guess and verify a runtime bound', mile: 'Guess+verify',
        b: `<p>Binary search: $T(1) = c$, $T(n) ≤ T(n/2) + d$. Guess from the tree: $T(n) ≤ d·log_2 n + c$. Verify for $n = 2^{k}$ by induction over $k$:</p>
            <p>$T(2^{k+1}) ≤ T(2^{k}) + d ≤ d·k + c + d = d·log_2 2^{k+1} + c$ ✓.</p>
            <p>Drag the constants: the bound line must stay above every value of $T$.</p>`,
        st: { d: 2 }, ctl: [{ k: 'd', l: 'd =', o: [1, 2, 3] }],
        v: s => {
          const c = 1, out = [];
          for (let k = 0; k <= 6; k++) {
            const n = Math.pow(2, k), t = c + s.d * k;
            out.push(T('tb' + k, 8 + k * 12.4, 50 - t * 2, 9, t * 2, String(t), 'bar solid', 2.6));
            out.push(T('tl' + k, 8 + k * 12.4, 51, 9, 4, 'n=' + n, 'lb', 2.2));
          }
          out.push(T('f', 8, 4, 84, 6, `T(n) = ${s.d}·log₂ n + 1 exactly matches the bound (worst case)`, 'ok pill', 2.7));
          return out;
        },
        tok: s => ({ title: 'Bound', toks: [['T(n)', 'blue'], '≤', [s.d + '·log₂ n', 'pur'], '+', ['c', 'yel']] }),
      },
      {
        t: 'Trap: O(·) inside an induction', mile: 'O-trap',
        b: `<p>"Claim $T(n) = 2T(n/2) + n ≤ O(n)$. IH: $T(k) ≤ O(k)$. Step: $T(n) = 2·O(n/2) + n = O(n)$ ✓." <b>Wrong!</b> (the truth is $Θ(n log n)$)</p>
            <p>The hidden constant grows in every step: $C$, then $C + 1$, then $C + 2$, … The statement $O(·)$ is not a property of a single $n$, so you cannot induct on it.</p>
            <div class="box tip"><span class="bt">Fix</span>Prove an explicit inequality with a <b>fixed</b> constant, e.g. $T(n) ≤ C·n log_2 n + C·n$, and check that the same $C$ survives the step.</div>`,
        st: { f: 0 }, sim: { n: 5, ms: 900 },
        v: s => {
          const out = [];
          for (let l = 0; l <= s.f; l++) out.push(T('c' + l, 8, 6 + l * 9, 30 + l * 12, 7, `level ${l}: constant C + ${l}`, l === s.f ? 'badS' : 'bad', 2.8));
          out.push(T('m', 8, 52, 84, 7, 'the "constant" grows with log n ⇒ no fixed C exists', s.f === 4 ? 'badS' : 'panel', 2.8));
          return out;
        },
        tok: () => ({ title: 'What really happens', toks: [['T(n) ≤ C·n', 'blue'], '⇒', ['2·C·n/2 + n', 'yel'], '=', ['(C+1)·n', 'red'], ['≰ C·n', 'red']] }),
      },
      {
        t: 'Induction proves algorithms correct', mile: 'Algorithms',
        b: `<p>Exercise 2.2: the recursive maximum computes $a' = max(a_1, …, a_{n−1})$ recursively and returns the larger of $a'$ and $a_n$.</p>
            <p><b>Claim</b>: for every list of length $n ≥ 1$ it returns the maximum. <b>IA</b> $n = 1$: returns $a_1$ ✓. <b>IS</b>: by IH, $a'$ is the max of the first $n−1$; then $max(a', a_n)$ is $≥$ every $a_i$ and is one of them ✓.</p>`,
        st: { n: 5 }, ctl: [{ k: 'n', l: 'n =', o: [1, 2, 3, 4, 5] }],
        v: s => {
          const A = [4, 9, 2, 7, 5].slice(0, s.n), m1 = s.n > 1 ? Math.max(...A.slice(0, -1)) : null;
          return [
            ...K.cells('a', A, { y: 10, w: 10, h: 10, idx: true, cls: i => i === s.n - 1 ? 'warnS' : 'hl' }),
            s.n > 1 ? K.span('sp', K.cellX(s.n, 0, { w: 10 }) - 5, K.cellX(s.n, s.n - 2, { w: 10 }) + 5, 25, `recursion: a' = ${m1}`) : null,
            T('res', 22, 40, 56, 9, s.n === 1 ? 'base case: return a₁' : `max(a' = ${m1}, aₙ = ${A[s.n - 1]}) = ${Math.max(m1, A[s.n - 1])}`, 'okS big', 3.2),
          ];
        },
        lad: () => ({ title: 'RecMax(a₁ … aₙ)', lines: ['if n = 1: return a₁', "a' ← RecMax(a₁ … aₙ₋₁)", "if a' > aₙ: return a'", 'else: return aₙ'] }),
      },
    ],
    recap: [
      { type: 'text', q: 'Closed form of $F(2) = 2$, $F(n) = F(n−1) + 3$? (e.g. <code>3n-4</code>)', a: ['3n-4', '3n−4', '-4+3n'], hint: 'Telescoping: $F(n) = F(2) + 3(n−2)$.', why: '$2 + 3n − 6 = 3n − 4$.' },
      { type: 'mc', q: 'When do you need strong induction (several hypotheses)?', o: ['When the step for $k+1$ uses values other than just $k$, e.g. $k−1$ or $⌊k/2⌋$', 'Always for inequalities', 'Only for sums', 'Never'], a: 0, why: 'E.g. Fibonacci ($k$, $k−1$) or divide & conquer ($k/2$).' },
      { type: 'mc', q: 'What is wrong with "IH: $T(k) ≤ O(k)$, so $T(n) = 2T(n/2) + n ≤ O(n)$"?', o: ['The hidden constant changes in each step, so no single constant is proven', 'The base case is missing', 'Nothing, it is correct', '$O(n)$ is not defined for $n/2$'], a: 0, why: 'Induction must carry an explicit constant.' },
      { type: 'num', q: 'Fibonacci $f_0 = 0$, $f_1 = 1$. What is $f_{10}$?', a: 55, why: '0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.' },
      { type: 'mc', q: 'For the recursive maximum, what does the induction hypothesis say in the step $n−1 → n$?', o: ['RecMax returns the maximum of any list of length $n−1$', 'The list is sorted', '$a_n$ is the maximum', 'RecMax terminates'], a: 0, why: 'Applied to $a_1 … a_{n−1}$ it yields $a\' = max$ of those.' },
    ],
  });
})();
