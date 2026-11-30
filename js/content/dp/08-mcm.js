(function () {
  const { T, K } = AD;
  const d = [10, 30, 5, 60, 10], n = d.length - 1;
  const M = [], S = []; for (let i = 0; i <= n; i++) { M.push(Array(n + 1).fill(null)); S.push(Array(n + 1).fill(null)); }
  const order = [];
  for (let i = 1; i <= n; i++) { M[i][i] = 0; order.push([i, i]); }
  for (let len = 1; len < n; len++) for (let i = 1; i + len <= n; i++) {
    const j = i + len; let best = Infinity, bk = null;
    for (let k = i; k < j; k++) { const c = M[i][k] + M[k + 1][j] + d[i - 1] * d[k] * d[j]; if (c < best) { best = c; bk = k; } }
    M[i][j] = best; S[i][j] = bk; order.push([i, j]);
  }
  const paren = (i, j) => i === j ? 'A' + i : '(' + paren(i, S[i][j]) + paren(S[i][j] + 1, j) + ')';
  const TO = { rows: n, cols: n, y: 6, cw: 14, ch: 8, gap: .8, rowLab: i => 'i=' + (i + 1), colLab: j => 'j=' + (j + 1), lw: 8, hfs: 2.6, fs: 3 };

  AD.module('dp', {
    id: 'mcm', title: 'Matrix Chain Multiplication', sub: 'Where to put the brackets? Interval DP M(i, j), filled diagonal by diagonal, Θ(n³)',
    glyph: '(AB)C', shape: 'square', tags: ['script 8.4'],
    steps: [
      {
        t: 'The order of multiplication matters', mile: 'Problem',
        b: `<p>Multiplying a $p × q$ by a $q × r$ matrix costs $p·q·r$ scalar multiplications. Matrix multiplication is associative, so we may choose the brackets, and costs differ dramatically.</p>
            <p>$A_1$: 10×30, $A_2$: 30×5, $A_3$: 5×60. $(A_1A_2)A_3$ costs $1500 + 3000 = 4500$, but $A_1(A_2A_3)$ costs $9000 + 18000 = 27000$.</p>`,
        st: { b: 'left' }, ctl: [{ k: 'b', l: 'brackets', o: [['left', '(A₁A₂)A₃'], ['right', 'A₁(A₂A₃)']] }],
        v: s => {
          const L = s.b === 'left';
          return [T('m1', 8, 10, 22, 9, 'A₁ 10×30', 'blue', 3), T('m2', 39, 10, 22, 9, 'A₂ 30×5', 'blue', 3), T('m3', 70, 10, 22, 9, 'A₃ 5×60', 'blue', 3),
            T('s1', L ? 8 : 39, 24, 53, 8, L ? 'A₁A₂: 10·30·5 = 1500' : 'A₂A₃: 30·5·60 = 9000', 'warn', 3),
            T('s2', 8, 36, 84, 8, L ? '(10×5)·A₃: 10·5·60 = 3000' : 'A₁·(30×60): 10·30·60 = 18000', 'warn', 3),
            T('tot', 26, 49, 48, 8, L ? 'total 4500' : 'total 27000', L ? 'okS big' : 'badS big', 3.4)];
        },
      },
      {
        t: 'M(i, j): cheapest way to multiply A_i … A_j', mile: 'Recursion',
        b: `<p>$A_i$ has dimensions $d_{i−1} × d_i$. <b>Subproblem:</b> $M(i, j)$ = minimal cost of computing $A_i ⋯ A_j$. <b>Base:</b> $M(i, i) = 0$.</p>
            <p>The <b>last</b> multiplication splits the chain at some $k$: $(A_i ⋯ A_k)(A_{k+1} ⋯ A_j)$:</p>
            <p>$M(i, j) = min_{i ≤ k &lt; j} (M(i, k) + M(k+1, j) + d_{i−1}·d_k·d_j)$.</p>
            <p>Entries depend on <b>shorter</b> intervals ⇒ fill by increasing $j − i$ (diagonals). Example $d = (10, 30, 5, 60, 10)$:</p>`,
        st: { f: 0 }, sim: { n: order.length, ms: 900 },
        v: s => {
          const [ci, cj] = order[s.f], done = new Set(order.slice(0, s.f + 1).map(x => x.join()));
          return K.table('M', { ...TO, cell: (i, j) => { if (j < i) return null; const key = (i + 1) + ',' + (j + 1); if (!done.has(key)) return { t: '', c: 'ghost' }; return { t: String(M[i + 1][j + 1]), c: i + 1 === ci && j + 1 === cj ? 'solid' : (i + 1 === ci && j + 1 < cj) || (j + 1 === cj && i + 1 > ci) ? 'warn' : '' }; } })
            .concat([T('r', 6, 46, 88, 8, ci === cj ? `M(${ci}, ${ci}) = 0` : `M(${ci}, ${cj}) = ${M[ci][cj]} with split k = ${S[ci][cj]}`, 'panel', 2.9)]);
        },
        tok: () => ({ title: 'Recurrence', toks: [['M(i,j)', 'blue'], '=', 'min_k', ['M(i,k)', 'pur'], '+', ['M(k+1,j)', 'pur'], '+', ['d_{i−1}d_k d_j', 'yel']] }),
      },
      {
        t: 'Result and runtime', mile: 'Runtime',
        b: `<p>Answer: $M(1, n)$; store the best $k$ per entry to reconstruct the brackets.</p>
            <p>$O(n^2)$ entries, each a minimum over up to $n$ splits ⇒ <b>$Θ(n^3)$</b> (the script shows it is not less: $Θ(n^2)$ entries have $Θ(n)$ candidates).</p>`,
        st: {},
        v: () => [T('ans', 14, 10, 72, 10, `M(1, 4) = ${M[1][n]}`, 'okS big', 4), T('par', 14, 26, 72, 10, paren(1, n), 'pur big', 4), T('rt', 14, 42, 72, 8, 'O(n²) entries × O(n) per entry = Θ(n³)', 'panel', 3)],
        check: { type: 'num', q: '$A_1$: 2×3, $A_2$: 3×4, $A_3$: 4×5. Minimal cost $M(1, 3)$?', a: 64, hint: 'Compare $(A_1A_2)A_3$ and $A_1(A_2A_3)$.', why: '$(A_1A_2)A_3 = 24 + 40 = 64$; $A_1(A_2A_3) = 60 + 30 = 90$.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Matrix chain recurrence?', o: ['$M(i,j) = min_{i≤k&lt;j} M(i,k) + M(k+1,j) + d_{i−1}d_k d_j$', '$M(i,j) = M(i,j−1) + d_{j−1}d_j$', '$M(i,j) = max_k M(i,k)·M(k+1,j)$', '$M(i,j) = d_i d_j$'], a: 0, why: 'Try every position of the last multiplication.' },
      { type: 'mc', q: 'In which order is the table filled?', o: ['By increasing interval length $j − i$', 'Row by row from the top', 'Column by column from the right', 'Any order'], a: 0, why: 'Each entry depends on strictly shorter intervals.' },
      { type: 'mc', q: 'Runtime?', o: ['$Θ(n^3)$', '$Θ(n^2)$', '$Θ(n log n)$', '$Θ(2^{n})$'], a: 0, why: '$n^2$ entries, $O(n)$ each.' },
      { type: 'num', q: 'Cost of multiplying a 4×6 matrix by a 6×3 matrix?', a: 72, why: '$4·6·3$.' },
    ],
  });
})();
