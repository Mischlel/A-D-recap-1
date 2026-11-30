(function () {
  const { T, K } = AD;
  const fib = [0, 1, 1]; for (let i = 3; i <= 40; i++) fib[i] = fib[i - 1] + fib[i - 2];
  // full recursion tree for Fib(6)
  let id = 0;
  function rt(n, memo, seen) {
    const node = { id: 'c' + (id++), t: 'F' + n, ch: [] };
    if (memo && seen.has(n)) { node.c = 'ok'; return node; }
    seen.add(n);
    if (n > 2) { node.ch = [rt(n - 1, memo, seen), rt(n - 2, memo, seen)]; }
    return node;
  }
  const calls = n => n <= 2 ? 1 : 1 + calls(n - 1) + calls(n - 2);
  function colorDup(node, counts) { counts[node.t] = (counts[node.t] || 0) + 1; node.ch.forEach(c => colorDup(c, counts)); }

  AD.module('dp', {
    id: 'memo', title: 'Memoization & Bottom-Up', sub: 'Why naive recursion explodes, two ways to fix it, and the 5-step DP recipe',
    glyph: 'F(n)', shape: 'gem', tags: ['script 6.1–6.2', 'recipe'],
    steps: [
      {
        t: 'Naive recursion recomputes the same values', mile: 'Explosion',
        b: `<p>$F_1 = F_2 = 1$, $F_n = F_{n−1} + F_{n−2}$. The direct recursive program calls itself twice per level. Look at the call tree for $F_6$: $F_3$ appears three times, $F_2$ five times.</p>
            <p>The number of calls satisfies $T(n) ≥ T(n−1) + T(n−2)$, i.e. it grows like the Fibonacci numbers themselves: $Ω(1.5^{n})$. Exponential!</p>`,
        st: { n: 6 }, ctl: [{ k: 'n', l: 'n =', o: [4, 5, 6] }],
        v: s => { id = 0; const t = rt(s.n, false, new Set()); const cnt = {}; colorDup(t, cnt); (function paint(nd) { if (cnt[nd.t] > 1) nd.c = nd.t === 'F3' ? 'warnS' : 'hl'; nd.ch.forEach(paint); })(t); return [...K.tree('ft', t, { x0: 2, x1: 98, y0: 6, dy: 10.5, nw: 5.4, nh: 5.4, fs: 2.4 }), T('cnt', 30, 55, 40, 6, `${calls(s.n)} calls for F${s.n}`, 'badS pill', 2.8)]; },
        tok: s => ({ title: 'Calls', toks: [['T(n)', 'blue'], '≥', ['T(n−1) + T(n−2)', 'pur'], '⇒', ['Ω(1.5ⁿ)', 'red']] }),
      },
      {
        t: 'Fix 1: memoization (top-down)', mile: 'Memo',
        b: `<p>Keep the recursion, but remember every result in an array $memo[1..n]$. Before computing $F_k$, check whether it is already stored. Every value is computed <b>once</b> ⇒ $O(n)$ calls with real work.</p>
            <p>Green nodes are answered from the memo instantly; their subtrees disappear.</p>`,
        st: { n: 6 }, ctl: [{ k: 'n', l: 'n =', o: [4, 5, 6] }],
        v: s => { id = 0; const t = rt(s.n, true, new Set()); return [...K.tree('ft', t, { x0: 10, x1: 90, y0: 6, dy: 10.5, nw: 5.4, nh: 5.4, fs: 2.4 }), T('cnt', 30, 55, 40, 6, `${2 * s.n - 3} calls instead of ${calls(s.n)}`, 'okS pill', 2.8)]; },
        lad: () => ({ title: 'FibMemo(n)', lines: ['if memo[n] stored: return memo[n]', 'if n ≤ 2: f ← 1', 'else: f ← FibMemo(n−1) + FibMemo(n−2)', 'memo[n] ← f;  return f'] }),
      },
      {
        t: 'Fix 2: bottom-up (a table, no recursion)', mile: 'Bottom-up',
        b: `<p>Fill the table in an order where everything needed is already there: $F[1] ← 1$, $F[2] ← 1$, for $i = 3 … n$: $F[i] ← F[i−1] + F[i−2]$. $O(n)$ time.</p>
            <p>Bottom-up avoids recursion overhead and stack overflows, and often allows saving memory (here two variables suffice). Memoization only computes the entries that are actually needed.</p>`,
        st: { f: 0 }, sim: { n: 10, ms: 600 },
        v: s => {
          const n = 10, out = [];
          for (let i = 1; i <= n; i++) {
            const filled = i <= s.f + 2;
            out.push(T('b' + i, 4 + (i - 1) * 9.4, 20, 8.6, 9, filled ? String(fib[i]) : '', filled ? (i === s.f + 2 ? 'solid' : (i >= s.f && i < s.f + 2 ? 'warn' : 'ok')) : 'ghost', 3.4));
            out.push(T('bi' + i, 4 + (i - 1) * 9.4, 30, 8.6, 4, 'F[' + i + ']', 'lb', 2.3));
          }
          if (s.f > 0 && s.f + 2 <= n) out.push(T('eq', 20, 40, 60, 8, `F[${s.f + 2}] = F[${s.f + 1}] + F[${s.f}] = ${fib[s.f + 1]} + ${fib[s.f]} = ${fib[s.f + 2]}`, 'hl', 3));
          return out;
        },
      },
      {
        t: 'The 5-step recipe', mile: 'Recipe',
        b: `<p>Every DP solution in the exam is graded along these steps (script 6.2):</p>
            <ol><li><b>Subproblem</b>: define $DP[…]$ precisely in words.</li><li><b>Recursion</b> with base cases (justify with a case distinction).</li><li><b>Computation order</b> (bottom-up) or memoization.</li><li><b>Extract the solution</b> from the table (and backtrack if the object itself is wanted).</li><li><b>Runtime</b>: number of entries × cost per entry.</li></ol>`,
        st: { f: 0 }, sim: { n: 5, ms: 1100 },
        v: s => ['1 · subproblem', '2 · recursion + base', '3 · order', '4 · solution', '5 · runtime'].map((t, i) => T('r' + i, 10 + i * 2, 5 + i * 10.5, 76, 8.5, t, i < s.f ? 'ok' : i === s.f ? 'solid' : 'faint', 3.2, i * 60)),
        tok: s => ({ title: 'Fibonacci in the recipe', toks: [[['F[i] = i-th Fibonacci number', 'F[i] = F[i−1] + F[i−2], F[1] = F[2] = 1', 'i = 3, 4, …, n', 'answer F[n]', 'n entries × O(1) = O(n)'][s.f], 'pur']] }),
        check: { type: 'mc', q: 'Runtime of a DP with an $n × m$ table where each entry takes $O(1)$?', o: ['$O(nm)$', '$O(n + m)$', '$O(n^2 m^2)$', '$O(2^{n})$'], a: 0, why: '#entries × cost per entry.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Runtime of the naive recursive Fibonacci program?', o: ['Exponential, $Ω(1.5^{n})$', '$Θ(n)$', '$Θ(n^2)$', '$Θ(log n)$'], a: 0, why: '$T(n) ≥ T(n−1) + T(n−2)$.' },
      { type: 'mc', q: 'Difference between memoization and bottom-up?', o: ['Memoization keeps the recursion and caches results; bottom-up fills a table iteratively in a dependency-respecting order', 'They have different asymptotic runtimes for Fibonacci', 'Bottom-up needs recursion', 'Memoization needs no extra memory'], a: 0, why: 'Both are $O(n)$ for Fibonacci.' },
      { type: 'order', q: 'Order the DP recipe steps.', items: ['define the subproblem', 'recursion + base cases', 'computation order', 'read off the solution', 'runtime'], a: ['define the subproblem', 'recursion + base cases', 'computation order', 'read off the solution', 'runtime'], why: 'Script section 6.2.' },
      { type: 'num', q: 'How many calls does naive recursion make for $F_5$ (counting the call $F_5$ itself, base cases $n ≤ 2$)?', a: 9, hint: '$calls(n) = 1 + calls(n−1) + calls(n−2)$, $calls(1) = calls(2) = 1$.', why: 'calls: 1, 1, 3, 5, 9.' },
    ],
  });
})();
