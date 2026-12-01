(function () {
  const { T, K } = AD;
  const A = 'TIGER', B = 'ZIEGE', n = A.length, m = B.length;
  const L = []; for (let i = 0; i <= n; i++) { L.push([]); for (let j = 0; j <= m; j++) L[i][j] = (i === 0 || j === 0) ? 0 : A[i - 1] === B[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]); }
  // backtrack path
  const BT = []; { let i = n, j = m; while (i > 0 && j > 0) { BT.push([i, j, A[i - 1] === B[j - 1]]); if (A[i - 1] === B[j - 1]) { i--; j--; } else if (L[i - 1][j] >= L[i][j - 1]) i--; else j--; } }
  const lcsStr = BT.filter(x => x[2]).map(x => A[x[0] - 1]).reverse().join('');
  const TO = { rows: n + 1, cols: m + 1, x: 24, y: 6, cw: 8, ch: 5.4, gap: .6, rowLab: i => i ? A[i - 1] : '∅', colLab: j => j ? B[j - 1] : '∅', lw: 6, hfs: 3 };
  const order = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) order.push([i, j]);

  AD.module('dp', {
    id: 'lcs', title: 'Longest Common Subsequence', sub: 'A 2-parameter DP: L(i, j) on prefixes, filled row by row, then backtracked',
    glyph: 'LGT', shape: 'clover', tags: ['script 7.2'],
    steps: [
      {
        t: 'Subsequence ≠ substring', mile: 'Problem',
        b: `<p>A <b>subsequence</b> keeps the order but may skip characters. Longest common subsequence (LGT) of $A = $ TIGER and $B = $ ZIEGE: <b>IGE</b>, length 3.</p>
            <p>Application: diff tools (git) find which lines stayed, which were added or removed.</p>
            <div class="box warn"><span class="bt">Why not L[i] on A[1..i], B[1..i]?</span>The script shows it fails: the optimum for "TIGE"/"ZIEG" ("IE") cannot be extended to "IGE". We need <b>two</b> independent prefix lengths.</div>`,
        st: {},
        v: () => {
          const out = [];
          [...A].forEach((c, i) => out.push(T('a' + i, 18 + i * 13, 12, 10, 10, c, 'IGE'.includes(c) && c !== 'T' && c !== 'R' ? 'solid big' : 'big', 4.4)));
          [...B].forEach((c, j) => out.push(T('b' + j, 18 + j * 13, 38, 10, 10, c, (j === 1 || j === 3 || j === 4) ? 'solid big' : 'big', 4.4)));
          [[1, 1], [2, 3], [3, 4]].forEach(([i, j], k) => out.push(AD.Ln('m' + k, 23 + i * 13, 22.5, 23 + j * 13, 37.5, 'var(--hc)', .6, { draw: true, dl: k * 200 })));
          return out;
        },
      },
      {
        t: 'Subproblem and recursion', mile: 'Recursion',
        b: `<p><b>L(i, j)</b> = length of an LCS of the prefixes $A[1..i]$ and $B[1..j]$. Base: $L(i, 0) = L(0, j) = 0$.</p>
            <p>Look at the last characters $a_i$, $b_j$:</p>
            <ul><li>$a_i = b_j$: use it! $L(i, j) = L(i−1, j−1) + 1$ (diagonal +1).</li><li>$a_i ≠ b_j$: one of them is not in the LCS: $L(i, j) = max(L(i−1, j), L(i, j−1))$ (max of up / left).</li></ul>
            <p>Play the fill: the yellow cells are the dependencies of the current cell.</p>`,
        st: { f: 0 }, sim: { n: order.length, ms: 260 },
        v: s => {
          const [ci, cj] = order[s.f];
          const dep = ci && cj ? (A[ci - 1] === B[cj - 1] ? [[ci - 1, cj - 1]] : [[ci - 1, cj], [ci, cj - 1]]) : [];
          return K.table('L', { ...TO, cell: (i, j) => { const k = i * (m + 1) + j; if (k > s.f) return { t: '', c: 'ghost' }; const isCur = i === ci && j === cj, isDep = dep.some(d => d[0] === i && d[1] === j); return { t: String(L[i][j]), c: isCur ? (ci && cj && A[ci - 1] === B[cj - 1] ? 'okS' : 'solid') : isDep ? 'warnS' : '' }; } })
            .concat([T('rule', 4, 51.5, 92, 8, ci && cj ? (A[ci - 1] === B[cj - 1] ? `${A[ci - 1]} = ${B[cj - 1]}: diagonal + 1 = ${L[ci][cj]}` : `${A[ci - 1]} ≠ ${B[cj - 1]}: max(up, left) = ${L[ci][cj]}`) : 'base case: empty prefix ⇒ 0', 'panel', 2.8)]);
        },
        tok: () => ({ title: 'Recurrence', toks: [['L(i,j)', 'blue'], '=', ['L(i−1,j−1)+1', 'green'], 'if aᵢ = bⱼ, else', ['max(L(i−1,j), L(i,j−1))', 'pur']] }),
      },
      {
        t: 'Backtracking: read off the subsequence', mile: 'Backtrack',
        b: `<p>$L(n, m) = 3$ is the length. To get the sequence itself, start at the bottom-right cell and walk back: on a match take the character and go diagonally, otherwise move to the neighbour (up or left) holding the same value.</p>
            <p>Runtime: $(n+1)(m+1)$ entries × $O(1)$ = <b>$Θ(nm)$</b>; backtracking adds $O(n + m)$.</p>`,
        st: { f: 0 }, sim: { n: BT.length + 1, ms: 800 },
        v: s => {
          const on = BT.slice(0, s.f);
          const got = on.filter(x => x[2]).map(x => A[x[0] - 1]).reverse().join('');
          return K.table('L', { ...TO, cell: (i, j) => { const hit = on.find(x => x[0] === i && x[1] === j); return { t: String(L[i][j]), c: hit ? (hit[2] ? 'okS' : 'warn') : (i === n && j === m ? 'hl' : '') }; } })
            .concat([T('got', 30, 51.5, 40, 8, 'LCS so far: ' + (got || '—'), s.f === BT.length ? 'okS big' : 'pur big', 3.2)]);
        },
        check: { type: 'num', q: 'Length of an LCS of "ABCBDAB" and "BDCABA"?', a: 4, hint: 'Try "BCBA" or "BDAB".', why: 'For example BCBA (classic textbook example).' },
      },
    ],
    recap: [
      { type: 'mc', q: '$a_i ≠ b_j$. What is $L(i, j)$?', o: ['$max(L(i−1, j), L(i, j−1))$', '$L(i−1, j−1)$', '$L(i−1, j−1) + 1$', '$min(L(i−1, j), L(i, j−1))$'], a: 0, why: 'At least one of $a_i$, $b_j$ is not used.' },
      { type: 'mc', q: 'Runtime of the LCS DP for strings of lengths $n$ and $m$?', o: ['$Θ(nm)$', '$Θ(n + m)$', '$Θ(2^{n})$', '$Θ(n^2 m^2)$'], a: 0, why: '$(n+1)(m+1)$ entries, $O(1)$ each.' },
      { type: 'num', q: 'LCS length of "TIGER" and "BIBER"?', a: 3, why: 'IER.' },
      { type: 'cells', q: 'Fill the LCS table for $A = $ AB and $B = $ BA (rows A, B; columns ∅, B, A).', cells: { heads: ['∅', 'B', 'A'], rows: [{ l: '∅', a: ['=0', '=0', '=0'] }, { l: 'A', a: ['=0', '0', '1'] }, { l: 'B', a: ['=0', '1', '1'] }] }, why: 'Row A: no match with B (0), match with A (diag + 1 = 1). Row B: match with B (1), then max(1, 1) = 1.' },
    ],
  });
})();
