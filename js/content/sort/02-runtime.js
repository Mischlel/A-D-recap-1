(function () {
  const { T, Ln, K } = AD;
  const lg = Math.log2;
  // recursion tree with branching b, depth d
  function rtree(b, d, lab, cls) {
    const mk = (lvl, id) => ({ id, t: lab(lvl), c: cls ? cls(lvl) : '', ch: lvl < d ? AD.range(0, b - 1).map(j => mk(lvl + 1, id + j)) : [] });
    return mk(0, 'r');
  }
  const sub = ['', 'n/2', 'n/4', 'n/8'];

  AD.module('sort', {
    id: 'runtime', title: 'Counting Runtime & Recurrences', sub: 'Loops → sums, halving → log, recursion trees, Karatsuba, master theorem',
    glyph: 'T(n)', shape: 'clover', tags: ['analysis'],
    steps: [
      {
        t: 'One loop: count how often the body runs', mile: 'Loops',
        b: `<p>Runtime analysis = <b>count</b> elementary operations as a function of $n$. For a simple loop, multiply: <i>#iterations × cost of the body</i>.</p>
            <p>Play the loop. Every lit cell is one execution of the body ($O(1)$ work). Total: $n$ executions ⇒ $Θ(n)$.</p>`,
        st: { n: 8, f: 0 }, ctl: [{ k: 'n', l: 'n =', o: [4, 6, 8, 10], fn: s => { s.f = 0; } }], sim: { n: s => s.n + 1, ms: 500 },
        v: s => [
          ...K.cells('c', AD.range(1, s.n), { y: 16, w: 7.5, h: 9, cls: i => i < s.f ? 'solid' : '' }),
          T('cnt', 34, 36, 32, 12, 'body runs: ' + s.f, s.f === s.n ? 'okS big' : 'hl big', 3.8),
          T('ft', 10, 52, 80, 6, s.f === s.n ? `total = n = ${s.n} → Θ(n)` : 'i = ' + Math.min(s.f + 1, s.n), 'lb', 3),
        ],
        lad: s => ({ title: 'Code', lines: ['s ← 0', 'for i ← 1 … n do', '    s ← s + i      ▷ O(1)', 'return s'], hl: s.f < s.n ? [1, 2] : [3] }),
        tok: s => ({ title: 'Count', toks: [['T(n)', 'blue'], '=', ['Σ', ''], ['1', 'yel'], '=', [String(s.n), 'pur'], '=', ['Θ(n)', 'green']] }),
      },
      {
        t: 'Nested loops: a triangle of work', mile: 'Σ i',
        b: `<p>The inner loop runs $n − i + 1$ times for each $i$. Total $= n + (n−1) + … + 1 = Σ_{i=1}^{n} i$.</p>
            <p>Gauss trick (press <b>Pair up</b>): flip a copy of the triangle and glue it on: an $n × (n+1)$ rectangle, so the triangle holds $n(n+1)/2 = Θ(n^2)$ cells.</p>`,
        st: { n: 6, pair: false }, ctl: [{ k: 'n', l: 'n =', o: [4, 5, 6, 7] }, { act: 'Pair up', fn: s => { s.pair = !s.pair; } }],
        v: s => {
          const n = s.n, out = [], c = 5.6, x0 = 50 - (n + 1) * (c + .5) / 2, y0 = 6;
          for (let i = 0; i < n; i++) for (let j = 0; j < n + 1; j++) {
            const inTri = j >= i && j < n;           // row i covers columns i..n-1  → n-i cells
            const inCopy = s.pair && j <= i;        // flipped copy fills 0..i
            if (inTri) out.push(T('a' + i + '_' + j, x0 + j * (c + .5), y0 + i * (c + .5), c, c, '', 'solid', 2, (i * n + j) * 8));
            if (inCopy) out.push(T('b' + i + '_' + j, x0 + j * (c + .5), y0 + i * (c + .5), c, c, '', 'warn', 2, 300 + (i * n + j) * 8));
          }
          for (let i = 0; i < n; i++) out.push(T('rl' + i, x0 - 10, y0 + i * (c + .5), 9, c, 'i=' + (i + 1), 'lb r', 2.4));
          out.push(T('res', 14, 52, 72, 8, s.pair ? `2·Σ = n(n+1) = ${n * (n + 1)}  ⇒  Σ = ${n * (n + 1) / 2}` : `Σ = ${n * (n + 1) / 2} body executions`, s.pair ? 'okS' : 'hl', 3));
          return out;
        },
        lad: () => ({ title: 'Code', lines: ['for i ← 1 … n do', '    for j ← i … n do', '        O(1) work'], hl: [1, 2] }),
        tok: s => ({ title: 'Sum', badge: 'Θ(n²)', toks: s.pair ? [['2', 'pur'], '·', ['Σ i', 'blue'], '=', ['n(n+1)', 'yel'], '⇒', ['Σ i', 'blue'], '=', ['n(n+1)/2', 'green']] : [['Σ_{i=1}^{n} (n−i+1)', 'blue'], '=', ['Σ_{i=1}^{n} i', 'yel']] }),
        check: { type: 'num', q: 'How often does the body of <code>for i←1..n: for j←1..i: for k←1..j</code> run when $n = 4$?', a: 20, hint: 'For fixed $i$, the inner two loops give $1 + 2 + … + i$. Sum that over $i = 1..4$.', why: '$Σ_{i} i(i+1)/2 = 1 + 3 + 6 + 10 = 20$. In general $Θ(n^3)$.' },
      },
      {
        t: 'Halving loops are logarithmic', mile: 'log n',
        b: `<p>If each iteration <b>halves</b> the remaining range, after $k$ rounds the size is $n/2^{k}$. The loop stops once that drops to 1, i.e. after $k = ⌊log_2 n⌋$ rounds.</p>
            <p>This is exactly binary search: $T(n) ≤ T(n/2) + c$ ⇒ $T(n) = Θ(log n)$.</p>`,
        st: { n: 64, f: 0 }, ctl: [{ k: 'n', l: 'n =', o: [16, 64, 256], fn: s => { s.f = 0; } }], sim: { n: s => lg(s.n) + 1, ms: 700 },
        v: s => {
          const n = s.n, out = [];
          for (let r = 0; r <= s.f; r++) {
            const sz = n / Math.pow(2, r), w = 84 * sz / n;
            out.push(T('h' + r, 8, 5 + r * 5.8, Math.max(1.2, w), 4.6, w > 8 ? String(sz) : '', r === s.f ? 'solid' : 'hl', 2.6));
            if (w <= 8) out.push(T('hr' + r, 8 + Math.max(1.2, w) + 1, 5 + r * 5.8, 16, 4.6, String(sz), 'tx l', 2.6));
          }
          return out;
        },
        cap: s => s.f === lg(s.n) ? `Reached size 1 after ${lg(s.n)} = log₂ ${s.n} halvings.` : `round ${s.f}: size ${s.n / Math.pow(2, s.f)}`,
        lad: s => ({ title: 'Code', lines: ['k ← n', 'while k > 1 do', '    k ← ⌊k/2⌋', '    O(1) work'], hl: s.f < lg(s.n) ? [1, 2] : [] }),
        tok: s => ({ title: 'Count', toks: [['n', 'blue'], '/', ['2^{k}', 'pur'], '=', ['1', 'yel'], '⇔', ['k', ''], '=', ['log₂ n', 'green']] }),
      },
      {
        t: 'Recursion tree for T(n) = 2T(n/2) + cn', mile: 'Tree',
        b: `<p>Draw every recursive call as a node holding the <b>non-recursive</b> work. Level $k$ has $2^{k}$ nodes of size $n/2^{k}$, so each level costs $2^{k}·c·n/2^{k} = cn$.</p>
            <p>There are $log_2 n + 1$ levels ⇒ $T(n) = cn·log_2 n + (\text{leaves})$ $= Θ(n log n)$. This is MergeSort.</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1000 },
        v: s => {
          const out = [...K.tree('rt', rtree(2, Math.min(s.f, 3), l => l === 0 ? 'cn' : 'c' + sub[l], l => l === s.f ? 'hl' : ''), { x0: 4, x1: 76, y0: 7, dy: 13, nw: 8.4, nh: 6, fs: 2.4, round: false })];
          for (let l = 0; l <= Math.min(s.f, 3); l++) out.push(T('ls' + l, 79, 4 + l * 13, 18, 6, `level ${l}: cn`, l === s.f ? 'solid pill' : 'pill', 2.5));
          if (s.f >= 3) out.push(T('sum', 26, 55, 48, 6, '(log₂ n + 1) levels × cn', 'okS pill', 2.8));
          return out;
        },
        tok: s => ({ title: 'Level sums', toks: s.f < 3 ? [['2^{k}', 'pur'], '·', ['c·n/2^{k}', 'blue'], '=', ['cn', 'yel']] : [['T(n)', 'blue'], '=', ['cn', 'yel'], '·', ['log₂ n', 'pur'], '+', ['c\'n', ''], '=', ['Θ(n log n)', 'green']] }),
        lad: () => ({ mode: 'deriv', title: 'Unrolling (n = 2^{k})', lines: [['T(n) = 2T(n/2) + cn', 'recurrence'], ['= 4T(n/4) + 2cn', 'insert once'], ['= 2^{i}T(n/2^{i}) + i·cn', 'pattern'], ['= n·T(1) + cn·log₂ n', 'i = log₂ n']] }),
      },
      {
        t: 'Karatsuba: three subproblems instead of four', mile: 'Karatsuba',
        b: `<p>School multiplication of two $n$-digit numbers splits each into halves and needs <b>4</b> half-size products ⇒ $T(n) = 4T(n/2) + cn = Θ(n^2)$.</p>
            <p>Karatsuba's trick: $a_1b_0 + a_0b_1 = a_0b_0 + a_1b_1 − (a_1 − a_0)(b_1 − b_0)$, so <b>3</b> products suffice ⇒ $T(n) = 3T(n/2) + cn = Θ(n^{log_2 3}) ≈ Θ(n^{1.585})$.</p>
            <p>Toggle the branching and count the leaves (= 1-digit multiplications) for $n = 8$.</p>`,
        st: { b: 3 }, ctl: [{ k: 'b', l: 'subproblems', o: [[4, '4 (school)'], [3, '3 (Karatsuba)']] }],
        v: s => {
          const t = rtree(s.b, 2, l => ['8', '4', '2'][l], l => l === 2 ? 'hl' : '');
          const leaves = Math.pow(s.b, 3);
          return [
            ...K.tree('kt', t, { x0: 3, x1: 97, y0: 6, dy: 13, nw: 4.6, nh: 5, fs: 2.4 }),
            T('lv', 6, 37, 88, 7.5, `each "2" node splits into ${s.b} one-digit products ⇒ leaves = ${s.b}³ = ${leaves}`, 'lb wr', 2.6),
            T('cmp', 14, 46.5, 72, 9.5, s.b === 4 ? 'n² = 64 one-digit products' : 'n^{log₂3} = 3^{log₂ 8} = 27 products', s.b === 4 ? 'bad big' : 'okS big', 3.2),
          ];
        },
        tok: s => ({ title: 'Recurrence', toks: [['T(n)', 'blue'], '=', [String(s.b), 'pur'], ['T(n/2)', 'blue'], '+', ['cn', 'yel'], '⇒', [s.b === 4 ? 'Θ(n²)' : 'Θ(n^{1.585})', s.b === 4 ? 'red' : 'green']] }),
        lad: () => ({ mode: 'deriv', title: 'Why log₂ 3?', lines: [['leaves = a^{depth} = 3^{log₂ n}', 'a = 3 subproblems'], ['3^{log₂ n} = n^{log₂ 3}', 'swap base and exponent'], ['log₂ 3 ≈ 1.585', 'between n and n²']] }),
      },
      {
        t: 'Master theorem: who dominates the levels?', mile: 'Master',
        b: `<p>For $T(n) = a·T(n/2) + Θ(n^{b})$ the work on level $k$ is $n^{b}·(a/2^{b})^{k}$: a <b>geometric</b> sequence.</p>
            <ul><li>$a/2^{b} &lt; 1$ (shrinking): the root dominates ⇒ $Θ(n^{b})$.</li><li>$a/2^{b} = 1$ (flat): all $log n$ levels equal ⇒ $Θ(n^{b} log n)$.</li><li>$a/2^{b} &gt; 1$ (growing): the leaves dominate ⇒ $Θ(n^{log_2 a})$.</li></ul>
            <p class="c-mut">In the exam you may also unroll or draw the tree; the shortcut is to check your answer.</p>`,
        st: { a: 2, b: 1 }, ctl: [{ k: 'a', l: 'a =', o: [1, 2, 3, 4] }, { k: 'b', l: 'b =', o: [0, 1, 2] }],
        v: s => {
          const q = s.a / Math.pow(2, s.b), L = 6, out = [];
          const vals = AD.range(0, L - 1).map(k => Math.pow(q, k)), mx = Math.max(...vals);
          vals.forEach((v, k) => {
            const hgt = 4 + v / mx * 36;
            out.push(T('bar' + k, 10 + k * 13.5, 46 - hgt, 10, hgt, '', 'bar ' + (q < 1 ? (k === 0 ? 'solid' : 'hl') : q > 1 ? (k === L - 1 ? 'badS' : 'warn') : 'ok'), 2.6));
            out.push(T('bl' + k, 10 + k * 13.5, 47, 10, 4, 'lvl ' + k, 'lb', 2.4));
          });
          const P = b => b === 0 ? '' : b === 1 ? 'n' : 'n²';
          const res = q < 1 ? `root-heavy ⇒ Θ(${P(s.b) || '1'})` : q === 1 ? `balanced ⇒ Θ(${P(s.b) ? P(s.b) + ' ' : ''}log n)` : `leaf-heavy ⇒ Θ(n^{log₂ ${s.a}})` + (s.a === 4 ? ' = Θ(n²)' : s.a === 2 ? ' = Θ(n)' : ' ≈ Θ(n^{1.585})');
          out.push(T('res', 10, 53, 80, 7, res, q < 1 ? 'solid' : q === 1 ? 'okS' : 'badS', 3));
          return out;
        },
        tok: s => { const q = s.a / Math.pow(2, s.b); return { title: 'Ratio per level', badge: q < 1 ? 'shrinks' : q === 1 ? 'constant' : 'grows', toks: [['a', 'pur'], '/', ['2^{b}', 'blue'], '=', [s.a + '/' + Math.pow(2, s.b), q < 1 ? 'blue' : q === 1 ? 'green' : 'red']] }; },
        check: { type: 'mc', q: 'Solve $T(n) = 4T(n/2) + n^2$.', o: ['$Θ(n^2 log n)$', '$Θ(n^2)$', '$Θ(n^3)$', '$Θ(n log n)$'], a: 0, hint: 'Compute $a/2^{b}$ with $a = 4$, $b = 2$.', why: '$a/2^{b} = 4/4 = 1$: every level costs $n^2$, there are $log n$ levels.' },
      },
      {
        t: 'Pitfall: loops whose body is not O(1)', mile: 'Pitfalls',
        b: `<p>Always ask what the body costs. Below, the outer loop runs $n$ times but the inner <code>while</code> doubles $j$, so it runs about $log_2 i$ times.</p>
            <p>Total $Σ_{i=1}^{n} log i = log(n!) = Θ(n log n)$. Upper bound: each term $≤ log n$. Lower bound: the last $n/2$ terms are each $≥ log(n/2)$.</p>
            <div class="box warn"><span class="bt">Classic trap</span>Two nested loops are <b>not</b> automatically $Θ(n^2)$. Count, do not guess.</div>`,
        st: { i: 8 }, ctl: [{ k: 'i', l: 'i =', o: [2, 4, 8, 16, 32] }],
        v: s => {
          const js = []; for (let j = 1; j < s.i; j *= 2) js.push(j);
          return [
            T('il', 6, 6, 22, 7, 'outer i = ' + s.i, 'hl', 3.2),
            ...K.cells('j', js, { y: 20, w: 9, h: 8, cls: () => 'solid' }),
            T('jl', 6, 32, 88, 6, `inner loop: j = 1, 2, 4, … < ${s.i} ⇒ ${js.length} iterations = log₂ ${s.i}`, 'lb', 2.8),
            T('sum', 14, 44, 72, 9, 'Σ log i = log(n!) = Θ(n log n)', 'okS big', 3.2),
          ];
        },
        lad: () => ({ title: 'Code', lines: ['for i ← 1 … n do', '    j ← 1', '    while j < i do', '        j ← 2·j'], hl: [2, 3] }),
      },
    ],
    recap: [
      { type: 'mc', q: 'What is the runtime of <code>for i←1..n: for j←1..n step i</code>? (the inner loop jumps by $i$)', o: ['$Θ(n log n)$', '$Θ(n^2)$', '$Θ(n)$', '$Θ(n√n)$'], a: 0, hint: 'For fixed $i$ the inner loop runs about $n/i$ times. Sum $n/i$.', why: '$Σ n/i = n·Σ 1/i = n·Θ(log n)$ (harmonic sum).' },
      { type: 'num', q: '$T(1) = 1$ and $T(n) = T(n/2) + 1$ for $n = 2^{k}$. What is $T(64)$?', a: 7, hint: 'Each halving adds 1. How many halvings from 64 to 1?', why: '$T(64) = 6 + T(1) = 7$. In general $log_2 n + 1$.' },
      { type: 'mc', q: '$T(n) = 2T(n/2) + 1$. Which bound is tight?', o: ['$Θ(n)$', '$Θ(log n)$', '$Θ(n log n)$', '$Θ(1)$'], a: 0, hint: 'Level costs: 1, 2, 4, … Who dominates?', why: '$a/2^{b} = 2/1 &gt; 1$: leaf-heavy, $Θ(n^{log_2 2}) = Θ(n)$.' },
      { type: 'mc', q: 'Karatsuba needs how many recursive multiplications of half size?', o: ['3', '4', '2', '$log_2 3$'], a: 0, why: '$a_0b_0$, $a_1b_1$ and $(a_1 − a_0)(b_1 − b_0)$.' },
      { type: 'text', q: 'Give the closed form of $Σ_{i=1}^{n} i$ (write it like <code>n(n+1)/2</code>).', a: ['n(n+1)/2', '(n(n+1))/2', 'n*(n+1)/2', '(n^2+n)/2', 'n(1+n)/2'], hint: 'Pair the first with the last term.', why: 'Gauss: $n$ pairs of sum $n+1$, counted twice.' },
    ],
  });
})();
