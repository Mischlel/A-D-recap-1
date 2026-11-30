(function () {
  const { T, K } = AD;
  const A = [2, 13, 17, 9, 11, 4, 78, 28, 15, 25, 99], n = A.length;
  const FR = []; {
    const M = [];
    FR.push({ i: -1, M: [], msg: 'M is empty' });
    A.forEach((x, i) => {
      let lo = 0, hi = M.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (M[mid] < x) lo = mid + 1; else hi = mid; }
      const old = M[lo]; M[lo] = x;
      FR.push({ i, M: M.slice(), pos: lo, msg: old === undefined ? `${x} extends the longest AT: length ${lo + 1}` : `${x} replaces ${old} at length ${lo + 1}: same length, smaller end` });
    });
  }
  const CO = { y: 8, w: 7.4, h: 8, gap: .9, idx: true, fs: 3.2 };

  AD.module('dp', {
    id: 'lis', title: 'Longest Increasing Subsequence', sub: 'Finding the right subproblem: smallest possible end of an increasing subsequence of each length, O(n log n)',
    glyph: '↗', shape: 'burst', tags: ['script 8.3'],
    steps: [
      {
        t: 'The problem and a wrong first subproblem', mile: 'Problem',
        b: `<p>Longest increasing subsequence (LAT) of $A = (2, 13, 17, 9, 11, 4, 78, 28, 15, 25, 99)$: e.g. $(2, 9, 11, 15, 25, 99)$, length <b>6</b>.</p>
            <p>"LAT of $A[1..i]$" is a bad subproblem: from LAT(4) of $(1, 2, 5, 3)$ = $(1, 2, 5)$ you cannot extend to $(1, 2, 3, 4)$ for $A = (1, 2, 5, 3, 4)$. We need to remember more, but not everything.</p>`,
        st: {},
        v: () => { const pick = [0, 3, 4, 8, 9, 10]; return [...K.cells('a', A, { ...CO, y: 18, cls: i => pick.includes(i) ? 'solid' : '' }), ...pick.slice(1).map((q, t) => AD.Arr('l' + t, K.cellX(n, pick[t], CO), 17, K.cellX(n, q, CO), 17, 'var(--hc)', .45, { bend: -3, r1: .5, r2: .5, draw: true, dl: t * 150 })), T('len', 34, 40, 32, 8, 'length 6', 'okS big', 3.4)]; },
      },
      {
        t: 'Remember the best ending for every length', mile: 'M[l]',
        b: `<p>Key insight (script 8.3): for each length $l$, keep only the <b>smallest possible last element</b> $M[l]$ of an increasing subsequence of length $l$ seen so far. A small end is always at least as good for extending later.</p>
            <p>Processing $A[i] = x$: find the first $l$ with $M[l] ≥ x$ and set $M[l] ← x$ (if none, append: a new longest length). $M$ stays <b>sorted</b>.</p>`,
        st: { f: 0 }, sim: { n: FR.length, ms: 1000 },
        v: s => {
          const F = FR[s.f], out = K.cells('a', A, { ...CO, cls: i => i === F.i ? 'solid' : i < F.i ? 'dim' : '' });
          for (let l = 0; l < 7; l++) out.push(T('m' + l, 14 + l * 11.5, 34, 10, 9, F.M[l] ?? '', F.M[l] == null ? 'ghost' : l === F.pos ? 'warnS big' : 'pur big', 3.6), T('ml' + l, 14 + l * 11.5, 44, 10, 4, 'M[' + (l + 1) + ']', 'lb', 2.4));
          out.push(T('msg', 6, 52, 88, 7, F.msg, 'panel', 2.8));
          return out;
        },
        tok: s => ({ title: 'Current answer', toks: [['LAT length = ' + FR[s.f].M.length, 'hc']] }),
      },
      {
        t: 'Binary search makes it O(n log n)', mile: 'Runtime',
        b: `<p>Because $M$ is sorted, the position for $x$ is found by <b>binary search</b> in $O(log n)$. $n$ elements ⇒ $O(n log n)$ total (a naive DP over "LAT ending at $i$" needs $Θ(n^2)$).</p>
            <p>The answer is the number of filled entries of $M$. To output the sequence itself, also store for each element its predecessor.</p>
            <div class="box warn"><span class="bt">Careful</span>$M$ itself is usually <b>not</b> an increasing subsequence of $A$ (e.g. $M$ can hold 4 although 4 appears after the elements following it in $M$).</div>`,
        st: {},
        v: () => [T('a', 10, 10, 80, 9, 'per element: binary search in M  →  O(log n)', 'hl', 3.2), T('b', 10, 24, 80, 9, 'n elements  →  O(n log n)', 'solid', 3.4), T('c', 10, 40, 80, 9, 'naive "LAT ending at i": Θ(n²)', 'bad', 3.2)],
        check: { type: 'text', q: 'Process $A = (3, 1, 4, 1, 5, 9, 2, 6)$. Final content of $M$? (e.g. <code>1 2 5 6</code>)', a: ['1 2 5 6', '1256'], norm: s => s.replace(/[^0-9]/g, ''), hint: 'After 3,1,4,1,5,9: M = (1, 4, 5, 9). Then 2 replaces 4, 6 replaces 9.', why: 'Length 4, e.g. (1, 4, 5, 6) or (3, 4, 5, 9).' },
      },
    ],
    recap: [
      { type: 'mc', q: 'What does $M[l]$ store?', o: ['The smallest possible last element of an increasing subsequence of length $l$ so far', 'The length of the LAT ending at $l$', 'The $l$-th element of the LAT', 'The number of increasing subsequences of length $l$'], a: 0, why: 'That is what makes $M$ sorted and the update local.' },
      { type: 'mc', q: 'Runtime of the LAT algorithm from the script?', o: ['$O(n log n)$', '$O(n)$', '$Θ(n^2)$ always', '$O(2^{n})$'], a: 0, why: 'Binary search per element.' },
      { type: 'num', q: 'Length of the LAT of $(5, 1, 6, 2, 7, 3, 8)$?', a: 4, why: 'E.g. (1, 2, 3, 8) or (5, 6, 7, 8).' },
      { type: 'mc', q: 'Is the final array $M$ always an increasing subsequence of $A$?', o: ['No, only its length is meaningful', 'Yes', 'Only if all elements are distinct', 'Only for even $n$'], a: 0, why: 'Entries of $M$ can come from different candidate sequences.' },
    ],
  });
})();
