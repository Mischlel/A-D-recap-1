(function () {
  const { T, K } = AD;
  const A = [1, 3, 5, 3, 2, 1, 2, 4, 4, 2, 9], n = A.length;
  const S = [0]; const PRED = [null];
  for (let i = 1; i < n; i++) { let best = Infinity, bj = null; for (let j = 0; j < i; j++) if (j + A[j] >= i && S[j] + 1 < best) { best = S[j] + 1; bj = j; } S.push(best); PRED.push(bj); }
  const path = (() => { const p = [n - 1]; while (PRED[p[0]] != null) p.unshift(PRED[p[0]]); return p; })();
  // M[k]: farthest index (1-based) reachable with k jumps
  const M = [1]; { let k = 0; while (M[k] < n) { const lo = k === 0 ? 1 : M[k - 1] + 1; let mx = M[k]; for (let i = lo; i <= M[k]; i++) mx = Math.max(mx, i + A[i - 1]); M.push(Math.min(mx, n)); k++; } }
  const CO = { y: 22, w: 7.4, h: 8, gap: .9, idx: true, fs: 3.2 };

  AD.module('dp', {
    id: 'jump', title: 'Jump Game', sub: 'A 1-parameter DP: Θ(n²) with S[i], then Θ(n) by flipping the subproblem',
    glyph: '↷', shape: 'burst', tags: ['script 7.1'],
    steps: [
      {
        t: 'The game', mile: 'Problem',
        b: `<p>Array $A[1..n]$ of positive integers. Start at position 1; from $i$ you may jump to any position in $i+1 … i + A[i]$. Minimum number of jumps to reach $n$?</p>
            <p>Example (script): $A = (1, 3, 5, 3, 2, 1, 2, 4, 4, 2, 9)$. The path $1 → 2 → 5 → 7 → 9 → 11$ uses 5 jumps; the optimum needs only <b>4</b>: $1 → 2 → 3 → 8 → 11$.</p>`,
        st: { opt: true }, ctl: [{ k: 'opt', l: 'path', o: [[false, '5 jumps'], [true, 'optimal: 4']] }],
        v: s => {
          const P = s.opt ? path : [0, 1, 4, 6, 8, 10];
          const out = K.cells('a', A, { ...CO, cls: i => P.includes(i) ? 'solid' : '' });
          P.slice(1).forEach((q, t) => out.push(AD.Arr('j' + t + '_' + s.opt, K.cellX(n, P[t], CO), 21, K.cellX(n, q, CO), 21, 'var(--hc)', .5, { bend: -(q - P[t]) * 2.2, r1: .5, r2: .5, draw: true, dl: t * 200 })));
          out.push(T('cnt', 30, 42, 40, 8, (P.length - 1) + ' jumps', s.opt ? 'okS big' : 'warn big', 3.4));
          return out;
        },
      },
      {
        t: 'Approach 1: S[i] = fewest jumps to reach i', mile: 'S[i]',
        b: `<p><b>Subproblem:</b> $S[i]$ = minimal number of jumps to reach position $i$. <b>Base:</b> $S[1] = 0$.</p>
            <p><b>Recursion:</b> the last jump comes from some $j &lt; i$ with $j + A[j] ≥ i$: $S[i] = min{S[j] + 1 : 1 ≤ j &lt; i, j + A[j] ≥ i}$.</p>
            <p>Fill left to right; each entry scans all $j &lt; i$ ⇒ $Θ(n^2)$. Answer: $S[n]$.</p>`,
        st: { f: 1 }, sim: { n: n, ms: 800 },
        v: s => {
          const i = Math.max(1, s.f), out = K.cells('a', A, { ...CO, y: 10, cls: k => k === i ? 'solid' : (k < i && k + A[k] >= i) ? 'warn' : '' });
          A.forEach((_, k) => out.push(T('s' + k, K.cellX(n, k, CO) - CO.w / 2, 34, CO.w, 8, k <= i ? String(S[k]) : '', k === i ? 'okS big' : k < i ? 'ok' : 'ghost', 3.4)));
          out.push(T('sl', 0.5, 34, 4, 8, 'S', 'lb', 3));
          out.push(T('msg', 6, 50, 88, 7, `S[${i + 1}]: predecessors that reach ${i + 1} (yellow) → min S + 1 = ${S[i]}`, 'panel', 2.7));
          return out;
        },
        lad: () => ({ title: 'JumpGame(A)', lines: ['S[1] ← 0', 'for i ← 2 … n do', '  S[i] ← ∞', '  for j ← 1 … i−1 do', '    if j + A[j] ≥ i: S[i] ← min(S[i], S[j] + 1)', 'return S[n]'], hl: [3, 4] }),
        tok: () => ({ title: 'Runtime', toks: [['Σ_{i=2}^{n} (i−1)', 'blue'], '=', ['Θ(n²)', 'red']] }),
      },
      {
        t: 'Approach 2: flip it, M[k] = how far can k jumps go?', mile: 'M[k]',
        b: `<p><b>Subproblem:</b> $M[k]$ = largest position reachable with at most $k$ jumps. $M[0] = 1$.</p>
            <p>Positions reachable with exactly $k−1$ (but not fewer) jumps form the block $M[k−2]+1 … M[k−1]$. So $M[k] = max{i + A[i] : M[k−2] &lt; i ≤ M[k−1]}$.</p>
            <p>Every position is in exactly one block ⇒ total $O(n)$. Answer: the smallest $k$ with $M[k] ≥ n$.</p>`,
        st: { f: 0 }, sim: { n: M.length, ms: 1100 },
        v: s => {
          const k = s.f, out = K.cells('a', A, { ...CO, y: 12, cls: i => { const p = i + 1; for (let q = 0; q <= k; q++) { const lo = q === 0 ? 1 : M[q - 1] + 1; if (p >= lo && p <= M[q]) return ['blue', 'ok', 'warn', 'pur', 'blueS'][q % 5]; } return 'dim'; } });
          M.slice(0, k + 1).forEach((m, q) => out.push(T('m' + q, 8 + q * 17, 36, 15, 8, `M[${q}] = ${m}`, q === k ? 'solid' : 'hl', 2.8)));
          out.push(T('msg', 6, 50, 88, 7, M[k] >= n ? `M[${k}] ≥ ${n}: ${k} jumps suffice` : `block for k = ${k}: positions ${k === 0 ? 1 : M[k - 1] + 1}…${M[k]}`, M[k] >= n ? 'okS' : 'panel', 2.8));
          return out;
        },
        check: { type: 'num', q: 'Jump Game on $A = (2, 3, 1, 1, 4)$. Minimum number of jumps to reach position 5?', a: 2, hint: 'From 1 you reach 2 or 3; from 2 you reach up to 5.', why: '$1 → 2 → 5$.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Runtime of the $S[i]$ approach?', o: ['$Θ(n^2)$', '$Θ(n)$', '$Θ(n log n)$', '$Θ(2^{n})$'], a: 0, why: 'Each entry scans all previous positions.' },
      { type: 'mc', q: 'What does $M[k]$ mean in the faster approach?', o: ['Farthest position reachable with at most $k$ jumps', 'Number of jumps to reach $k$', 'Largest value in $A[1..k]$', 'Number of positions reachable from $k$'], a: 0, why: 'Then the answer is the smallest $k$ with $M[k] ≥ n$.' },
      { type: 'text', q: '$A = (1, 1, 1, 1)$: values $S[1..4]$? (e.g. <code>0 1 2 3</code>)', a: ['0 1 2 3', '0123'], norm: s => s.replace(/[^0-9]/g, ''), why: 'Every jump has length 1.' },
      { type: 'mc', q: 'Why is the answer always between 1 and $n − 1$ (for $n ≥ 2$)?', o: ['All entries are ≥ 1, so stepping by one is always possible', 'Because of the recursion', 'Because $M$ is sorted', 'It is not'], a: 0, why: 'Jumping from $i$ to $i + 1$ is always allowed.' },
    ],
  });
})();
