(function () {
  const { T, K } = AD;
  const A = 'TIGER', B = 'ZIEGE', n = A.length, m = B.length;
  const E = []; for (let i = 0; i <= n; i++) { E.push([]); for (let j = 0; j <= m; j++) E[i][j] = i === 0 ? j : j === 0 ? i : Math.min(E[i - 1][j] + 1, E[i][j - 1] + 1, E[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)); }
  const BT = []; { let i = n, j = m; while (i > 0 || j > 0) { let op, ni = i, nj = j; if (i > 0 && j > 0 && E[i][j] === E[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) { op = A[i - 1] === B[j - 1] ? `keep ${A[i - 1]}` : `replace ${A[i - 1]} → ${B[j - 1]}`; ni--; nj--; } else if (i > 0 && E[i][j] === E[i - 1][j] + 1) { op = `delete ${A[i - 1]}`; ni--; } else { op = `insert ${B[j - 1]}`; nj--; } BT.push({ i, j, op }); i = ni; j = nj; } }
  const TO = { rows: n + 1, cols: m + 1, x: 24, y: 6, cw: 8, ch: 5.4, gap: .6, rowLab: i => i ? A[i - 1] : '∅', colLab: j => j ? B[j - 1] : '∅', lw: 6, hfs: 3 };
  const order = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) order.push([i, j]);

  AD.module('dp', {
    id: 'edit', title: 'Edit Distance', sub: 'Insert, delete, replace: ED(i, j) with three moves per cell',
    glyph: 'ED', shape: 'flower', tags: ['script 7.3'],
    steps: [
      {
        t: 'Three operations, minimum count', mile: 'Problem',
        b: `<p>$ED(A, B)$ = minimal number of <b>insertions, deletions and replacements</b> turning $A$ into $B$ (Levenshtein distance). TIGER → ZIEGE needs 3:</p>
            <p>TIGER →(replace T by Z)→ ZIGER →(delete R)→ ZIGE →(insert E)→ ZIEGE.</p>
            <p>Note: ED is <b>not</b> determined by the LCS: TIGER/ZIEGE and TIGER/BIBER both have LCS 3, but ED 3 and 2.</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1200 },
        v: s => {
          const W = ['TIGER', 'ZIGER', 'ZIGE', 'ZIEGE'][s.f], ops = ['start', 'replace T → Z', 'delete R', 'insert E'];
          return [...[...W].map((c, i) => T('w' + i, 22 + i * 12, 16, 10, 11, c, 'big ' + (s.f === 3 ? 'okS' : ''), 4.6)), T('op', 26, 38, 48, 8, ops[s.f], s.f ? 'warnS pill' : 'pill', 3), T('cnt', 34, 50, 32, 6, `${s.f} operation${s.f === 1 ? '' : 's'}`, 'lb', 2.8)];
        },
      },
      {
        t: 'The recursion: three ways to fix the last character', mile: 'Recursion',
        b: `<p><b>ED(i, j)</b> = edit distance of $A[1..i]$ and $B[1..j]$. Base: $ED(i, 0) = i$ (delete everything), $ED(0, j) = j$ (insert everything).</p>
            <p>$ED(i, j) = min$ of</p>
            <ul><li>$ED(i−1, j) + 1$: delete $a_i$ (from above),</li><li>$ED(i, j−1) + 1$: insert $b_j$ (from the left),</li><li>$ED(i−1, j−1) + [a_i ≠ b_j]$: replace, or keep for free (diagonal).</li></ul>`,
        st: { f: 0 }, sim: { n: order.length, ms: 260 },
        v: s => {
          const [ci, cj] = order[s.f];
          const dep = ci && cj ? [[ci - 1, cj], [ci, cj - 1], [ci - 1, cj - 1]] : [];
          return K.table('E', { ...TO, cell: (i, j) => { const k = i * (m + 1) + j; if (k > s.f) return { t: '', c: 'ghost' }; const isCur = i === ci && j === cj, isDep = dep.some(d => d[0] === i && d[1] === j); return { t: String(E[i][j]), c: isCur ? 'solid' : isDep ? 'warnS' : '' }; } })
            .concat([T('rule', 4, 51.5, 92, 8, ci && cj ? `min(${E[ci - 1][cj]} + 1, ${E[ci][cj - 1]} + 1, ${E[ci - 1][cj - 1]} + ${A[ci - 1] === B[cj - 1] ? 0 : 1}) = ${E[ci][cj]}` : 'base: ED(i, 0) = i, ED(0, j) = j', 'panel', 2.8)]);
        },
        tok: () => ({ title: 'Moves', toks: [['↓ delete +1', 'red'], ['→ insert +1', 'green'], ['↘ replace +1 / keep +0', 'pur']] }),
      },
      {
        t: 'Backtrack to the actual edit script', mile: 'Backtrack',
        b: `<p>From $(n, m)$ walk back along cells that realised the minimum; each step is one operation (diagonal with equal letters = keep, free). $ED = 3$, runtime $Θ(nm)$.</p>
            <p>Seen as a graph: every cell is a vertex, every move an edge with cost 0 or 1; ED is a cheapest path from the top-left to the bottom-right corner (script 10.5).</p>`,
        st: { f: 0 }, sim: { n: BT.length + 1, ms: 900 },
        v: s => {
          const on = BT.slice(0, s.f);
          return K.table('E', { ...TO, cell: (i, j) => { const hit = on.find(x => x.i === i && x.j === j); return { t: String(E[i][j]), c: hit ? (/keep/.test(hit.op) ? 'ok' : 'warnS') : (i === n && j === m ? 'hl' : '') }; } })
            .concat([T('op', 20, 51.5, 60, 8, s.f ? on[on.length - 1].op : `ED = ${E[n][m]}`, 'pur pill', 3)]);
        },
        check: { type: 'num', q: 'Edit distance of "KATZE" and "SATZ"?', a: 2, why: 'Replace K by S, delete E.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Base case $ED(i, 0)$?', o: ['$i$ (delete all $i$ characters)', '0', '$∞$', '1'], a: 0, why: 'Turning a prefix of length $i$ into the empty string needs $i$ deletions.' },
      { type: 'mc', q: 'Which cell corresponds to "keep $a_i$ because $a_i = b_j$"?', o: ['Diagonal $ED(i−1, j−1) + 0$', 'Above $ED(i−1, j) + 1$', 'Left $ED(i, j−1) + 1$', 'None'], a: 0, why: 'Matching characters cost nothing.' },
      { type: 'num', q: 'Edit distance of "TIGER" and "BIBER"?', a: 2, why: 'Replace T → B and G → B.' },
      { type: 'cells', q: 'Fill the ED table for $A = $ AB, $B = $ B (rows ∅, A, B; columns ∅, B).', cells: { heads: ['∅', 'B'], rows: [{ l: '∅', a: ['=0', '=1'] }, { l: 'A', a: ['=1', '1'] }, { l: 'B', a: ['=2', '1'] }] }, why: '(A, B): min(1+1, 1+1, 0+1) = 1. (AB, B): diagonal from (A, ∅) = 1 + 0 = 1.' },
    ],
  });
})();
