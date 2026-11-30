(function () {
  const { T, K } = AD;
  // who knows whom (1-indexed persons), star = 3
  const KN = { 1: [2, 3], 2: [3, 5], 3: [], 4: [1, 3], 5: [3, 4] };
  const knows = (a, b) => KN[a].includes(b);
  const POS = {}; [1, 2, 3, 4, 5].forEach((p, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; POS[p] = [50 + 22 * Math.cos(a), 30 + 20 * Math.sin(a)]; });
  // inductive star search with frames
  const FR = []; {
    let q = 0; const out = [];
    const snap = o => FR.push({ q, out: [...out], ...o });
    snap({ act: [1, 2, 3, 4, 5], msg: 'find the star among 5 persons', phase: 'start' });
    function rec(L) {
      if (L.length === 2) {
        const [a, b] = L; q++; snap({ act: L, ask: [a, b], ans: knows(a, b), msg: `base case: does ${a} know ${b}? ${knows(a, b) ? 'yes' : 'no'}`, phase: 'base' });
        q++; snap({ act: L, ask: [b, a], ans: knows(b, a), msg: `does ${b} know ${a}? ${knows(b, a) ? 'yes' : 'no'}`, phase: 'base' });
        const s = knows(a, b) && !knows(b, a) ? b : knows(b, a) && !knows(a, b) ? a : null;
        snap({ act: L, cand: s, msg: s ? `candidate: ${s}` : 'no star among the two', phase: 'base' });
        return s;
      }
      const x = L[L.length - 1], y = L[L.length - 2]; q++;
      const k = knows(x, y), send = k ? x : y;
      snap({ act: L, ask: [x, y], ans: k, msg: `does ${x} know ${y}? ${k ? 'yes ⇒ ' + x + ' is no star' : 'no ⇒ ' + y + ' is no star'}: send ${send} out`, phase: 'elim' });
      out.push(send);
      const rest = L.filter(p => p !== send);
      snap({ act: rest, msg: `recurse on ${rest.length} persons`, phase: 'elim' });
      const s = rec(rest);
      out.splice(out.indexOf(send), 1);
      if (!s) { snap({ act: L, msg: 'no candidate ⇒ no star', phase: 'check' }); return null; }
      q++; snap({ act: L, cand: s, ask: [s, send], ans: knows(s, send), msg: `check: does star-candidate ${s} know ${send}? ${knows(s, send) ? 'yes ✗' : 'no ✓'}`, phase: 'check' });
      q++; snap({ act: L, cand: s, ask: [send, s], ans: knows(send, s), msg: `check: does ${send} know ${s}? ${knows(send, s) ? 'yes ✓' : 'no ✗'}`, phase: 'check' });
      return !knows(s, send) && knows(send, s) ? s : null;
    }
    const s = rec([1, 2, 3, 4, 5]);
    snap({ act: [1, 2, 3, 4, 5], cand: s, star: s, msg: `${s} is the star, found with ${q} = 3·5 − 4 questions`, phase: 'done' });
  }
  function people(F, o = {}) {
    const out = [];
    [1, 2, 3, 4, 5].forEach(p => {
      const [x, y] = POS[p]; const active = F.act.includes(p);
      let c = active ? 'hl' : 'faint';
      if (F.cand === p) c = 'warnS'; if (F.star === p) c = 'okS';
      if (F.ask && F.ask.includes(p)) c = F.ask[0] === p ? 'blueS' : 'purS';
      out.push(T('p' + p, x - 4.5, y - 4.5, 9, 9, String(p), 'round big ' + c, 3.8));
    });
    if (F.ask) { const [a, b] = F.ask; out.push(AD.Arr('ask', POS[a][0], POS[a][1], POS[b][0], POS[b][1], F.ans ? 'var(--green)' : 'var(--red)', .6, { r1: 4.8, r2: 5, draw: true })); out.push(T('ans', 80, 6, 16, 7, F.ans ? 'yes' : 'no', F.ans ? 'okS pill' : 'badS pill', 3)); }
    out.push(T('qc', 4, 4, 20, 7, 'questions: ' + F.q, 'pill', 2.6));
    if (o.msg !== false) out.push(T('msg', 4, 53, 92, 7, F.msg, F.phase === 'done' ? 'okS' : F.phase === 'check' ? 'pur' : 'panel', 2.7));
    return out;
  }

  AD.module('ind', {
    id: 'star', title: 'Star Search (Starsuche)', sub: 'Designing an algorithm like an induction proof: from n(n−1) questions down to 3n − 4',
    glyph: '★', shape: 'burst', tags: ['lecture 1', 'inductive design'],
    steps: [
      {
        t: 'Who is the star?', mile: 'Problem',
        b: `<p>Among $n$ people $p_1, …, p_n$, a <b>star</b> $p_s$ is known by everyone, but knows nobody. The only allowed operation: ask $p_i$ "do you know $p_j$?".</p>
            <p>There can be <b>no</b> star, or exactly one, but never two: if $s$ and $t$ were both stars, $s$ would know $t$ (everyone knows $t$), contradicting that $s$ knows nobody. Arrows mean "knows".</p>`,
        st: {},
        v: () => {
          const out = [];
          Object.entries(KN).forEach(([a, bs]) => bs.forEach(b => out.push(AD.Arr('k' + a + b, POS[a][0], POS[a][1], POS[b][0], POS[b][1], +b === 3 ? 'var(--green)' : 'color-mix(in srgb,var(--ink) 35%,transparent)', .45, { r1: 4.8, r2: 5, bend: knows(+b, +a) ? 2 : 0, draw: true }))));
          [1, 2, 3, 4, 5].forEach(p => out.push(T('p' + p, POS[p][0] - 4.5, POS[p][1] - 4.5, 9, 9, String(p), 'round big ' + (p === 3 ? 'okS' : 'hl'), 3.8)));
          out.push(T('m', 4, 53, 92, 7, '3 is the star: 4 incoming arrows, no outgoing arrow', 'ok', 2.8));
          return out;
        },
        check: { type: 'mc', q: 'How many stars can a group have at most?', o: ['1', '0', '2', '$n$'], a: 0, why: 'Two stars would have to know each other, contradiction.' },
      },
      {
        t: 'Naive: ask everybody about everybody', mile: 'Naive',
        b: `<p>Fill the whole "knows" matrix: $n(n−1)$ questions (the diagonal is pointless). Then the star is the column full of "yes" whose row is all "no".</p>
            <p>For $n = 5$ that is 20 questions. Can induction do better?</p>`,
        st: { f: 0 }, sim: { n: 21, ms: 180 },
        v: s => {
          let c = 0;
          return K.table('m', {
            rows: 5, cols: 5, x: 20, y: 6, cw: 9, ch: 8, rowLab: i => 'p' + (i + 1) + ' knows', colLab: j => 'p' + (j + 1), lw: 14, hfs: 2.6,
            cell: (i, j) => { if (i === j) return { t: '—', c: 'lb' }; c++; if (c > s.f) return { t: '', c: 'ghost' }; const k = knows(i + 1, j + 1); return { t: k ? 'yes' : 'no', c: j === 2 ? (k ? 'okS' : 'bad') : k ? 'hl' : '', fs: 2.6 }; },
          }).concat([T('cnt', 20, 54, 60, 6, `questions so far: ${Math.min(s.f, 20)} / n(n−1) = 20`, 'pill', 2.8)]);
        },
      },
      {
        t: 'Inductive design, first try', mile: 'Try 1',
        b: `<p>Think like an induction step: solve the problem for $p_1 … p_{n−1}$ recursively, then deal with $p_n$:</p>
            <ol><li>find the star $p_s$ among $p_1 … p_{n−1}$: $F(n−1)$ questions,</li><li>check whether $p_s$ is still a star with $p_n$ around: 2 questions,</li><li>if not, check whether $p_n$ is the star: $2(n−1)$ questions.</li></ol>
            <p>Worst case $F(n) = F(n−1) + 2(n−1)$ ⇒ $F(n) = n(n−1)$. No gain: step 3 is too expensive.</p>`,
        st: { n: 6 }, ctl: [{ k: 'n', l: 'n =', o: [3, 4, 5, 6, 8] }],
        v: s => {
          const out = [];
          let F = 2;
          for (let k = 2; k <= s.n; k++) { if (k > 2) F += 2 * (k - 1); out.push(T('b' + k, 8 + (k - 2) * 12, 50 - F * .65, 9, F * .65, String(F), 'bar ' + (k === s.n ? 'badS' : 'warn'), 2.6)); out.push(T('l' + k, 8 + (k - 2) * 12, 51, 9, 4, 'n=' + k, 'lb', 2.4)); }
          return out;
        },
        tok: () => ({ title: 'Recurrence', toks: [['F(n)', 'blue'], '=', ['F(n−1)', 'pur'], '+', ['2(n−1)', 'red'], '⇒', ['n(n−1)', 'red']] }),
      },
      {
        t: 'The fix: never send the star away', mile: 'Trick',
        b: `<p>New step 0: before recursing, spend <b>one</b> question to pick the person we remove. Ask "does $p_n$ know $p_{n−1}$?"</p>
            <ul><li><b>yes</b> ⇒ $p_n$ knows someone ⇒ $p_n$ is no star ⇒ remove $p_n$,</li><li><b>no</b> ⇒ $p_{n−1}$ is not known by everyone ⇒ remove $p_{n−1}$.</li></ul>
            <p>The removed person is <b>never</b> the star, so expensive step 3 disappears. Play the full run:</p>`,
        st: { f: 0 }, sim: { n: FR.length, ms: 1300 },
        v: s => people(FR[s.f]),
        lad: s => ({ title: 'Star(p₁ … pₙ)', lines: ['if n = 2: ask both ways, done', 'ask pₙ → pₙ₋₁; send out a non-star q', 's ← Star(rest)                  ▷ F(n−1)', 'check s with q: 2 questions', 'return s (or "no star")'], hl: { start: [], base: [0], elim: [1, 2], check: [3], done: [4] }[FR[s.f].phase] }),
        tok: s => ({ title: 'Sent out (never the star)', toks: FR[s.f].out.length ? FR[s.f].out.map(p => [String(p), 'red']) : [['—', '']] }),
      },
      {
        t: 'Counting: F(n) = F(n−1) + 3 ⇒ 3n − 4', mile: '3n − 4',
        b: `<p>One question to choose the removed person, $F(n−1)$ for the rest, 2 questions to check the candidate against the removed person. With $F(2) = 2$:</p>
            <p>$F(n) = F(n−1) + 3 = F(n−2) + 2·3 = … = F(2) + 3(n−2) = 3n − 4$.</p>
            <p>Linear instead of quadratic. The design mirrors an induction proof: reduce $n$ to $n−1$ cheaply.</p>`,
        st: { n: 8 }, ctl: [{ k: 'n', l: 'n =', o: [4, 8, 16, 32] }],
        v: s => {
          const a = s.n * (s.n - 1), b = 3 * s.n - 4, mx = a;
          return [
            T('l1', 4, 12, 26, 9, 'naive n(n−1)', 'tx r', 3), T('b1', 32, 12, 62 * a / mx, 9, String(a), 'badS', 3.2),
            T('l2', 4, 26, 26, 9, 'inductive 3n−4', 'tx r', 3), T('b2', 32, 26, Math.max(4, 62 * b / mx), 9, String(b), 'okS', 3.2),
            T('r', 14, 44, 72, 8, `n = ${s.n}: ${(a / b).toFixed(1)}× fewer questions`, 'hl pill', 3),
          ];
        },
        tok: () => ({ title: 'Telescoping', toks: [['F(n)', 'blue'], '=', ['F(2)', 'pur'], '+', ['3(n−2)', 'yel'], '=', ['3n − 4', 'green']] }),
      },
    ],
    recap: [
      { type: 'num', q: 'How many questions does the improved star search need for $n = 10$?', a: 26, hint: '$3n − 4$', why: '$3·10 − 4 = 26$.' },
      { type: 'mc', q: 'Answer to "does $p_i$ know $p_j$?" is <b>no</b>. Who can be removed safely?', o: ['$p_j$, because not everybody knows $p_j$', '$p_i$, because $p_i$ knows nobody', 'Both', 'Nobody'], a: 0, why: 'A star is known by everybody, $p_i$ does not know $p_j$.' },
      { type: 'mc', q: 'Why does the first inductive attempt still need $n(n−1)$ questions?', o: ['If the removed person is the star, verifying it costs $2(n−1)$ questions', 'Because the base case is too large', 'Because the recursion has $n^2$ calls', 'It does not; it needs $3n − 4$'], a: 0, why: '$F(n) = F(n−1) + 2(n−1)$ telescopes to $n(n−1)$.' },
      { type: 'num', q: 'Naive number of questions for $n = 6$?', a: 30, why: '$n(n−1) = 30$.' },
    ],
  });
})();
