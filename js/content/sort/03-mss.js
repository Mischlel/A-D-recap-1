(function () {
  const { T, K } = AD;
  const A = [7, -11, 15, 110, -23, -3, 127, -12, 1];
  const n = A.length;
  const sum = (i, j) => A.slice(i, j + 1).reduce((a, b) => a + b, 0);
  const pre = [0]; A.forEach((v, i) => pre.push(pre[i] + v));
  const signC = v => v >= 0 ? 'ok' : 'bad';
  const CO = { y: 16, w: 9, h: 9, gap: 1, idx: true, fs: 3.2 };
  const bracket = (k, i, j, y, label, c) => {
    const xa = K.cellX(n, i, CO) - 4.5, xb = K.cellX(n, j, CO) + 4.5;
    return K.span(k, xa, xb, y, label, c || 'var(--hc)', false);
  };
  // Kadane frames
  const KAD = []; { let R = 0, M = 0, st = 0, bs = 0, be = -1; A.forEach((v, i) => { if (R + v > 0) { if (R === 0) st = i; R = R + v; } else { R = 0; st = i + 1; } if (R > M) { M = R; bs = st; be = i; } KAD.push({ R, M, st, bs, be }); }); }
  const SMALL = [3, -4, 5, -1, 2];
  const PAIRS = []; for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) PAIRS.push([i, j]);

  AD.module('sort', {
    id: 'mss', title: 'Maximum Subarray Sum', sub: 'One problem, four algorithms: Θ(n³) → Θ(n²) → Θ(n log n) → Θ(n)',
    glyph: 'Σ', shape: 'flower', tags: ['algorithm design', 'script 1.6'],
    steps: [
      {
        t: 'The problem: best contiguous stretch', mile: 'Problem',
        b: `<p>Given $a_1, …, a_n$, find indices $i ≤ j$ maximising $Σ_{k=i}^{j} a_k$. The empty sum (value 0) is allowed, so the answer is never negative.</p>
            <p>Interpretation: daily stock price changes; when should you have bought ($i$) and sold ($j$)?</p>
            <p><b>Tap two cells</b> to choose $i$ and $j$ and see the sum. Can you beat 226?</p>`,
        st: { i: 0, j: 3, pick: 0 },
        ctl: [{ act: 'Show the optimum', fn: s => { s.i = 2; s.j = 6; } }],
        v: (s, api) => {
          const a = Math.min(s.i, s.j), b = Math.max(s.i, s.j), v = sum(a, b);
          return [
            ...K.cells('a', A, { ...CO, cls: (k, x) => (k >= a && k <= b ? (x >= 0 ? 'okS' : 'badS') : signC(x)), on: k => { if (s.pick === 0) { s.i = k; s.j = k; s.pick = 1; } else { s.j = k; s.pick = 0; } api.draw(); } }),
            ...bracket('br', a, b, 15, null),
            T('sum', 30, 38, 40, 12, 'sum = ' + v, v === 226 ? 'okS big' : 'hl big', 4.4),
            T('hint', 10, 53, 80, 5, s.pick ? 'now tap the end j' : 'tap a start i', 'lb', 2.6),
          ];
        },
        tok: s => { const a = Math.min(s.i, s.j), b = Math.max(s.i, s.j); return { title: 'Your interval', toks: [['i = ' + (a + 1), 'blue'], ['j = ' + (b + 1), 'blue'], '⇒', ['Σ = ' + sum(a, b), sum(a, b) === 226 ? 'green' : 'yel']] }; },
      },
      {
        t: 'Algorithm 1 (naive): try every interval', mile: 'Θ(n³)',
        b: `<p>Loop over all starts $i$, all ends $j$, and add up $a_i + … + a_j$ from scratch. Play it on a small array: each frame is one interval.</p>
            <p>The sum in line 4 costs $j − i$ additions, so the total is $Σ_i Σ_j (j − i) = Θ(n^3)$ (Theorem 1.1).</p>`,
        st: { f: 0 }, sim: { n: PAIRS.length, ms: 520 },
        v: s => {
          const [i, j] = PAIRS[s.f]; let best = 0; PAIRS.slice(0, s.f + 1).forEach(([x, y]) => { best = Math.max(best, SMALL.slice(x, y + 1).reduce((p, q) => p + q, 0)); });
          const cur = SMALL.slice(i, j + 1).reduce((p, q) => p + q, 0);
          const o = { y: 14, w: 11, h: 10, gap: 1.5, idx: true };
          return [
            ...K.cells('s', SMALL, { ...o, cls: (k, x) => k >= i && k <= j ? 'solid' : signC(x) }),
            T('cur', 14, 34, 34, 10, 'S = ' + cur, 'hl big', 3.8), T('best', 52, 34, 34, 10, 'maxS = ' + best, 'okS big', 3.8),
            T('cnt', 14, 50, 72, 6, `interval ${s.f + 1} of ${PAIRS.length} = n(n+1)/2`, 'lb', 2.8),
          ];
        },
        lad: s => ({ title: 'MSS-Naiv', lines: ['maxS ← 0', 'for i ← 1 … n do', '  for j ← i … n do', '    S ← a_{i} + … + a_{j}   ▷ j−i additions', '    maxS ← max(maxS, S)', 'return maxS'], hl: [3, 4] }),
        tok: () => ({ title: 'Additions', toks: [['Σ_{i} Σ_{j≥i} (j−i)', 'blue'], '=', ['Θ(n³)', 'red']] }),
      },
      {
        t: 'Algorithm 2: prefix sums kill the inner loop', mile: 'Θ(n²)',
        b: `<p>Precompute $S_0 = 0$ and $S_j = a_1 + … + a_j$ in $O(n)$. Then every interval sum is <b>one subtraction</b>: $Σ_{k=i}^{j} a_k = S_j − S_{i−1}$.</p>
            <p>Still $Θ(n^2)$ pairs $(i, j)$, but only $O(1)$ each ⇒ $Θ(n^2)$ (Theorem 1.2). Choose an interval:</p>`,
        st: { i: 2, j: 6 }, ctl: [{ k: 'i', l: 'i', o: [1, 2, 3, 4, 5].map(x => [x - 1, String(x)]) }, { k: 'j', l: 'j', o: [5, 6, 7, 8, 9].map(x => [x - 1, String(x)]) }],
        v: s => {
          const i = Math.min(s.i, s.j), j = Math.max(s.i, s.j);
          const P = pre.slice(1);
          return [
            T('al', 1, 9, 7.5, 9, 'a', 'lb r', 3),
            ...K.cells('a', A, { x: 9.5, y: 9, w: 8.6, h: 9, gap: 1, fs: 3.1, cls: (k, x) => k >= i && k <= j ? 'hl' : '' }),
            T('pl', 1, 24, 7.5, 9, 'S', 'lb r', 3),
            ...K.cells('p', P, { x: 9.5, y: 24, w: 8.6, h: 9, gap: 1, fs: 3.1, idx: true, cls: k => k === j ? 'solid' : k === i - 1 ? 'warnS' : '' }),
            T('eq', 12, 44, 76, 11, `S_${j + 1} − S_${i} = ${pre[j + 1]} − ${pre[i]} = ${pre[j + 1] - pre[i]}`.replace(/_(\d+)/g, '_{$1}'), 'okS big', 3.6),
          ];
        },
        lad: () => ({ title: 'MSS-Präfix', lines: ['S_{0} ← 0;  for j: S_{j} ← S_{j−1} + a_{j}', 'for i ← 1 … n do', '  for j ← i … n do', '    maxS ← max(maxS, S_{j} − S_{i−1})'], hl: [3] }),
      },
      {
        t: 'Algorithm 3: divide and conquer', mile: 'Θ(n log n)',
        b: `<p>Cut the array in the middle. The best interval lies <b>left</b>, <b>right</b>, or <b>crosses</b> the cut.</p>
            <ul><li>Left and right: recursion.</li><li>Crossing: best <b>suffix</b> of the left half + best <b>prefix</b> of the right half, both in linear time.</li></ul>
            <p>$T(n) = 2T(n/2) + cn$ ⇒ $Θ(n log n)$ (Theorem 1.3).</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1300 },
        v: s => {
          const f = s.f, out = [];
          const xs = i => K.cellX(n, i, CO) + (i >= 4 ? 2.4 : -2.4) - 4.5;
          A.forEach((v, i) => {
            let c = signC(v);
            if (f === 1 && (i === 2 || i === 3)) c = 'blueS';
            if (f === 1 && i === 6) c = 'purS';
            if (f >= 2 && i >= 2 && i <= 3) c = 'blueS';
            if (f >= 2 && i >= 4 && i <= 6) c = 'purS';
            if (f >= 3 && i >= 2 && i <= 6) c = 'okS';
            out.push(T('a' + i, xs(i), 16, 9, 9, v, c, 3.2));
            out.push(T('ax' + i, xs(i), 25.6, 9, 4, String(i + 1), 'lb', 2.4));
          });
          out.push(T('cut', 44.4, 10, 1.2, 22, '', 'solid', 2));
          const lines = [
            ['split at the middle', 'hl'],
            ['left best: 125   ·   right best: 127', 'hl'],
            ['crossing: suffix 125 + prefix 101 = 226', 'pur'],
            ['answer = max(125, 127, 226) = 226', 'okS'],
          ];
          lines.slice(0, f + 1).forEach(([t, c], r) => out.push(T('ln' + r, 14, 33 + r * 6.3, 72, 5.4, t, c + ' pill', 2.8, 0)));
          return out;
        },
        lad: s => ({ title: 'MSS-DivideConquer', lines: ['if n = 1: return max(a_1, 0)', 'L ← MSS(left half)', 'R ← MSS(right half)', 'suf ← best suffix of left   ▷ O(n)', 'pre ← best prefix of right  ▷ O(n)', 'return max(L, R, suf + pre)'], hl: [[0], [1, 2], [3, 4], [5]][s.f] }),
        tok: () => ({ title: 'Recurrence', toks: [['T(n)', 'blue'], '=', ['2T(n/2)', 'pur'], '+', ['cn', 'yel'], '=', ['Θ(n log n)', 'green']] }),
      },
      {
        t: 'Algorithm 4: inductive scan (Kadane)', mile: 'Θ(n)',
        b: `<p>Keep two numbers while scanning left to right:</p>
            <ul><li>$randmax$: best sum of an interval <b>ending exactly at</b> position $i$,</li><li>$maxS$: best sum seen so far.</li></ul>
            <p>Update: $randmax ← max(randmax + a_i, 0)$ (a negative running sum is useless, restart), then $maxS ← max(maxS, randmax)$. One pass ⇒ $Θ(n)$.</p>`,
        st: { f: 0 }, sim: { n: n, ms: 900 }, badge: 'invariant-driven',
        v: s => {
          const k = KAD[s.f];
          return [
            ...K.cells('a', A, { ...CO, y: 10, cls: (i, x) => i === s.f ? 'solid' : i >= k.bs && i <= k.be && k.be <= s.f ? 'ok' : i > s.f ? 'dim' : '' }),
            K.ptr('pi', K.cellX(n, s.f, CO), 3.5, 'i', 'solid'),
            T('rl', 8, 32, 30, 8, 'randmax', 'lb r', 3.2), T('rv', 40, 32, 18, 8, String(k.R), k.R === 0 ? 'warn big' : 'hl big', 3.8),
            T('ml', 8, 43, 30, 8, 'maxS', 'lb r', 3.2), T('mv', 40, 43, 18, 8, String(k.M), 'okS big', 3.8),
            T('note', 62, 32, 32, 19, k.R === 0 ? 'running sum went ≤ 0 → restart' : 'extend the current run', 'panel wr', 2.7),
          ];
        },
        tok: s => { const k = KAD[s.f], prev = s.f ? KAD[s.f - 1].R : 0; return { title: 'Update at i = ' + (s.f + 1), toks: ['randmax', '=', 'max(', [String(prev), 'blue'], '+', [String(A[s.f]), A[s.f] >= 0 ? 'green' : 'red'], ',', ['0', ''], ')', '=', [String(k.R), 'yel']] }; },
        lad: s => ({ title: 'MSS-Induktiv', lines: ['randmax ← 0;  maxS ← 0', 'for i ← 1 … n do', '  randmax ← randmax + a_{i}', '  if randmax > maxS: maxS ← randmax', '  if randmax < 0: randmax ← 0', 'return maxS'], hl: [2, 3, 4] }),
        check: { type: 'num', q: 'Run the scan on $(4, −6, 3, 2, −1, 5)$. What is the final $maxS$?', a: 9, hint: 'randmax: 4, 0 (restart), 3, 5, 4, 9.', why: 'The best interval is $3 + 2 − 1 + 5 = 9$.' },
      },
      {
        t: 'Can we beat Θ(n)? No.', mile: 'Lower bound',
        b: `<p>Any correct algorithm must <b>read every element</b>: if it skipped $a_k$, an adversary could make $a_k$ huge (or tiny) and the output would be wrong. So every algorithm needs $Ω(n)$ steps, and the scan is <b>asymptotically optimal</b>.</p>
            <div class="box def"><span class="bt">Summary</span>naive $Θ(n^3)$ → prefix sums $Θ(n^2)$ → D&amp;C $Θ(n log n)$ → induction $Θ(n)$ = lower bound.</div>`,
        st: { big: false }, ctl: [{ act: 'Let the adversary choose ?', fn: s => { s.big = !s.big; } }],
        v: s => [
          ...K.cells('a', A.map((v, i) => i === 5 ? (s.big ? '1000' : '?') : v), { ...CO, cls: (i, x) => i === 5 ? (s.big ? 'warnS' : 'ghost') : signC(x) }),
          T('msg', 10, 36, 80, 12, s.big ? 'With a₆ = 1000 the answer is 1269, not 226. The unread cell changed everything.' : 'The algorithm never looked at a₆…', s.big ? 'bad wr' : 'panel wr', 3),
          ...['n³', 'n²', 'n log n', 'n'].map((t, i) => T('lad' + i, 10 + i * 21, 52, 18, 7, 'Θ(' + t + ')', i === 3 ? 'okS pill' : 'pill', 2.8, i * 90)),
        ],
      },
    ],
    recap: [
      { type: 'num', q: 'Maximum subarray sum of $(−2, 5, −1, 4, −10, 3)$? (empty sum allowed)', a: 8, hint: 'Try the scan: randmax = 0, 5, 4, 8, 0, 3.', why: '$5 − 1 + 4 = 8$.' },
      { type: 'mc', q: 'With prefix sums $S_j$, the sum $a_i + … + a_j$ equals …', o: ['$S_j − S_{i−1}$', '$S_j − S_i$', '$S_{j+1} − S_i$', '$S_j + S_{i−1}$'], a: 0, hint: '$S_j$ contains $a_1 … a_j$. Which prefix must you cut away?', why: 'Remove $a_1 … a_{i−1}$, i.e. $S_{i−1}$.' },
      { type: 'mc', q: 'In the divide-and-conquer algorithm, how is the best <b>crossing</b> interval found?', o: ['Best suffix of the left half + best prefix of the right half, linear time', 'Recursively on the middle third', 'By sorting both halves', 'By trying all pairs, $Θ(n^2)$'], a: 0, why: 'Both scans are linear, giving $T(n) = 2T(n/2) + cn$.' },
      { type: 'mc', q: 'Why is $Ω(n)$ a lower bound for every MSS algorithm?', o: ['An unread element could be arbitrarily large and change the answer', 'Because sorting needs $Ω(n log n)$', 'Because the output has size $n$', 'Because of the decision tree with $n!$ leaves'], a: 0, why: 'Adversary argument: every input position matters.' },
      { type: 'order', q: 'Order the four MSS algorithms from slowest to fastest.', items: ['naive', 'prefix sums', 'divide & conquer', 'inductive scan'], a: ['naive', 'prefix sums', 'divide & conquer', 'inductive scan'], keepOrder: false, why: '$n^3$, $n^2$, $n log n$, $n$.' },
    ],
  });
})();
