(function () {
  const { T, K } = AD;
  const A = [5, 4, 10, 4, 2], b = 11, n = A.length;
  const Tb = []; for (let i = 0; i <= n; i++) { Tb.push([]); for (let s = 0; s <= b; s++) Tb[i][s] = s === 0 ? 1 : i === 0 ? 0 : (Tb[i - 1][s] || (s >= A[i - 1] && Tb[i - 1][s - A[i - 1]])) ? 1 : 0; }
  const BT = []; { let i = n, s = b; while (i > 0 && s > 0) { if (Tb[i - 1][s]) { BT.push({ i, s, take: false }); i--; } else { BT.push({ i, s, take: true }); s -= A[i - 1]; i--; } } BT.push({ i, s, end: true }); }
  const TO = { rows: n + 1, cols: b + 1, x: 50 - (8 + 12 * 6.4) / 2, y: 5, cw: 5.8, ch: 5.2, gap: .6, rowLab: i => i ? `A[${i}]=${A[i - 1]}` : 'i=0', colLab: s => String(s), lw: 12, hfs: 2.4, fs: 2.8 };
  const order = []; for (let i = 0; i <= n; i++) order.push(i);

  AD.module('dp', {
    id: 'subset', title: 'Subset Sum', sub: 'Boolean DP T(i, s), backtracking the chosen numbers, and what pseudo-polynomial means',
    glyph: 'Σ', shape: 'square', tags: ['script 7.4'],
    steps: [
      {
        t: 'Can some of the numbers add up to b?', mile: 'Problem',
        b: `<p>Given $A[1..n]$ and $b$ (natural numbers), is there $I ⊆ {1..n}$ with $Σ_{i ∈ I} A[i] = b$? Lecture example $A = (5, 4, 10, 4, 2)$: $b = 11$ works ($5 + 4 + 2$), $b = 3$ does not.</p>
            <p>Trying all $2^{n}$ subsets is hopeless. Toggle numbers to build your own subset:</p>`,
        st: { pick: [true, true, false, false, true] },
        v: (s, api) => {
          const sum = A.reduce((a, v, i) => a + (s.pick[i] ? v : 0), 0);
          return [...K.cells('a', A, { y: 14, w: 11, h: 11, gap: 2, fs: 4.4, cls: i => s.pick[i] ? 'solid' : '', on: i => { s.pick[i] = !s.pick[i]; api.draw(); } }),
            T('sum', 28, 34, 44, 10, 'sum = ' + sum, sum === b ? 'okS big' : 'hl big', 3.8), T('tg', 28, 47, 44, 6, 'target b = 11 · tap to toggle', 'lb', 2.7)];
        },
      },
      {
        t: 'T(i, s): with the first i numbers, can we hit s?', mile: 'Table',
        b: `<p><b>Subproblem:</b> $T(i, s) = 1$ iff some subset of $A[1..i]$ sums to $s$. <b>Base:</b> $T(i, 0) = 1$ (empty set), $T(0, s) = 0$ for $s ≥ 1$.</p>
            <p><b>Recursion:</b> either we do not use $A[i]$, or we do: $T(i, s) = T(i−1, s) ∨ T(i−1, s − A[i])$ (second term only if $s ≥ A[i]$).</p>
            <p>Fill row by row (play): each row is the previous one OR the previous one shifted right by $A[i]$.</p>`,
        st: { f: 0 }, sim: { n: n + 1, ms: 1100 },
        v: s => K.table('T', { ...TO, cell: (i, c) => i > s.f ? { t: '', c: 'ghost' } : { t: String(Tb[i][c]), c: Tb[i][c] ? (i === s.f ? 'okS' : 'ok') : (i === s.f ? 'hl' : '') } })
          .concat(s.f > 0 ? [T('rule', 6, 51.5, 88, 8, `row ${s.f}: copy row ${s.f - 1}, plus row ${s.f - 1} shifted right by A[${s.f}] = ${A[s.f - 1]}`, 'panel', 2.8)] : [T('rule', 6, 51.5, 88, 8, 'row 0: only s = 0 is reachable', 'panel', 2.8)]),
        tok: () => ({ title: 'Recurrence', toks: [['T(i,s)', 'blue'], '=', ['T(i−1,s)', 'pur'], '∨', ['T(i−1, s−A[i])', 'yel']] }),
      },
      {
        t: 'Backtracking: which numbers?', mile: 'Backtrack',
        b: `<p>$T(5, 11) = 1$. Walk upward: if $T(i−1, s) = 1$ we can skip $A[i]$ (go straight up); otherwise $A[i]$ must be used: jump up and left by $A[i]$. "Every jump to the left is a summand" (lecture).</p>`,
        st: { f: 0 }, sim: { n: BT.length, ms: 1000 },
        v: s => {
          const on = BT.slice(0, s.f + 1);
          const used = on.filter(x => x.take).map(x => A[x.i - 1]);
          return K.table('T', { ...TO, cell: (i, c) => { const h = on.find(x => x.i === i && x.s === c); return { t: String(Tb[i][c]), c: h ? (h.take ? 'warnS' : h.end ? 'okS' : 'solid') : Tb[i][c] ? 'ok' : '' }; } })
            .concat([T('used', 20, 51.5, 60, 8, 'used: ' + (used.join(' + ') || '—') + (s.f === BT.length - 1 ? ' = 11 ✓' : ''), 'pur pill', 3)]);
        },
      },
      {
        t: 'Θ(n·b): pseudo-polynomial', mile: 'Runtime',
        b: `<p>The table has $(n+1)(b+1)$ entries, $O(1)$ each ⇒ $Θ(n·b)$ time and memory. Looks polynomial, but $b$ is a <b>number</b>: writing it down takes only $log b$ bits. Adding one digit to $b$ multiplies the work by 10.</p>
            <div class="box warn"><span class="bt">Definition</span>Polynomial in the input <i>values</i>, exponential in the input <i>length</i>: <b>pseudo-polynomial</b>. Subset Sum is NP-complete; no truly polynomial algorithm is known (P vs NP).</div>`,
        st: { d: 2 }, ctl: [{ k: 'd', l: 'digits of b', o: [1, 2, 3, 4, 6] }],
        v: s => {
          const bb = Math.pow(10, s.d) - 1, cells = 5 * bb;
          return [T('l1', 6, 10, 30, 9, 'input length', 'tx r', 3), T('b1', 38, 10, 4 + s.d * 4, 9, s.d + ' digits', 'okS', 3),
            T('l2', 6, 25, 30, 9, 'table size n·b', 'tx r', 3), T('b2', 38, 25, Math.min(56, 4 + Math.log10(cells + 1) * 8), 9, cells.toLocaleString('en'), cells > 1e5 ? 'badS' : 'warnS', 3),
            T('m', 10, 44, 80, 8, 'one more digit ⇒ 10× more work', 'bad pill', 3)];
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Recurrence of subset sum (for $s ≥ A[i]$)?', o: ['$T(i, s) = T(i−1, s) ∨ T(i−1, s − A[i])$', '$T(i, s) = T(i−1, s) + A[i]$', '$T(i, s) = T(i, s−1) ∨ T(i−1, s)$', '$T(i, s) = max(T(i−1, s), A[i])$'], a: 0, why: 'Either skip $A[i]$ or use it.' },
      { type: 'mc', q: 'Why is $Θ(n·b)$ called pseudo-polynomial?', o: ['It is polynomial in the value $b$, but the input encodes $b$ with only $log b$ bits', 'Because subset sum is in P', 'Because the table is not square', 'Because it uses recursion'], a: 0, why: 'Exponential in the input length.' },
      { type: 'cells', q: '$A = (3, 2)$, columns $s = 0 … 5$. Fill row $i = 2$ of $T$ (row 1 is $1 0 0 1 0 0$).', cells: { heads: ['0', '1', '2', '3', '4', '5'], rows: [{ l: 'i=1', a: ['=1', '=0', '=0', '=1', '=0', '=0'] }, { l: 'i=2', a: ['1', '0', '1', '1', '0', '1'] }] }, why: 'Row 1 OR row 1 shifted by 2: reachable sums 0, 2, 3, 5.' },
      { type: 'mc', q: 'During backtracking, $T(i−1, s) = 0$ but $T(i, s) = 1$. What follows?', o: ['$A[i]$ must be in the subset; continue at $(i−1, s − A[i])$', '$A[i]$ is not used', 'There is no solution', 'Continue at $(i, s−1)$'], a: 0, why: 'Only the "use it" branch can explain the 1.' },
    ],
  });
})();
