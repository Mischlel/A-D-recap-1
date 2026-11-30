(function () {
  const { T, K } = AD;
  const w = [2, 3, 4, 5], p = [3, 4, 5, 6], W = 5, n = w.length;
  const P = []; for (let i = 0; i <= n; i++) { P.push([]); for (let c = 0; c <= W; c++) P[i][c] = i === 0 ? 0 : Math.max(P[i - 1][c], w[i - 1] <= c ? P[i - 1][c - w[i - 1]] + p[i - 1] : -1); }
  const BT = []; { let i = n, c = W; while (i > 0) { const take = P[i][c] !== P[i - 1][c]; BT.push({ i, c, take }); if (take) c -= w[i - 1]; i--; } BT.push({ i: 0, c, end: true }); }
  const TO = { rows: n + 1, cols: W + 1, y: 5, cw: 8.4, ch: 6.6, gap: .6, rowLab: i => i ? `item ${i} (w${w[i - 1]}, p${p[i - 1]})` : 'none', colLab: c => 'w=' + c, lw: 22, hfs: 2.5, fs: 3.2 };
  const order = []; for (let i = 0; i <= n; i++) for (let c = 0; c <= W; c++) order.push([i, c]);

  AD.module('dp', {
    id: 'knapsack', title: 'Knapsack (Rucksack)', sub: 'P(i, w) = best profit with capacity w, greedy pitfalls, the profit-indexed table and rounding for an approximation',
    glyph: '🎒', shape: 'cookie', tags: ['script 7.5 / 8.2'],
    steps: [
      {
        t: 'Greedy fails', mile: 'Problem',
        b: `<p>Items with weights $w_i$ and profits $p_i$, capacity $W$. Find $I$ with $Σ_{i∈I} w_i ≤ W$ maximising $Σ_{i∈I} p_i$.</p>
            <p>Natural greedy rules all fail (script Abb. 7.4): "most valuable first", "lightest first", even "best profit/weight ratio first". Our example: $W = 5$, items (w, p) = (2, 3), (3, 4), (4, 5), (5, 6). Greedy by profit takes item 4 alone: profit 6. Optimal: items 1 + 2, profit <b>7</b>.</p>`,
        st: { pick: [true, true, false, false] },
        v: (s, api) => {
          const tw = w.reduce((a, x, i) => a + (s.pick[i] ? x : 0), 0), tp = p.reduce((a, x, i) => a + (s.pick[i] ? x : 0), 0);
          const out = w.map((x, i) => T('it' + i, 10 + i * 21, 10, 17, 14, `w ${x} · p ${p[i]}`, s.pick[i] ? 'solid' : '', 3, 0, () => { s.pick[i] = !s.pick[i]; api.draw(); }));
          out.push(T('bag', 20, 32, 60 * Math.min(tw, 8) / 8, 9, '', tw > W ? 'badS' : 'okS', 3), T('cap', 20 + 60 * W / 8 - .3, 30, .6, 13, '', 'solid', 2), T('capl', 20 + 60 * W / 8 - 4, 43.5, 8, 4, 'W=5', 'lb', 2.4));
          out.push(T('tot', 22, 50, 56, 7, `weight ${tw} · profit ${tp}` + (tw > W ? ' (too heavy!)' : ''), tw > W ? 'bad pill' : tp === 7 ? 'okS pill' : 'pill', 2.9));
          return out;
        },
      },
      {
        t: 'P(i, w): best profit from the first i items with capacity w', mile: 'Table',
        b: `<p><b>Subproblem (Def. 7.7):</b> $P(i, w)$ = maximum profit with items $1..i$ and weight limit $w$. <b>Base:</b> $P(0, w) = 0$.</p>
            <p><b>Recursion:</b> item $i$ is either not used, or used (only if $w_i ≤ w$): $P(i, w) = max(P(i−1, w),\ P(i−1, w − w_i) + p_i)$.</p>
            <p>Answer $P(n, W)$; runtime $Θ(n·W)$, again pseudo-polynomial.</p>`,
        st: { f: 0 }, sim: { n: order.length, ms: 320 },
        v: s => {
          const [ci, cc] = order[s.f];
          const dep = ci ? [[ci - 1, cc]].concat(w[ci - 1] <= cc ? [[ci - 1, cc - w[ci - 1]]] : []) : [];
          return K.table('P', { ...TO, cell: (i, c) => { const k = i * (W + 1) + c; if (k > s.f) return { t: '', c: 'ghost' }; return { t: String(P[i][c]), c: i === ci && c === cc ? 'solid' : dep.some(d => d[0] === i && d[1] === c) ? 'warnS' : '' }; } })
            .concat([T('rule', 4, 50, 92, 8, ci ? `max(skip: ${P[ci - 1][cc]}, take: ${w[ci - 1] <= cc ? P[ci - 1][cc - w[ci - 1]] + ' + ' + p[ci - 1] : 'too heavy'}) = ${P[ci][cc]}` : 'no items ⇒ profit 0', 'panel', 2.8)]);
        },
        tok: () => ({ title: 'Recurrence', toks: [['P(i,w)', 'blue'], '=', 'max(', ['P(i−1,w)', 'pur'], ',', ['P(i−1,w−wᵢ)+pᵢ', 'yel'], ')'] }),
      },
      {
        t: 'Which items? Backtrack', mile: 'Backtrack',
        b: `<p>If $P(i, w) = P(i−1, w)$, item $i$ can be skipped; otherwise it was taken: continue at $(i−1, w − w_i)$.</p>`,
        st: { f: 0 }, sim: { n: BT.length, ms: 1000 },
        v: s => {
          const on = BT.slice(0, s.f + 1), taken = on.filter(x => x.take).map(x => x.i);
          return K.table('P', { ...TO, cell: (i, c) => { const h = on.find(x => x.i === i && x.c === c); return { t: String(P[i][c]), c: h ? (h.take ? 'warnS' : h.end ? 'okS' : 'solid') : '' }; } })
            .concat([T('used', 20, 50, 60, 8, 'items: ' + (taken.reverse().join(', ') || '—') + (s.f === BT.length - 1 ? ' ⇒ profit 7' : ''), 'pur pill', 3)]);
        },
        check: { type: 'num', q: '$W = 6$, items (w, p): (2, 3), (3, 4), (4, 6). Maximum profit?', a: 9, hint: 'Check every pair that fits.', why: 'Items 1 and 3: weight 6, profit 9.' },
      },
      {
        t: 'Profit-indexed DP and the approximation scheme', mile: 'Approx',
        b: `<p>Alternative (Def. 7.8): $W(i, p)$ = minimal weight to reach profit at least $p$ with items $1..i$. Runtime $O(n·P)$ with $P = Σ p_i$. Answer: largest $p$ with $W(n, p) ≤ W$.</p>
            <p><b>Approximation (8.2):</b> round each profit down to a multiple of $K$: $p̃_i = K·⌊p_i/K⌋$. Only every $K$-th column is needed: $Θ(n·P/K)$. Choosing $K = ⌊ε·p_{max}/n⌋$ gives a solution with profit ≥ $(1 − ε)·OPT$ in polynomial time $O(n^3/ε)$: an <b>FPTAS</b>.</p>`,
        st: { K: 10 }, ctl: [{ k: 'K', l: 'K =', o: [1, 10, 100] }],
        v: s => {
          const pr = [112, 78, 1001, 237, 17], rd = pr.map(x => s.K * Math.floor(x / s.K));
          return [...pr.map((x, i) => T('o' + i, 8 + i * 17, 10, 15, 8, String(x), '', 3.2)), ...rd.map((x, i) => T('r' + i, 8 + i * 17, 24, 15, 8, String(x), 'pur', 3.2)),
            T('lo', 8, 36, 84, 7, `rounded profits: only every ${s.K}-th column of the table ⇒ ${s.K}× less work, loss ≤ K per item`, 'panel', 2.8)];
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Knapsack recursion?', o: ['$P(i,w) = max(P(i−1,w), P(i−1, w−w_i) + p_i)$ (second only if $w_i ≤ w$)', '$P(i,w) = P(i−1,w) + p_i$', '$P(i,w) = max(P(i,w−1), p_i)$', '$P(i,w) = P(i−1, w−w_i) ∨ P(i−1, w)$'], a: 0, why: 'Skip or take item $i$.' },
      { type: 'mc', q: 'Runtime of the weight-indexed knapsack DP?', o: ['$Θ(n·W)$, pseudo-polynomial', '$Θ(2^{n})$', '$Θ(n log n)$', '$Θ(n·W)$, polynomial in the input length'], a: 0, why: '$W$ is a number given with $log W$ bits.' },
      { type: 'mc', q: 'Does "take items with the best profit/weight ratio first" always give the optimum?', o: ['No, it can be arbitrarily bad', 'Yes', 'Yes, as long as W is large', 'Yes for integer weights'], a: 0, why: 'Script Abb. 7.4 counterexample.' },
      { type: 'cells', q: '$W = 4$, items (w, p): (1, 2), (3, 3). Fill row $i = 2$ ($w = 0 … 4$); row 1 is $0 2 2 2 2$.', cells: { heads: ['0', '1', '2', '3', '4'], rows: [{ l: 'i=1', a: ['=0', '=2', '=2', '=2', '=2'] }, { l: 'i=2', a: ['0', '2', '2', '3', '5'] }] }, why: '$w = 3$: max(2, 0 + 3) = 3; $w = 4$: max(2, 2 + 3) = 5.' },
    ],
  });
})();
