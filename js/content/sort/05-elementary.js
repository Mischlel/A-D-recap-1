(function () {
  const { T, K } = AD;
  const START = [5, 3, 7, 1, 4];
  const mk = a => a.map((v, i) => ({ id: i, v }));

  /* ---------- frame generators ---------- */
  function bubble(src) {
    const a = mk(src), n = a.length, F = []; let cmp = 0, sw = 0;
    const snap = (o) => F.push({ a: a.map(x => ({ ...x })), cmp, sw, ...o });
    snap({ hl: [], done: n, msg: 'start', line: 0 });
    for (let i = 1; i < n; i++) {
      for (let k = 0; k < n - i; k++) {
        cmp++; const bad = a[k].v > a[k + 1].v;
        snap({ hl: [k, k + 1], c: bad ? 'bad' : 'ok', done: n - i + 1, msg: `pass ${i}: A[${k + 1}] = ${a[k].v} ${bad ? '>' : '≤'} A[${k + 2}] = ${a[k + 1].v}`, line: 2 });
        if (bad) { [a[k], a[k + 1]] = [a[k + 1], a[k]]; sw++; snap({ hl: [k, k + 1], c: 'swap', done: n - i + 1, msg: 'swap!', line: 3 }); }
      }
      snap({ hl: [], done: n - i, msg: `after pass ${i}: the ${i} largest sit at the end, final`, line: 1 });
    }
    snap({ hl: [], done: 0, msg: `sorted: ${cmp} comparisons, ${sw} swaps`, line: 4, end: true });
    return F;
  }
  function selection(src) {
    const a = mk(src), n = a.length, F = []; let cmp = 0, sw = 0;
    const snap = o => F.push({ a: a.map(x => ({ ...x })), cmp, sw, ...o });
    snap({ hl: [], done: n, msg: 'start', line: 0 });
    for (let j = n - 1; j >= 1; j--) {
      let mx = 0;
      snap({ hl: [0], mx, done: j + 1, msg: `j = ${j + 1}: find the max of A[1..${j + 1}]`, line: 1 });
      for (let k = 1; k <= j; k++) {
        cmp++; if (a[k].v > a[mx].v) mx = k;
        snap({ hl: [k], mx, done: j + 1, msg: `compare with A[${k + 1}] = ${a[k].v} → max so far ${a[mx].v}`, line: 2 });
      }
      if (mx !== j) { [a[mx], a[j]] = [a[j], a[mx]]; sw++; }
      snap({ hl: [j], mx: j, c: 'swap', done: j, msg: `swap max ${a[j].v} into position ${j + 1}`, line: 3 });
    }
    snap({ hl: [], done: 0, msg: `sorted: ${cmp} comparisons, only ${sw} swaps`, line: 4, end: true });
    return F;
  }
  function insertion(src) {
    const a = mk(src), n = a.length, F = []; let cmp = 0, sw = 0;
    const snap = o => F.push({ a: a.map(x => ({ ...x })), cmp, sw, ...o });
    snap({ hl: [], sorted: 1, msg: 'A[1..1] is trivially sorted', line: 0 });
    for (let j = 1; j < n; j++) {
      const key = a[j]; let i = j - 1;
      snap({ hl: [j], lift: key.id, sorted: j, msg: `j = ${j + 1}: take key = ${key.v}`, line: 1 });
      while (i >= 0) {
        cmp++;
        if (a[i].v > key.v) { a[i + 1] = a[i]; a[i] = key; sw++; snap({ hl: [i + 1], lift: key.id, sorted: j, msg: `${a[i + 1].v} > ${key.v}: shift right`, line: 3 }); i--; }
        else { snap({ hl: [i], lift: key.id, sorted: j, msg: `${a[i].v} ≤ ${key.v}: stop`, line: 2 }); break; }
      }
      snap({ hl: [i + 1], sorted: j + 1, msg: `insert ${key.v}: A[1..${j + 1}] sorted`, line: 4 });
    }
    snap({ hl: [], sorted: n, msg: `sorted: ${cmp} comparisons, ${sw} shifts`, line: 5, end: true });
    return F;
  }
  const FR = { bubble: bubble(START), selection: selection(START), insertion: insertion(START) };

  const CODE = {
    bubble: ['for i ← 1 … n−1 do            ▷ pass i', '  (after pass i: i largest are final)', '  for k ← 1 … n−i do: compare A[k], A[k+1]', '    if A[k] > A[k+1]: swap them', 'return A'],
    selection: ['for j ← n down to 2 do', '  find index m of max in A[1..j]', '  (scan: j−1 comparisons)', '  swap A[m] ↔ A[j]', 'return A'],
    insertion: ['A[1..1] sorted', 'for j ← 2 … n do: key ← A[j]', '  i ← j−1; while i ≥ 1 and A[i] > key', '    A[i+1] ← A[i]; i ← i−1      ▷ shift', '  A[i+1] ← key', 'return A'],
  };
  function draw(F, alg) {
    const out = [], n = F.a.length, w = 12, gap = 3, x0 = 50 - (n * w + (n - 1) * gap) / 2, base = 46, mh = 34;
    F.a.forEach((x, i) => {
      const hgt = 6 + x.v / 7 * mh;
      let c = '';
      const fin = alg === 'insertion' ? (i < F.sorted) : (i >= F.done);
      if (fin) c = alg === 'insertion' ? 'blue' : 'ok';
      if (F.hl.includes(i)) c = F.c === 'bad' ? 'badS' : F.c === 'ok' ? 'okS' : F.c === 'swap' ? 'warnS' : 'solid';
      if (alg === 'selection' && F.mx === i && !F.end) c = 'purS';
      if (F.end) c = 'okS';
      const lifted = F.lift === x.id;
      out.push(T('bar' + x.id, x0 + i * (w + gap), base - hgt - (lifted ? 9 : 0), w, hgt, x.v, 'bar big ' + c + (lifted ? ' shadow' : ''), 3.6));
      out.push(T('ix' + i, x0 + i * (w + gap), base + 1, w, 4, String(i + 1), 'lb', 2.6));
    });
    out.push(T('msg', 6, 53, 88, 7, F.msg, F.end ? 'okS' : 'panel', 2.9));
    return out;
  }
  const algStep = (alg, extra) => ({
    st: { f: 0 }, sim: { n: FR[alg].length, ms: 750 },
    v: s => draw(FR[alg][s.f], alg),
    lad: s => ({ title: alg[0].toUpperCase() + alg.slice(1) + 'Sort', lines: CODE[alg], hl: FR[alg][s.f].line }),
    tok: s => { const F = FR[alg][s.f]; return { title: 'Counters', toks: [['comparisons ' + F.cmp, 'blue'], [(alg === 'insertion' ? 'shifts ' : 'swaps ') + F.sw, 'yel']] }; },
    ...extra,
  });

  AD.module('sort', {
    id: 'elementary', title: 'Bubble, Selection & Insertion Sort', sub: 'Three Θ(n²) sorts, their invariants, and how many comparisons vs. swaps each one spends',
    glyph: '⇅', shape: 'soft', tags: ['invariants', 'traces'],
    steps: [
      {
        t: 'Sorting = removing inversions', mile: 'Idea',
        b: `<p>An <b>inversion</b> is a pair $i &lt; j$ with $A[i] &gt; A[j]$. A sorted array has none; a reversed array has the maximum $n(n−1)/2$ (every pair).</p>
            <p>Swapping two <b>neighbours</b> that are out of order removes exactly one inversion. So any algorithm that only swaps neighbours (Bubble, Insertion) needs as many swaps as there are inversions: up to $Θ(n^2)$.</p>
            <p>Our running example: $A = [5, 3, 7, 1, 4]$. Tap the toggle to see its inversions.</p>`,
        st: { show: true }, ctl: [{ k: 'show', l: 'inversions', o: [[true, 'show'], [false, 'hide']] }],
        v: s => {
          const out = [...K.cells('c', START, { y: 30, w: 11, h: 11, gap: 4, idx: true, fs: 4.4 })];
          if (s.show) {
            let k = 0;
            for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (START[i] > START[j]) {
              const xa = K.cellX(5, i, { w: 11, gap: 4 }), xb = K.cellX(5, j, { w: 11, gap: 4 });
              out.push({ k: 'inv' + i + j, kind: 'path', d: `M${xa},29 Q${(xa + xb) / 2},${27 - (j - i) * 5 - k % 2 * 1.5} ${xb},29`, c: 'var(--red)', w: .45, draw: true });
              k++;
            }
            out.push(T('cnt', 30, 48, 40, 8, `${k} inversions`, 'bad big pill', 3.2));
          }
          return out;
        },
        tok: () => ({ title: 'Inversions of [5,3,7,1,4]', toks: [['(5,3)', 'red'], ['(5,1)', 'red'], ['(5,4)', 'red'], ['(3,1)', 'red'], ['(7,1)', 'red'], ['(7,4)', 'red']], note: 'Bubble and Insertion will need exactly 6 swaps / shifts.' }),
      },
      algStep('bubble', {
        t: 'BubbleSort: big values bubble to the right', mile: 'Bubble',
        b: `<p>Walk left to right, swap neighbours that are out of order. After pass 1 the maximum has bubbled to the end; after pass $j$ the $j$ largest are in $A[n−j+1..n]$, <b>final</b> (green).</p>
            <p>Comparisons: $(n−1) + … + 1 = Θ(n^2)$. Swaps = #inversions, up to $Θ(n^2)$.</p>`,
      }),
      algStep('selection', {
        t: 'SelectionSort: find the max, swap it once', mile: 'Selection',
        b: `<p>For $j = n$ down to 2: scan $A[1..j]$ for the maximum (purple) and swap it into position $j$. Same invariant as Bubble: the suffix is final.</p>
            <p>Always $Σ (j−1) = n(n−1)/2$ comparisons, but only <b>$n − 1$ swaps</b>, ideal when writes are expensive.</p>`,
        check: { type: 'mc', q: 'Selection sort (max version) on $[5, 3, 7, 1, 4]$. State after the iteration $j = 4$?', o: ['$[1, 3, 4, 5, 7]$', '$[5, 3, 4, 1, 7]$', '$[3, 4, 1, 5, 7]$', '$[1, 3, 5, 4, 7]$'], a: 0, hint: '$j = 5$: max 7 to position 5 → $[5, 3, 4, 1, 7]$. Now the max of $A[1..4]$ goes to position 4.', why: 'Max of $[5, 3, 4, 1]$ is 5 at index 1, swapped with $A[4] = 1$.' },
      }),
      algStep('insertion', {
        t: 'InsertionSort: grow a sorted prefix', mile: 'Insertion',
        b: `<p>Invariant: after step $j$, $A[1..j]$ is sorted (blue). Take the key $A[j]$, shift every larger element of the prefix one to the right, drop the key into the gap.</p>
            <div class="box warn"><span class="bt">Careful</span>The prefix is sorted but NOT necessarily the $j$ smallest of the whole array (unlike Bubble/Selection).</div>
            <p>Best case (already sorted): one comparison per key ⇒ $Θ(n)$. Worst case (reversed): $Θ(n^2)$.</p>`,
        check: { type: 'mc', q: 'InsertionSort on $[5, 3, 7, 1, 4]$: state right after the iteration $j = 4$ (inserting the 1)?', o: ['$[1, 3, 5, 7, 4]$', '$[1, 3, 4, 5, 7]$', '$[3, 5, 7, 1, 4]$', '$[1, 5, 3, 7, 4]$'], a: 0, hint: 'Before $j = 4$ the prefix is $[3, 5, 7]$. Insert 1; the 4 has not been touched yet.', why: '1 is shifted past 7, 5, 3 to the front. The last element 4 waits for $j = 5$.' },
      }),
      {
        t: 'Side by side: who spends what?', mile: 'Compare',
        b: `<p>All three are in-place ($O(1)$ extra memory) and $Θ(n^2)$ in the worst case. They differ in <b>comparisons vs. moves</b>:</p>
            <ul><li><b>Selection</b>: $Θ(n^2)$ comparisons always, $O(n)$ swaps.</li><li><b>Bubble</b>: $Θ(n^2)$ comparisons, swaps = inversions.</li><li><b>Insertion</b>: comparisons ≈ inversions + $n$, so $Θ(n)$ on sorted input. With <b>binary search</b> for the insert position only $O(n log n)$ comparisons, but shifting still costs $Θ(n^2)$ moves.</li></ul>
            <p>Pick an input to compare the counters.</p>`,
        st: { inp: 'rev' }, ctl: [{ k: 'inp', l: 'input', o: [['sorted', '1 2 3 4 5 6'], ['rand', '5 3 7 1 4 6'], ['rev', '6 5 4 3 2 1']] }],
        v: s => {
          const src = { sorted: [1, 2, 3, 4, 5, 6], rand: [5, 3, 7, 1, 4, 6], rev: [6, 5, 4, 3, 2, 1] }[s.inp];
          const R = { Bubble: bubble(src), Selection: selection(src), Insertion: insertion(src) };
          const out = [T('h1', 30, 5, 20, 5, 'comparisons', 'lb', 2.6), T('h2', 62, 5, 20, 5, 'swaps / shifts', 'lb', 2.6)];
          Object.entries(R).forEach(([name, F], r) => {
            const L = F[F.length - 1];
            out.push(T('nm' + r, 4, 12 + r * 14, 22, 9, name, 'tx r big', 3.2));
            out.push(T('cb' + r, 28, 12 + r * 14, Math.max(2, L.cmp * 1.6), 9, String(L.cmp), 'solid', 3));
            out.push(T('sb' + r, 62, 12 + r * 14, Math.max(2, L.sw * 1.6), 9, String(L.sw), 'warnS', 3));
          });
          return out;
        },
        tok: s => ({ title: 'Insertion-sort comparisons', badge: s.inp === 'sorted' ? 'best case Θ(n)' : s.inp === 'rev' ? 'worst case Θ(n²)' : '', toks: [['≈ inversions + n', 'blue']] }),
        check: { type: 'num', q: 'How many swaps does BubbleSort perform on the reversed array $[5, 4, 3, 2, 1]$?', a: 10, hint: 'Every pair is an inversion. How many pairs are there among 5 elements?', why: '$5·4/2 = 10$ inversions, each swap removes exactly one.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Which invariant holds after $j$ passes of BubbleSort?', o: ['The $j$ largest elements are in $A[n−j+1..n]$ in their final places', 'The $j$ smallest are in $A[1..j]$', '$A[1..j]$ is sorted but arbitrary', 'The middle part is sorted'], a: 0, why: 'Each pass carries the current maximum all the way to the right.' },
      { type: 'mc', q: 'Worst-case number of swaps: Selection vs. Bubble?', o: ['Selection $O(n)$, Bubble $Θ(n^2)$', 'Both $Θ(n^2)$', 'Selection $Θ(n^2)$, Bubble $O(n)$', 'Selection $O(1)$, Bubble $O(n log n)$'], a: 0, why: 'Selection swaps once per outer iteration; Bubble once per inversion.' },
      { type: 'text', q: 'Total comparisons of SelectionSort on any array of length $n$: $n(n−1)/$___', a: ['2'], hint: '$Σ_{j=2}^{n} (j − 1)$', why: '$1 + 2 + … + (n−1) = n(n−1)/2$, independent of the input.' },
      { type: 'multi', q: 'Which statements about InsertionSort are true?', o: ['After step $j$, $A[1..j]$ is sorted', '$A[1..j]$ need not contain the $j$ smallest elements', 'Binary search for the position gives $O(n log n)$ comparisons, but runtime stays $O(n^2)$', 'It needs $O(n)$ extra memory to shift'], a: [0, 1, 2], hint: 'Is shifting done in place?', why: 'Shifting happens inside $A$, so extra memory is $O(1)$.' },
      { type: 'mc', q: 'Best-case runtime of InsertionSort?', o: ['$Θ(n)$ on an already sorted array', '$Θ(n log n)$', '$Θ(n^2)$ always', '$Θ(1)$'], a: 0, why: 'Each key is compared once with its left neighbour and stays.' },
    ],
  });
})();
