(function () {
  const { T } = AD;
  // derivation lines on the stage, revealed frame by frame
  const lines = (p, L, f, o = {}) => L.map((ln, i) => i > f ? null : T(p + i, o.x ?? 6, (o.y ?? 5) + i * (o.dy ?? 9), o.w ?? 88, o.h ?? 7.4, ln[0], 'mathline ' + (i === f ? (ln[1] || 'hl') : (ln[2] || '')), o.fs || 3.1)).filter(Boolean);

  const GAUSS = [
    ['Σ_{i=1}^{k+1} i', ''],
    ['= (Σ_{i=1}^{k} i) + (k+1)', 'hl'],
    ['= k(k+1)/2 + (k+1)          ← IH', 'warn'],
    ['= (k+1)(k + 2)/2', 'hl'],
    ['= (k+1)((k+1)+1)/2   ✓', 'okS'],
  ];
  const SQ = [
    ['Σ_{i=1}^{k+1} i² = Σ_{i=1}^{k} i² + (k+1)²', ''],
    ['= k(k+1)(2k+1)/6 + (k+1)²        ← IH', 'warn'],
    ['= (k+1)·[k(2k+1) + 6(k+1)]/6', 'hl'],
    ['= (k+1)(2k² + 7k + 6)/6', 'hl'],
    ['= (k+1)(k+2)(2k+3)/6   ✓', 'okS'],
  ];
  const BER = [
    ['(1+x)^{k+1} = (1+x)^{k}·(1+x)', ''],
    ['≥ (1 + kx)(1 + x)      ← IH, and 1+x ≥ 0', 'warn'],
    ['= 1 + x + kx + kx²', 'hl'],
    ['≥ 1 + (k+1)x   ✓      since kx² ≥ 0', 'okS'],
  ];

  AD.module('ind', {
    id: 'induction', title: 'Proof by Induction', sub: 'Domino principle, the IA/IH/IS template, sums, inequalities, and the classic traps',
    glyph: '⇶', shape: 'flower', tags: ['proof template', 'exercise 1.1 / 2.1'],
    steps: [
      {
        t: 'The domino principle', mile: 'Idea',
        b: `<p>To prove a statement $A(n)$ for <b>all</b> $n ≥ n_0$:</p>
            <ul><li><b>Base case (IA):</b> the first domino falls: $A(n_0)$ holds.</li><li><b>Step (IS):</b> every domino knocks over the next: $A(k) ⇒ A(k+1)$ for every $k ≥ n_0$.</li></ul>
            <p>Then all dominoes fall. Push the first one! Then try removing the base case or breaking one link.</p>`,
        st: { push: false, mode: 'ok' },
        ctl: [{ act: 'Push the first domino', fn: s => { s.push = !s.push; } }, { k: 'mode', l: 'scenario', o: [['ok', 'valid proof'], ['nobase', 'no base case'], ['gap', 'step fails at 4→5']], fn: s => { s.push = false; } }],
        v: s => {
          const out = [];
          for (let i = 0; i < 10; i++) {
            let fall = s.push && s.mode !== 'nobase';
            if (s.mode === 'gap' && i >= 5) fall = false;
            const c = fall ? 'solid domino' : (s.mode === 'gap' && i >= 5 && s.push ? 'bad domino' : 'hl domino');
            out.push({ ...T('d' + i, 8 + i * 8.6, 18, 3.4, 22, '', c, 2, fall ? i * 140 : 0), rot: fall ? 62 : 0 });
            out.push(T('dl' + i, 6 + i * 8.6, 43, 8, 5, 'A(' + (i + 1) + ')', 'lb', 2.4));
          }
          const msg = !s.push ? 'Ready…' : s.mode === 'ok' ? 'All dominoes fall: A(n) holds for all n ≥ 1.' : s.mode === 'nobase' ? 'Without the base case nothing ever starts falling: the step alone proves nothing.' : 'The step A(4) ⇒ A(5) fails: everything from A(5) on stays standing.';
          out.push(T('msg', 6, 52, 88, 7, msg, !s.push ? 'panel' : s.mode === 'ok' ? 'okS' : 'badS', 2.9));
          return out;
        },
        tok: () => ({ title: 'Principle', toks: [['A(n₀)', 'green'], '∧', ['∀k ≥ n₀: A(k) ⇒ A(k+1)', 'blue'], '⇒', ['∀n ≥ n₀: A(n)', 'hc']] }),
      },
      {
        t: 'Example: Gauss sum Σ i = n(n+1)/2', mile: 'Σ i',
        b: `<p><b>IA</b> ($n = 1$): $1 = 1·2/2$ ✓.</p><p><b>IH</b>: for some $k ≥ 1$: $Σ_{i=1}^{k} i = k(k+1)/2$.</p>
            <p><b>IS</b>: start with the <b>left side for k+1</b>, peel off the last term so the IH becomes usable, then simplify into the <b>right side for k+1</b>. Step through it.</p>`,
        st: { f: 0 }, sim: { n: GAUSS.length, ms: 1300 },
        v: s => lines('g', GAUSS, s.f, { y: 6, dy: 10.5, fs: 3.4 }),
        tok: s => ({ title: 'Goal of the step', badge: s.f === 4 ? 'reached ✓' : 'k → k+1', toks: [['Σ_{i=1}^{k+1} i', 'blue'], '=', ['(k+1)(k+2)/2', s.f === 4 ? 'green' : 'yel']] }),
        lad: () => ({ mode: 'deriv', title: 'Write-up skeleton', lines: [['IA: n = 1: 1 = 1·2/2', '✓'], ['IH: Σ_{i≤k} i = k(k+1)/2', 'for some k ≥ 1'], ['IS: split off (k+1), use IH', 'see stage'], ['⇒ A(n) for all n ≥ 1', 'induction principle']] }),
      },
      {
        t: 'Example: sum of squares (exercise 1.1)', mile: 'Σ i²',
        b: `<p>Same recipe, a bit more algebra. The trick in line 3 is to <b>factor out</b> $(k+1)$ early instead of expanding everything.</p>
            <div class="box tip"><span class="bt">Exam tip</span>Write what you want to reach next to the computation: $(k+1)(k+2)(2k+3)/6$. Then you know which factors to look for.</div>`,
        st: { f: 0 }, sim: { n: SQ.length, ms: 1400 },
        v: s => lines('q', SQ, s.f, { y: 6, dy: 10.5, fs: 3 }),
        tok: s => ({ title: 'Target', toks: [['(k+1)', 'hc'], ['(k+2)', 'pur'], ['(2k+3)', 'yel'], '/', ['6', '']] }),
        check: { type: 'mc', q: 'In the step for $Σ i^2$, why is $2k^2 + 7k + 6 = (k+2)(2k+3)$ the key line?', o: ['It produces exactly the factors of the target formula for $k+1$', 'It proves the base case', 'It is the induction hypothesis', 'It shows the sum is $Θ(n^3)$'], a: 0, why: 'The target is $(k+1)((k+1)+1)(2(k+1)+1)/6 = (k+1)(k+2)(2k+3)/6$.' },
      },
      {
        t: 'Inequalities: 2ⁿ > n² needs n ≥ 5', mile: '2ⁿ > n²',
        b: `<p>Exercise 2.1a: prove $2^{n} &gt; n^2$ for all $n ≥ 5$. The claim is <b>false</b> for $n = 2, 3, 4$, so the base case must be $n = 5$ ($32 &gt; 25$).</p>
            <p><b>IS</b>: $2^{k+1} = 2·2^{k} &gt; 2k^2 = k^2 + k^2 ≥ k^2 + 5k &gt; k^2 + 2k + 1 = (k+1)^2$, using $k ≥ 5$ twice. The step only works for large $k$; that is why the base case matters.</p>`,
        st: { n: 5 }, ctl: [{ k: 'n', l: 'n =', range: [1, 8, 1] }],
        v: s => {
          const out = [];
          for (let n = 1; n <= 8; n++) {
            const a = Math.pow(2, n), b = n * n, sc = 0.16;
            const ha = Math.max(3.6, Math.min(40, a * sc)), hb = Math.max(3.6, Math.min(40, b * sc));
            out.push(T('p' + n, 4 + (n - 1) * 11.6, 45 - ha, 4.8, ha, a > 99 ? '' : String(a), 'bar ' + (a > b ? 'okS' : 'badS') + (n === s.n ? ' ring' : ''), 2.2));
            out.push(T('q' + n, 9.2 + (n - 1) * 11.6, 45 - hb, 4.8, hb, String(b), 'bar hl' + (n === s.n ? ' ring' : ''), 2.2));
            out.push(T('x' + n, 4 + (n - 1) * 11.6, 46.5, 10, 4, 'n=' + n, 'lb', 2.3));
          }
          out.push(T('lg1', 4, 53, 30, 5, '2ⁿ', 'okS pill', 2.6), T('lg2', 36, 53, 30, 5, 'n²', 'hl pill', 2.6));
          return out;
        },
        cap: s => { const a = Math.pow(2, s.n), b = s.n * s.n; return `n = ${s.n}: 2ⁿ = ${a} ${a > b ? '>' : a === b ? '=' : '<'} n² = ${b}` + (s.n >= 5 ? ' ✓' : (s.n === 1 ? ' (true, but 2,3,4 fail!)' : ' ✗')); },
        lad: () => ({ mode: 'deriv', title: 'Induction step (k ≥ 5)', lines: [['2^{k+1} = 2·2^{k}', ''], ['> 2k² = k² + k²', 'IH'], ['≥ k² + 5k > k² + 2k + 1', 'k ≥ 5'], ['= (k+1)²  ✓', '']] }),
      },
      {
        t: 'Bernoulli: where the side condition is used', mile: 'Bernoulli',
        b: `<p>$(1+x)^{n} ≥ 1 + nx$ for all $n ∈ N$ and $x ≥ −1$.</p>
            <p>The step multiplies the IH by $(1+x)$. Multiplying an inequality keeps its direction <b>only because</b> $1 + x ≥ 0$. Spot exactly where each assumption enters, examiners check that.</p>`,
        st: { f: 0 }, sim: { n: BER.length, ms: 1400 },
        v: s => lines('b', BER, s.f, { y: 8, dy: 11, fs: 3.3 }),
        tok: s => ({ title: 'Assumptions used', toks: [['IH', s.f >= 1 ? 'yel' : ''], ['1 + x ≥ 0', s.f >= 1 ? 'pur' : ''], ['k·x² ≥ 0', s.f >= 3 ? 'green' : '']] }),
      },
      {
        t: 'Trap: proving it backwards', mile: 'Traps',
        b: `<p>Exercise 1.2 shows a "proof" of $1/√1 + … + 1/√n ≤ √n$ that starts from the claim for $k+1$ and transforms it until it reaches something true. That proves <b>nothing</b> (the claim is even false: $1 + 1/√2 &gt; √2$).</p>
            <p>Same as "$1 = 2$ ⇒ (×0) ⇒ $0 = 0$ ✓": a true conclusion does not make the start true. Always go <b>forwards</b>: from the IH to $A(k+1)$, or use genuine ⇔ at every step.</p>`,
        st: { dir: 'bad' }, ctl: [{ k: 'dir', l: 'direction', o: [['bad', 'goal ⇒ true'], ['good', 'IH ⇒ goal']] }],
        v: s => {
          const bad = s.dir === 'bad';
          return [
            T('a', 8, 8, 84, 9, bad ? 'A(k+1)   (what we want)' : 'IH: A(k)   (what we know)', bad ? 'warn' : 'ok', 3.2),
            T('b', 8, 24, 84, 9, '… transformations …', 'panel', 3.2),
            T('c', 8, 40, 84, 9, bad ? 'something true, e.g. 0 = 0' : 'A(k+1)   ✓', bad ? 'bad' : 'okS', 3.2),
            AD.Arr('ar1', 50, 17.5, 50, 23.5, bad ? 'var(--red)' : 'var(--green)', .6),
            AD.Arr('ar2', 50, 33.5, 50, 39.5, bad ? 'var(--red)' : 'var(--green)', .6),
            T('v', 8, 53, 84, 6, bad ? 'invalid: implications run the wrong way' : 'valid: every arrow starts at something already known', bad ? 'badS' : 'okS', 2.8),
          ];
        },
        check: { type: 'mc', q: 'A proof shows "$A(k+1)$ ⇒ … ⇒ $0 ≤ 1$". What can you conclude?', o: ['Nothing about $A(k+1)$', '$A(k+1)$ is true', '$A(k+1)$ is false', 'The base case holds'], a: 0, why: 'From a false statement you can derive true ones. Only forward reasoning (or genuine equivalences) proves $A(k+1)$.' },
      },
    ],
    recap: [
      { type: 'order', q: 'Put the parts of an induction proof in the right order.', items: ['Base case A(n₀)', 'Hypothesis: assume A(k)', 'Step: derive A(k+1) using the hypothesis', 'Conclude: A(n) for all n ≥ n₀'], a: ['Base case A(n₀)', 'Hypothesis: assume A(k)', 'Step: derive A(k+1) using the hypothesis', 'Conclude: A(n) for all n ≥ n₀'], why: 'IA → IH → IS → conclusion.' },
      { type: 'num', q: 'Smallest $n_0$ such that $2^{n} &gt; n^2$ holds for <b>all</b> $n ≥ n_0$?', a: 5, hint: 'Check $n = 4$: $16$ vs $16$.', why: '$n = 4$ gives equality, $n = 5$: $32 &gt; 25$, and the step works for $k ≥ 5$.' },
      { type: 'mc', q: 'In the Bernoulli step, why is $x ≥ −1$ needed?', o: ['To multiply the IH by $1 + x$ without flipping the inequality', 'To make the base case work', 'Because $x^2 ≥ 0$ fails otherwise', 'It is not needed'], a: 0, why: 'Multiplying by a negative number would reverse "≥".' },
      { type: 'text', q: 'In the step for $Σ_{i=1}^{k+1} i$, after using the IH you have $k(k+1)/2 + (k+1)$. Simplify (e.g. <code>(k+1)(k+2)/2</code>).', a: ['(k+1)(k+2)/2', '(k+2)(k+1)/2', '(k^2+3k+2)/2'], hint: 'Factor out $(k+1)$.', why: '$(k+1)(k/2 + 1) = (k+1)(k+2)/2$.' },
      { type: 'mc', q: 'A classmate proves the step by starting from $A(k+1)$ and simplifying until $0 ≤ 1$. Verdict?', o: ['Invalid unless every step is a genuine equivalence', 'Valid, the result is true', 'Valid if the base case holds', 'Invalid because $0 ≤ 1$ is false'], a: 0, why: 'Implications must go from known facts to the goal.' },
    ],
  });
})();
