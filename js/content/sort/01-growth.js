(function () {
  const { T, Ln, Circ, K } = AD;
  // plot frame shared by several steps
  const PX0 = 12, PY0 = 5, PW = 80, PH = 44;
  const px = (n, a, b) => PX0 + PW * (n - a) / (b - a);
  const py = (v, ymax) => Math.max(PY0 - .6, PY0 + PH - v / ymax * PH);
  const axes = (xl, yl) => [
    Ln('ax', PX0, PY0 + PH, PX0 + PW, PY0 + PH, 'var(--mut)', .3), Ln('ay', PX0, PY0, PX0, PY0 + PH, 'var(--mut)', .3),
    T('axl', PX0 + PW - 10, PY0 + PH + 1, 10, 4, xl, 'lb r', 2.6), T('ayl', 1, PY0 - 1, 10, 4, yl, 'lb r', 2.6),
  ];
  const curve = (k, f, a, b, ymax, c, w = .7, o = {}) => {
    const pts = []; for (let i = 0; i < 70; i++) { const n = a + (b - a) * i / 69; pts.push([px(n, a, b), py(f(n), ymax)]); }
    return AD.Curve(k, pts, c, w, o);
  };
  const lg = Math.log2;

  const GROW = [
    { k: 'lg', l: 'log n', f: n => lg(n), c: 'var(--green)' },
    { k: 'sq', l: '√n', f: n => Math.sqrt(n), c: 'var(--teal)' },
    { k: 'n', l: 'n', f: n => n, c: 'var(--blue)' },
    { k: 'nl', l: 'n log n', f: n => n * lg(n), c: 'var(--pur)' },
    { k: 'n2', l: 'n²', f: n => n * n, c: 'var(--yel)' },
    { k: 'e', l: '2ⁿ', f: n => Math.pow(2, n), c: 'var(--red)' },
  ];
  const fmtBig = v => v >= 1e6 ? v.toExponential(1).replace('e+', '·10^') : v >= 100 ? Math.round(v).toLocaleString('en') : (Math.round(v * 10) / 10).toString();

  const LADDER = ['1', 'log n', '√n', 'n', 'n log n', 'n²', 'n³', '2ⁿ', 'n!', 'nⁿ'];
  const SHUF = [5, 0, 8, 3, 9, 1, 7, 4, 2, 6];

  const PAIRS = {
    a: { g: 'n log n', f: 'n²', r: n => lg(n) / n, lim: '0', verdict: '$n log n ≤ O(n^2)$, but not Θ', tone: 'ok' },
    b: { g: '3n² + n', f: 'n²', r: n => (3 * n * n + n) / (n * n), lim: '3', verdict: '$3n^2 + n = Θ(n^2)$', tone: 'hl' },
    c: { g: '2ⁿ', f: 'n¹⁰', r: n => Math.pow(2, n) / Math.pow(n, 10), lim: '∞', verdict: '$2^n ≥ Ω(n^{10})$, but not O', tone: 'bad' },
  };

  AD.module('sort', {
    id: 'growth', title: 'Growth & O-Notation', sub: 'Why constants do not matter, O / Ω / Θ, the growth ladder, the limit test',
    glyph: 'Θ', shape: 'cookie', tags: ['definitions', 'exam classic'],
    steps: [
      /* 1 */
      {
        t: 'Runtime = number of elementary operations', mile: 'Model',
        b: `<p>We never time algorithms with a stopwatch. A stylised computer (memory cells + processor) executes <b>elementary operations</b>: read/write a cell, compare two numbers, add, multiply, …</p>
            <p>The <b>runtime</b> is the number of those operations. Press <b>Play</b> and watch a tiny program find the maximum of four numbers while the counter ticks.</p>
            <div class="box def"><span class="bt">Key fact</span>Any real machine is within constant factors of the model: $C_1·T_{model} ≤ T_{machine} ≤ C_2·T_{model}$. So constant factors are meaningless and we drop them.</div>`,
        st: { f: 0 }, sim: { n: 8, ms: 900 },
        v: s => {
          const A = [7, 3, 9, 4];
          const F = [
            { hl: [], cpu: 'idle', ops: 0, m: '–' },
            { hl: [0], cpu: 'read A[1] = 7', ops: 1, m: '7' },
            { hl: [1], cpu: 'read A[2] = 3', ops: 2, m: '7' },
            { hl: [0, 1], cpu: 'compare 3 > 7?  no', ops: 3, m: '7' },
            { hl: [2], cpu: 'read A[3] = 9', ops: 4, m: '7' },
            { hl: [2], cpu: 'compare 9 > 7?  yes → m = 9', ops: 6, m: '9' },
            { hl: [3], cpu: 'read 4, compare 4 > 9?  no', ops: 8, m: '9' },
            { hl: [], cpu: 'output m = 9', ops: 9, m: '9', done: true },
          ][s.f];
          return [
            T('memL', 6, 6, 30, 5, 'memory', 'lb l', 2.8),
            ...K.cells('mem', A, { x: 6, y: 12, w: 9, h: 9, gap: 1.2, idx: true, cls: i => F.hl.includes(i) ? 'solid' : '' }),
            T('busL', 47, 13, 12, 4, 'bus', 'lb', 2.6),
            AD.Arr('bus', 47, 17, 60, 17, 'var(--hc)', .5, { dash: '1 .8', flow: true }),
            T('cpu', 62, 10, 32, 14, F.cpu, 'panel wr mono', 2.9),
            T('cpuL', 62, 5.5, 32, 4, 'processor', 'lb', 2.6),
            T('mL', 6, 36, 23, 9, 'current max m', 'lb r', 2.9),
            T('m', 31, 36, 10, 9, F.m, F.done ? 'okS big' : 'hl big', 4),
            T('opsL', 52, 36, 18, 9, 'operations', 'lb r', 2.9),
            T('ops', 71, 34, 20, 13, String(F.ops), 'solid big', 6.5),
            T('foot', 6, 51, 88, 8, 'n numbers ⇒ about 2n operations ⇒ the runtime grows linearly', (F.done ? 'ok' : 'lb') + ' wr', 2.7),
          ];
        },
        tok: s => ({ title: 'Machine vs. model', badge: 'constants cancel', toks: [['C₁', 'pur'], '·', ['T_model', 'blue'], '≤', ['T_machine', 'yel'], '≤', ['C₂', 'pur'], '·', ['T_model', 'blue']], note: 'C₁, C₂ depend on the machine, never on the input. That is why we only care about growth.' }),
      },
      /* 2 */
      {
        t: 'Big-O: below a constant multiple, for every n', mile: 'O',
        b: `<p><b>Definition (script 1.4).</b> $g ≤ O(f)$ if there is a constant $C &gt; 0$ with $g(n) ≤ C·f(n)$ <b>for all</b> $n ∈ N$.</p>
            <p>Take $g(n) = 3n + 20$ and $f(n) = n$. Drag $C$: dots are $g(1), …, g(20)$; red ones still poke above $C·n$.</p>
            <div class="box tip"><span class="bt">Exam tip</span>To prove $g ≤ O(f)$, just <b>exhibit</b> one concrete $C$ and verify the inequality for every $n$. Divide by $f(n)$: $3 + 20/n ≤ 23$ for $n ≥ 1$, so $C = 23$ works.</div>`,
        st: { C: 6 }, ctl: [{ k: 'C', l: 'C =', range: [1, 26, 1] }],
        v: s => {
          const C = s.C, out = [...axes('n', 'value')], ymax = 90;
          out.push(curve('cf', n => C * n, 0, 21, ymax, 'var(--hc)', .7));
          out.push(T('cfl', 15, 5, 22, 5, 'C·n = ' + C + 'n', 'hl pill', 2.9));
          for (let n = 1; n <= 20; n++) {
            const g = 3 * n + 20, ok = g <= C * n;
            out.push(T('d' + n, px(n, 0, 21) - 1.1, py(g, ymax) - 1.1, 2.2, 2.2, '', 'round ' + (ok ? 'okS' : 'badS'), 2, n * 12));
          }
          return out;
        },
        cap: s => { const bad = AD.range(1, 20).filter(n => 3 * n + 20 > s.C * n).length; return bad ? `C = ${s.C}: still ${bad} value${bad > 1 ? 's' : ''} of n where 3n + 20 > ${s.C}n (worst at n = 1).` : `C = ${s.C}: 3n + 20 ≤ ${s.C}n for every n ≥ 1. So 3n + 20 ≤ O(n). ✓`; },
        tok: s => {
          const ok = s.C >= 23;
          return { title: 'Inequality check', badge: ok ? 'holds ∀n ✓' : 'fails at n = 1', toks: [['3n + 20', 'blue'], '≤', [s.C + '·n', 'pur'], '⇔', ['3 + 20/n', 'yel'], '≤', [String(s.C), ok ? 'green' : 'red']], note: ok ? 'Largest left side is at n = 1: 3 + 20 = 23 ≤ C.' : 'Left side is largest at n = 1 (value 23). C must be at least 23.' };
        },
        check: { type: 'num', q: 'What is the smallest integer $C$ with $3n + 20 ≤ C·n$ for all $n ≥ 1$?', a: 23, hint: 'Divide by n. Where is 3 + 20/n biggest?', why: '$3 + 20/n$ is maximal at $n = 1$ where it equals 23.' },
      },
      /* 3 */
      {
        t: 'Ω and Θ: the sandwich', mile: 'Ω · Θ',
        b: `<p>$g ≥ Ω(f)$ if some $c &gt; 0$ gives $g(n) ≥ c·f(n)$ for all $n$: a lower bound up to constants.</p>
            <p>$Θ(f) := O(f) ∩ Ω(f)$: $g$ is <b>sandwiched</b> between $c·f$ and $C·f$. Then $g$ and $f$ grow equally fast.</p>
            <p>Here $g(n) = n^2/2 + 3n$ and $f(n) = n^2$. Tune both slices of bread until the sandwich holds.</p>`,
        st: { c: .8, C: 2 }, ctl: [{ k: 'c', l: 'lower c', o: [.25, .5, .8] }, { k: 'C', l: 'upper C', o: [1, 2, 4] }],
        v: s => {
          const ymax = 260, a = 0, b = 16, out = [...axes('n', '')];
          const g = n => n * n / 2 + 3 * n;
          out.push(curve('up', n => s.C * n * n, a, b, ymax, 'var(--blue)', .6, { dash: '1.2 .8' }));
          out.push(curve('lo', n => s.c * n * n, a, b, ymax, 'var(--green)', .6, { dash: '1.2 .8' }));
          out.push(curve('g', g, a, b, ymax, 'var(--ink)', .9));
          const upOK = AD.range(1, 16).every(n => g(n) <= s.C * n * n), loOK = AD.range(1, 16).every(n => g(n) >= s.c * n * n);
          out.push(T('lu', 70, 6, 26, 5, `C·n² ${upOK ? '≥ g ✓' : '✗'}`, upOK ? 'blue pill' : 'bad pill', 2.8));
          out.push(T('lg', 70, 12, 26, 5, 'g = n²/2 + 3n', 'pill', 2.8));
          out.push(T('ll', 70, 18, 26, 5, `c·n² ${loOK ? '≤ g ✓' : '✗'}`, loOK ? 'ok pill' : 'bad pill', 2.8));
          return out;
        },
        cap: s => { const g = n => n * n / 2 + 3 * n; const up = AD.range(1, 16).every(n => g(n) <= s.C * n * n), lo = AD.range(1, 16).every(n => g(n) >= s.c * n * n); return up && lo ? `Sandwich holds: ${s.c}·n² ≤ g(n) ≤ ${s.C}·n², so g = Θ(n²).` : !up ? `C = ${s.C} is too small near n = 1: g(1) = 3.5 > ${s.C}.` : `c = ${s.c} is too big: g(n)/n² → 1/2, so the lower slice must stay ≤ 1/2.`; },
        tok: s => ({ title: 'Θ = O ∩ Ω', toks: [[s.c + '·n²', 'green'], '≤', ['n²/2 + 3n', 'blue'], '≤', [s.C + '·n²', 'pur']], badge: 'for all n ≥ 1' }),
      },
      /* 4 */
      {
        t: 'The growth race', mile: 'Race',
        b: `<p>Slide $n$ upward and watch the ranking freeze into the <b>growth ladder</b>. For small $n$, $n^2$ can even lose to $n log n$ with big constants, but asymptotically the order never changes.</p>
            <p>At $n = 64$: $log n = 6$, $n^2 ≈ 4000$, but $2^{n} ≈ 1.8·10^{19}$. Exponential runtimes are hopeless; that is why we chase polynomial algorithms.</p>`,
        st: { n: 8 }, ctl: [{ k: 'n', l: 'n up to', o: [4, 8, 16, 32, 64] }],
        v: s => {
          const b = s.n, ymax = b * b * 1.15, out = [...axes('n', '')];
          GROW.forEach((g, i) => out.push(curve('g' + g.k, n => g.f(Math.max(n, 1)), 1, b, ymax, g.c, .7)));
          GROW.forEach((g, i) => {
            const v = g.f(b);
            out.push(T('vl' + g.k, 17, 5 + i * 6.2, 12, 5.2, g.l, 'tx l', 2.8));
            out.push(T('vv' + g.k, 30, 5 + i * 6.2, 17, 5.2, fmtBig(v), 'pill', 2.6));
          });
          return out.concat(GROW.map((g, i) => ({ ...T('dot' + g.k, 14.5, 6.5 + i * 6.2, 2.2, 2.2, '', 'round', 2), bg: g.c })));
        },
        cap: s => `n = ${s.n}: 2ⁿ / n² = ${fmtBig(Math.pow(2, s.n) / (s.n * s.n))}`,
        tok: s => ({ title: 'Ladder (slowest → fastest)', toks: [['log n', 'green'], '<', ['√n', ''], '<', ['n', 'blue'], '<', ['n log n', 'pur'], '<', ['n²', 'yel'], '<', ['2ⁿ', 'red']] }),
      },
      /* 5 */
      {
        t: 'The full ladder, memorised', mile: 'Ladder',
        b: `<p>Press <b>Sort</b>: the tiles fly into ascending growth order. Each one is $≤ O$ of every tile to its right, and none is $Θ$ of another.</p>
            <ul><li>Polylog beats nothing: $(log n)^{k} ≤ O(n^{ε})$ for any $ε &gt; 0$.</li><li>Polynomials lose to exponentials: $n^{k} ≤ O(2^{n})$.</li><li>$n! ≤ O(n^{n})$, and $log(n!) = Θ(n log n)$.</li><li>$log_a n = log_b n / log_b a$: the base is just a constant, so we simply write $log n$.</li></ul>`,
        st: { sorted: false },
        ctl: [{ act: 'Sort ↑', fn: s => { s.sorted = true; } }, { act: 'Shuffle', sec: true, fn: s => { s.sorted = false; } }],
        v: s => {
          const order = s.sorted ? AD.range(0, 9) : SHUF;
          const out = [];
          order.forEach((li, pos) => {
            const row = pos < 5 ? 0 : 1, col = pos % 5;
            out.push(T('L' + li, 6 + col * 18, 14 + row * 20, 16, 11, LADDER[li], s.sorted ? (li < 4 ? 'ok' : li < 7 ? 'hl' : 'bad') : '', 4, pos * 40));
          });
          if (s.sorted) {
            for (let p = 0; p < 9; p++) { if (p === 4) continue; const r = p < 5 ? 0 : 1, c = p % 5; out.push(T('lt' + p, 6 + c * 18 + 15.6, 16.5 + r * 20, 3, 6, '<', 'tx big', 3.4)); }
            out.push(T('arrowWrap', 82, 26.5, 12, 6, '↵', 'tx', 3.2));
            out.push(T('lab1', 6, 50, 28, 6, 'polylog / linear', 'ok pill', 2.8), T('lab2', 36, 50, 28, 6, 'polynomial', 'hl pill', 2.8), T('lab3', 66, 50, 28, 6, 'exponential +', 'bad pill', 2.8));
          }
          return out;
        },
        cap: s => s.sorted ? 'Sorted by growth. Green = cheap, yellow = polynomial, red = infeasible for big n.' : 'Shuffled. Can you order them in your head before pressing Sort?',
      },
      /* 6 */
      {
        t: 'The limit test', mile: 'Limit',
        b: `<p>The fastest way to compare two functions: compute $lim_{n→∞} g(n)/f(n)$.</p>
            <ul><li>limit $0$ ⇒ $g ≤ O(f)$ but not $Θ$ ($g$ is strictly smaller),</li><li>limit $c ∈ (0, ∞)$ ⇒ $g = Θ(f)$,</li><li>limit $∞$ ⇒ $g ≥ Ω(f)$ but not $O$.</li></ul>
            <p>Pick a pair and press <b>Play</b> to let $n$ grow; the bar shows the ratio.</p>`,
        st: { p: 'a', f: 0 }, ctl: [{ k: 'p', l: 'pair', o: [['a', 'n log n vs n²'], ['b', '3n²+n vs n²'], ['c', '2ⁿ vs n¹⁰']], fn: s => { s.f = 0; } }], sim: { n: 8, ms: 650 },
        v: s => {
          const P = PAIRS[s.p], Ns = [2, 4, 8, 16, 32, 64, 128, 256], n = Ns[s.f];
          const r = P.r(n), shown = Math.min(r, 1e9);
          const bw = s.p === 'c' ? Math.min(80, Math.max(1.5, Math.log10(1 + shown) * 8)) : s.p === 'b' ? Math.min(80, shown / 4 * 80) : Math.min(80, shown * 80 * 1.6);
          return [
            T('g', 6, 6, 40, 9, 'g(n) = ' + P.g, 'hl big', 3.6), T('f', 54, 6, 40, 9, 'f(n) = ' + P.f, 'blue big', 3.6),
            T('nl', 6, 20, 30, 7, 'n = ' + n, 'tx l mono', 3.6),
            T('bar0', 6, 30, 88, 8, '', 'panel', 3),
            T('bar', 6, 30, Math.max(1.5, bw * 88 / 80), 8, '', P.tone === 'bad' ? 'badS' : P.tone === 'ok' ? 'okS' : 'solid', 3),
            T('rv', 6, 40, 88, 6, 'g/f = ' + (r > 1e6 ? r.toExponential(2) : r.toFixed(3)), 'tx mono', 3.2),
            T('lim', 6, 49, 88, 9, s.f === 7 ? 'limit = ' + P.lim + '  ⇒  ' + P.verdict : 'limit → ?', s.f === 7 ? P.tone + ' big' : 'ghost', 3.2),
          ];
        },
        tok: s => { const P = PAIRS[s.p]; return { title: 'Limit', toks: ['lim', ['g(n)', 'yel'], '/', ['f(n)', 'blue'], '=', [P.lim, P.tone === 'bad' ? 'red' : P.tone === 'ok' ? 'green' : 'pur']] }; },
        check: { type: 'mc', q: 'Which is true for $g(n) = n^{1.5}$ and $f(n) = n log n$?', o: ['$g ≥ Ω(f)$ but $g$ is not $O(f)$', '$g = Θ(f)$', '$g ≤ O(f)$ but not $Θ$', 'They are incomparable'], a: 0, hint: 'Compute $g/f = √n / log n$. Where does it go?', why: '$n^{1.5}/(n log n) = √n/log n → ∞$, so $g$ grows strictly faster.' },
      },
      /* 7 */
      {
        t: 'Simplifying: only the dominant term survives', mile: 'Rules',
        b: `<p>Rules you use in every runtime analysis:</p>
            <ul><li><b>Constants drop:</b> $5·f = Θ(f)$.</li><li><b>Sums:</b> $O(f) + O(g) = O(max(f, g))$, the biggest term wins.</li><li><b>Products:</b> $O(f)·O(g) = O(f·g)$ (nested loops multiply).</li><li><b>Transitivity:</b> $f ≤ O(g)$ and $g ≤ O(h)$ ⇒ $f ≤ O(h)$.</li></ul>
            <p>Click through the frames to watch $5n^3 + 2n^2 log n + 100$ collapse.</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1100 },
        v: s => {
          const f = s.f;
          const terms = [
            { k: 'a', t: f >= 2 ? 'n³' : '5n³', c: f >= 1 ? 'solid' : '' },
            { k: 'p1', t: '+', c: 'tx' },
            { k: 'b', t: '2n² log n', c: f >= 1 ? 'dim' : '' },
            { k: 'p2', t: '+', c: 'tx' },
            { k: 'c', t: '100', c: f >= 1 ? 'dim' : '' },
          ];
          const out = [];
          if (f < 3) {
            let x = 12; terms.forEach(tm => { const w = tm.c === 'tx' ? 5 : tm.k === 'b' ? 24 : 14; out.push(T('t' + tm.k, x, 18, w, 11, tm.t, tm.c + ' big', 4.2)); x += w + 2; });
            if (f >= 1) out.push(T('why1', 12, 34, 76, 6, 'n² log n ≤ O(n³) and 100 ≤ O(n³): dominated', 'lb', 2.8));
            if (f >= 2) out.push(T('why2', 12, 41, 76, 6, 'the factor 5 is a constant: drop it', 'lb', 2.8));
          } else {
            out.push(T('ta', 34, 18, 32, 14, 'Θ(n³)', 'okS big', 6));
            out.push(T('why3', 12, 38, 76, 6, '5n³ ≤ T(n) ≤ 107n³ for all n ≥ 1', 'ok pill', 3));
          }
          return out;
        },
        tok: s => ({ title: 'Collapse', toks: s.f < 1 ? [['5n³', 'blue'], '+', ['2n² log n', ''], '+', ['100', '']] : s.f < 2 ? [['5n³', 'hc'], '+', ['2n² log n', 'strike'], '+', ['100', 'strike']] : s.f < 3 ? [['5', 'strike'], ['n³', 'hc']] : ['T(n)', '=', ['Θ(n³)', 'green']] }),
      },
    ],
    recap: [
      { type: 'mc', q: 'Which statement matches the course definition of $g ≤ O(f)$?', o: ['There is $C &gt; 0$ with $g(n) ≤ C·f(n)$ for all $n ∈ N$', 'For every $C &gt; 0$: $g(n) ≤ C·f(n)$ for all $n$', '$g(n) ≤ f(n)$ for all large $n$', '$lim g/f = 1$'], a: 0, hint: 'One constant has to exist, it is not "for every constant".', why: 'O is an upper bound up to <b>one</b> constant factor, valid for all inputs sizes.' },
      { type: 'order', q: 'Order these functions by asymptotic growth, slowest first.', items: ['n log n', '√n', '2ⁿ', 'n²', 'log n', 'n!'], a: ['log n', '√n', 'n log n', 'n²', '2ⁿ', 'n!'], why: '$log n &lt; √n &lt; n log n &lt; n^2 &lt; 2^{n} &lt; n!$' },
      { type: 'mc', q: 'Is $2^{n+1} = Θ(2^{n})$?', o: ['Yes, $2^{n+1} = 2·2^{n}$ is a constant factor', 'No, the exponent is different', 'Only $O$, not $Ω$', 'Only $Ω$, not $O$'], a: 0, hint: 'Rewrite $2^{n+1}$ as a product.', why: '$2^{n+1} = 2·2^{n}$. (Careful: $2^{2n} = 4^{n}$ is NOT $Θ(2^{n})$!)' },
      { type: 'mc', q: '$lim_{n→∞} (log n)^{3} / n = ?$ What follows?', o: ['0, so $(log n)^3 ≤ O(n)$ and not Θ', '∞, so $(log n)^3 ≥ Ω(n)$', '3, so Θ', 'The limit does not exist'], a: 0, hint: 'Polylogs vs polynomials: who wins?', why: 'Any power of $log n$ grows slower than any $n^{ε}$, so the ratio tends to 0.' },
      { type: 'multi', q: 'Select all true statements.', o: ['$n^{2} + 1000n ≤ O(n^{2})$', '$log_{2} n = Θ(log_{10} n)$', '$n^{3} ≤ O(n^{2} log n)$', '$4^{n} ≤ O(2^{n})$'], a: [0, 1], hint: 'Bases of logs differ by a constant; bases of exponentials do not.', why: '$log_2 n = log_{10} n / log_{10} 2$ (constant factor). But $4^{n}/2^{n} = 2^{n} → ∞$, and $n^3/(n^2 log n) = n/log n → ∞$.' },
    ],
  });
})();
