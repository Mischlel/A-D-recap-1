(function () {
  const { T, K } = AD;
  // recursion tree for MergeSort on 8 elements with check marks bubbling up
  const IN = [38, 27, 43, 3, 9, 82, 10, 19];
  function mtree(lo, hi, depth, f) {
    const seg = IN.slice(lo, hi), sorted = seg.slice().sort((a, b) => a - b);
    const lvlDone = 3 - depth; // leaves done at f>=1, depth2 at f>=2 ...
    const ok = f >= lvlDone + 1;
    const node = { id: lo + '_' + hi, t: (ok ? sorted : seg).join(' '), w: Math.max(6, seg.length * 4.4), box: 1, fs: 2.3, c: ok ? 'okS' : f === lvlDone ? 'hl' : '' };
    node.ch = hi - lo > 1 ? [mtree(lo, (lo + hi) >> 1, depth + 1, f), mtree((lo + hi) >> 1, hi, depth + 1, f)] : [];
    return node;
  }
  const fib = [0, 1, 1, 2, 3, 5, 8, 13, 21];

  AD.module('ind', {
    id: 'recursive', title: 'Correctness of Recursive Algorithms & DP', sub: 'Strong induction over the input size, Merge via a loop invariant, DP tables by induction over the fill order',
    glyph: '✓', shape: 'cookie', tags: ['proof strategy'],
    steps: [
      {
        t: 'Recursive algorithms: induction over the input size', mile: 'Strategy',
        b: `<p>To prove a recursive algorithm correct, use <b>strong induction over $n$</b> (the size of the input):</p>
            <ul><li><b>IA:</b> the base case of the recursion returns the right answer.</li><li><b>IH:</b> the algorithm is correct for all inputs of size $&lt; n$.</li><li><b>IS:</b> the recursive calls get smaller inputs ⇒ by IH their results are correct ⇒ show the combination step is correct.</li></ul>
            <p>MergeSort: the leaves are trivially sorted, and correct merges propagate correctness upward. Play it.</p>`,
        st: { f: 0 }, sim: { n: 5, ms: 1200 },
        v: s => [...K.tree('mt', mtree(0, 8, 0, s.f), { x0: 3, x1: 97, y0: 6, dy: 13, nh: 6.4, round: false }),
          T('cap', 8, 54, 84, 6, ['unsorted input', 'IA: single elements are sorted', 'IS: merging two sorted halves gives a sorted array', 'IS again on the next level', 'whole array sorted ⇒ correct for all n'][s.f], s.f === 4 ? 'okS' : 'panel', 2.7)],
        tok: () => ({ title: 'Strong IH', toks: [['correct for all sizes < n', 'blue'], '⇒', ['correct for n', 'green']] }),
      },
      {
        t: 'The combine step needs its own proof: Merge', mile: 'Merge',
        b: `<p>The IS for MergeSort relies on Merge being correct. Merge is a loop, so prove it with an invariant:</p>
            <div class="box def"><span class="bt">Invariant</span>before writing $B[k]$: $B[1..k−1]$ contains the $k−1$ smallest elements of both halves, in sorted order, and $A[i]$, $A[j]$ are the smallest remaining elements of the two halves.</div>
            <p>Maintenance: $min(A[i], A[j])$ is the smallest remaining element overall, so appending it keeps $B$ sorted and "smallest". Termination: $k − 1 = n$ ⇒ $B$ is the sorted union.</p>`,
        st: { f: 3 }, ctl: [{ k: 'f', l: 'k − 1 =', range: [0, 8, 1] }],
        v: s => {
          const L = [3, 27, 38, 43], R = [9, 10, 19, 82], all = [...L, ...R].sort((a, b) => a - b), B = all.slice(0, s.f);
          const out = [];
          L.forEach((v, k) => out.push(T('l' + v, 6 + k * 10, 6, 9, 8, v, B.includes(v) ? 'faint' : 'blue', 3.4)));
          R.forEach((v, k) => out.push(T('r' + v, 54 + k * 10, 6, 9, 8, v, B.includes(v) ? 'faint' : 'pur', 3.4)));
          for (let k = 0; k < 8; k++) out.push(T('b' + k, 9 + k * 10.2, 26, 9, 8, k < B.length ? B[k] : '', k < B.length ? 'okS' : 'ghost', 3.4));
          out.push(T('bl', 2, 26, 6, 8, 'B', 'lb', 3));
          out.push(T('inv', 8, 42, 84, 9, s.f < 8 ? `B[1..${s.f}] = the ${s.f} smallest, sorted ✓` : 'k − 1 = n: B is the merged, sorted array ✓', s.f < 8 ? 'ok' : 'okS', 3));
          return out;
        },
      },
      {
        t: 'Binary search, recursive version', mile: 'Binary search',
        b: `<p><b>BS(A, ℓ, r, b)</b>: if $ℓ &gt; r$ return "not found"; $m = ⌊(ℓ+r)/2⌋$; if $A[m] = b$ return $m$; if $b &lt; A[m]$ return BS(A, ℓ, m−1, b) else BS(A, m+1, r, b).</p>
            <p><b>Claim:</b> BS returns a position of $b$ in $A[ℓ..r]$ if one exists, otherwise "not found". Induction over the range size $r − ℓ + 1$: the recursive call has a strictly smaller range (IH applies), and sortedness guarantees $b$ cannot be in the discarded half.</p>`,
        st: {},
        v: () => [
          ...K.cells('b', [2, 5, 8, 12, 16, 23, 38, 56], { y: 12, w: 9, h: 9, idx: true, cls: i => i < 4 ? 'dim' : 'hl' }),
          T('m', 40, 26, 22, 6, 'b = 23 > A[4] = 12', 'warn pill', 2.8),
          T('r', 8, 38, 84, 9, 'recursive call on A[5..8]: smaller range ⇒ IH ⇒ correct', 'okS', 3),
        ],
      },
      {
        t: 'DP correctness = induction over the fill order', mile: 'DP',
        b: `<p>A DP table is filled in an order where each entry depends only on entries computed <b>earlier</b>. Proof: induction over that order. IA: the base entries are correct by definition. IS: the recurrence combines entries that are correct by IH, and the recurrence itself is justified by a case distinction on the optimal solution.</p>
            <p>Fibonacci bottom-up: $F[i] ← F[i−1] + F[i−2]$; arrows show the dependencies of the cell being filled.</p>`,
        st: { i: 5 }, ctl: [{ k: 'i', l: 'filling i =', range: [2, 8, 1] }],
        v: s => {
          const out = [];
          for (let k = 0; k <= 8; k++) out.push(T('f' + k, 6 + k * 10, 20, 9, 9, k <= s.i ? String(fib[k]) : '', k === s.i ? 'solid' : k < s.i ? (k >= s.i - 2 ? 'warn' : 'ok') : 'ghost', 3.6), T('fi' + k, 6 + k * 10, 30, 9, 4, 'F[' + k + ']', 'lb', 2.4));
          out.push(AD.Arr('d1', 6 + (s.i - 1) * 10 + 4.5, 19, 6 + s.i * 10 + 3, 19, 'var(--hc)', .5, { bend: -4, r1: .5, r2: .5 }));
          out.push(AD.Arr('d2', 6 + (s.i - 2) * 10 + 4.5, 19, 6 + s.i * 10 + 4.5, 19, 'var(--hc)', .5, { bend: -8, r1: .5, r2: .5 }));
          out.push(T('cap', 8, 42, 84, 8, `F[${s.i}] uses F[${s.i - 1}] and F[${s.i - 2}], both correct by IH`, 'ok', 3));
          return out;
        },
      },
      {
        t: 'Preview: invariants in graph algorithms', mile: 'Graphs',
        b: `<p>The same tool proves the big graph algorithms:</p>
            <ul><li><b>Dijkstra:</b> every vertex in the finished set $S$ has its final distance $d(s, v)$.</li><li><b>Bellman-Ford:</b> after round $k$, $T[v] ≤$ cost of a cheapest $s$-$v$ walk with ≤ $k$ edges, and $T[v]$ is always the cost of some walk.</li><li><b>DFS:</b> the parenthesis property of the $[pre, post]$ intervals.</li></ul>
            <p>You will meet them in the Graphs hub; the proof pattern is identical.</p>`,
        st: {},
        v: () => {
          const G = { nodes: { s: [16, 30], a: [40, 14], b: [40, 46], c: [66, 22], d: [84, 42] }, edges: [['s', 'a', 2], ['s', 'b', 5], ['a', 'c', 3], ['b', 'c', 1], ['a', 'b', 2], ['c', 'd', 4], ['b', 'd', 6]], directed: true };
          const S = new Set(['s', 'a', 'b']), D = { s: 0, a: 2, b: 4, c: 5, d: 9 };
          return [...K.graph('g', G, { node: id => ({ c: S.has(id) ? 'okS' : 'hl', sub: 'd = ' + D[id], sc: S.has(id) ? 'ok' : 'lb' }) }),
            AD.K.box('bx', 8, 6, 40, 48, 'var(--green)'), T('sl', 9, 7, 8, 5, 'S', 'tx big', 3.4)];
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Correctness of a recursive divide & conquer algorithm is usually proven by …', o: ['strong induction over the input size', 'a loop invariant on the call stack', 'checking all inputs of size ≤ 3', 'the master theorem'], a: 0, why: 'Recursive calls get smaller inputs, so the IH covers them.' },
      { type: 'mc', q: 'Which invariant proves Merge correct?', o: ['$B[1..k−1]$ holds the $k−1$ smallest elements of both halves, sorted', 'Both halves remain sorted', '$i + j = k$', '$B$ is a permutation of $A$'], a: 0, why: 'At termination $k − 1 = n$ gives the sorted union.' },
      { type: 'mc', q: 'Why must a DP table be filled in a specific order?', o: ['Each entry may only depend on entries that are already correct (induction over the fill order)', 'To save memory', 'Because the recursion is exponential', 'Order does not matter'], a: 0, why: 'Otherwise the IH would not cover the entries being used.' },
      { type: 'self', q: 'Sketch the correctness proof of MergeSort in 3–4 sentences.', sol: 'Strong induction over $n = r − ℓ + 1$. IA: $n ≤ 1$, the range is already sorted. IS: for $n ≥ 2$ both recursive calls get ranges of size $&lt; n$, so by IH both halves are sorted afterwards. Merge (proven via its loop invariant) combines two sorted halves into one sorted range. Hence the whole range is sorted.', rubric: ['induction over the size of the range', 'base case n ≤ 1', 'IH applied to both halves (smaller)', 'correctness of Merge used for the step'] },
    ],
  });
})();
