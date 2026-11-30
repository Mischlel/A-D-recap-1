(function () {
  const { T, K } = AD;
  const START = [5, 3, 7, 1, 4, 6, 2];
  const n = START.length;
  // snapshots after each outer iteration j
  function bubbleSnaps() { const a = START.slice(), S = [a.slice()]; for (let j = 1; j < n; j++) { for (let i = 0; i < n - 1; i++) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; S.push(a.slice()); } return S; }
  function selSnaps() { const a = START.slice(), S = [a.slice()]; for (let j = n - 1; j >= 1; j--) { let m = 0; for (let k = 1; k <= j; k++) if (a[k] > a[m]) m = k; [a[m], a[j]] = [a[j], a[m]]; S.push(a.slice()); } return S; }
  function insSnaps() { const a = START.slice(), S = [a.slice()]; for (let j = 1; j < n; j++) { const key = a[j]; let i = j - 1; while (i >= 0 && a[i] > key) { a[i + 1] = a[i]; i--; } a[i + 1] = key; S.push(a.slice()); } return S; }
  const SN = { bubble: bubbleSnaps(), selection: selSnaps(), insertion: insSnaps() };
  const INV = {
    bubble: j => `after ${j} pass${j === 1 ? '' : 'es'}: the ${j} largest are final in A[${n - j + 1}..${n}]`,
    selection: j => `after ${j} iteration${j === 1 ? '' : 's'}: A[${n - j + 1}..${n}] holds the ${j} largest, sorted`,
    insertion: j => `after step j = ${j + 1}: A[1..${j + 1}] is sorted (not necessarily the smallest!)`,
  };
  const CO = { y: 18, w: 10, h: 10, gap: 1.6, idx: true, fs: 4 };
  const ids = {}; // stable keys per value
  const tiles = arr => arr.map((v, k) => T('v' + v, K.cellX(n, k, CO) - CO.w / 2, CO.y, CO.w, CO.h, v, '', 4));
  const idx = () => AD.range(0, n - 1).map(k => T('ix' + k, K.cellX(n, k, CO) - CO.w / 2, CO.y + CO.h + .6, CO.w, 4, String(k + 1), 'lb', 2.5));

  function view(alg, j) {
    const a = SN[alg][j], out = tiles(a);
    out.forEach((t, k) => {
      if (alg === 'insertion') t.c = k <= j ? 'blueS' : 'dim';
      else t.c = k >= n - j ? 'okS' : '';
    });
    out.push(...idx());
    if (j > 0 || alg === 'insertion') {
      const xa = alg === 'insertion' ? K.cellX(n, 0, CO) - 5 : K.cellX(n, n - j, CO) - 5, xb = alg === 'insertion' ? K.cellX(n, j, CO) + 5 : K.cellX(n, n - 1, CO) + 5;
      if (xb > xa) out.push(...K.span('sp', xa, xb, 16.5, alg === 'insertion' ? 'sorted prefix' : 'final suffix', alg === 'insertion' ? 'var(--blue)' : 'var(--green)', false));
    }
    out.push(T('inv', 6, 40, 88, 9, INV[alg](alg === 'insertion' ? j : j), alg === 'insertion' ? 'blue wr' : 'ok wr', 2.9));
    return out;
  }

  AD.module('ind', {
    id: 'sortinv', title: 'Invariants of the Sorting Algorithms', sub: 'State them precisely, prove maintenance, and know which ones are NOT invariants',
    glyph: '≤', shape: 'square', tags: ['exam favourite'],
    steps: [
      {
        t: 'BubbleSort: the suffix freezes', mile: 'Bubble',
        b: `<p><b>Invariant (script 3.1):</b> after $j$ passes, $A[n−j+1] ≤ … ≤ A[n]$, and every $A[i]$ with $i ≤ n−j$ is $≤ A[n−j+1]$. So the $j$ largest elements are at their final positions.</p>
            <p><b>Maintenance:</b> in pass $j+1$, nothing in the frozen suffix moves (no larger elements to its left), and the largest of $A[1..n−j]$ bubbles to position $n−j$. <b>Termination:</b> after $n$ passes everything is final.</p>`,
        st: { j: 0 }, ctl: [{ k: 'j', l: 'passes j =', range: [0, n - 1, 1] }],
        v: s => view('bubble', s.j),
        tok: s => ({ title: 'Frozen suffix', toks: [['A[' + (n - s.j + 1) + '..' + n + ']', 'green'], ['final', '']] }),
      },
      {
        t: 'SelectionSort: same invariant, fewer swaps', mile: 'Selection',
        b: `<p>Max-version from the lecture: for $j = n$ down to 2, swap the maximum of $A[1..j]$ into position $j$.</p>
            <p><b>Invariant:</b> after the iterations for $n, n−1, …, j+1$, the suffix $A[j+1..n]$ contains the $n−j$ largest elements in sorted order. Maintenance is immediate: the maximum of the unsorted part is the next largest overall.</p>`,
        st: { j: 0 }, ctl: [{ k: 'j', l: 'iterations =', range: [0, n - 1, 1] }],
        v: s => view('selection', s.j),
      },
      {
        t: 'InsertionSort: sorted, but not final', mile: 'Insertion',
        b: `<p><b>Invariant:</b> after step $j$, the prefix $A[1..j]$ is sorted and contains exactly the elements that were originally in $A[1..j]$.</p>
            <div class="box warn"><span class="bt">The classic wrong answer</span>"$A[1..j]$ contains the $j$ smallest elements." False! Watch: after step 2 the prefix is $[3, 5]$ although 1 and 2 are smaller.</div>
            <p><b>Maintenance:</b> shifting all elements $&gt; key$ one place right and inserting the key keeps the prefix sorted.</p>`,
        st: { j: 1 }, ctl: [{ k: 'j', l: 'after step j+1, j =', range: [0, n - 1, 1] }],
        v: s => view('insertion', s.j),
        check: { type: 'mc', q: 'Which statement is an invariant of InsertionSort after step $j$?', o: ['$A[1..j]$ is sorted', '$A[1..j]$ holds the $j$ smallest elements', '$A[j..n]$ is sorted', 'The $j$ largest elements are final'], a: 0, why: 'Only sortedness of the prefix; it can still change as later keys get inserted.' },
      },
      {
        t: 'Partition: two growing zones', mile: 'Partition',
        b: `<p>In <b>Aufteilen</b> with pivot $p = A[r]$, the script proves by induction over the repeat-loop:</p>
            <div class="box def"><span class="bt">Invariant</span>after line 8 in each round: $A[ℓ..i−1] ≤ p$ and $A[j+1..r−1] &gt; p$.</div>
            <p>When the loop ends ($i ≥ j$), every element left of $i$ is $≤ p$ and every element from $i$ to $r−1$ is $&gt; p$, so swapping $A[i] ↔ A[r]$ puts the pivot exactly in between.</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1300 },
        v: s => {
          const S = [[3, 6, 8, 5, 1, 7, 2, 9, 4], [3, 2, 8, 5, 1, 7, 6, 9, 4], [3, 2, 1, 5, 8, 7, 6, 9, 4], [3, 2, 1, 4, 8, 7, 6, 9, 5]];
          const IJ = [[2, 7], [3, 5], [4, 3], [4, 3]];
          const a = S[s.f], [i, j] = IJ[s.f], o = { y: 18, w: 8.6, gap: 1.2, idx: true };
          const out = a.map((v, k) => T('p' + v, K.cellX(9, k, o) - 4.3, 18, 8.6, 10, v, (s.f === 3 && k === 3) ? 'okS' : k === 8 ? 'warnS' : k + 1 < i ? 'blue' : (k + 1 > j && k < 8) ? 'pur' : '', 3.8));
          out.push(...AD.range(0, 8).map(k => T('ix' + k, K.cellX(9, k, o) - 4.3, 28.6, 8.6, 4, String(k + 1), 'lb', 2.4)));
          if (s.f < 3) { out.push(K.ptr('pi', K.cellX(9, i - 1, o), 11, 'i', 'blueS'), K.ptr('pj', K.cellX(9, j - 1, o), i === j ? 5.5 : 11, 'j', 'purS')); }
          out.push(T('inv', 6, 40, 88, 9, s.f < 3 ? `A[1..${i - 1}] ≤ 4   and   A[${j + 1}..8] > 4` : 'pivot 4 sits between the zones: final position k = 4', s.f < 3 ? 'panel' : 'okS', 3));
          return out;
        },
      },
      {
        t: 'Invariant detective', mile: 'Detective',
        b: `<p>Exam question type: "Here is a snapshot of an algorithm after a few steps; which algorithm can it be?" Look for the invariant fingerprint:</p>
            <ul><li>largest elements frozen at the end → Bubble or Selection,</li><li>sorted prefix, untouched suffix → Insertion,</li><li>small ones left, big ones right of a pivot → Partition.</li></ul>
            <p>Use the switch to compare the three snapshots after 3 iterations on the same input.</p>`,
        st: { alg: 'bubble' }, ctl: [{ k: 'alg', l: 'algorithm', o: [['bubble', 'Bubble'], ['selection', 'Selection'], ['insertion', 'Insertion']] }],
        v: s => view(s.alg, 3),
        check: { type: 'mc', q: 'Input $[5, 3, 7, 1, 4, 6, 2]$, snapshot $[1, 3, 5, 7, 4, 6, 2]$. Which algorithm after how many outer iterations?', o: ['InsertionSort after step $j = 4$', 'BubbleSort after 3 passes', 'SelectionSort after 3 iterations', 'Partition with pivot 2'], a: 0, why: 'The first four positions hold exactly the first four input values, sorted; the rest is untouched.' },
      },
    ],
    recap: [
      { type: 'mc', q: 'Invariant after $j$ passes of BubbleSort?', o: ['The $j$ largest elements are in $A[n−j+1..n]$ at their final places', 'The $j$ smallest are in $A[1..j]$', '$A[1..j]$ is sorted', 'The middle part is sorted'], a: 0, why: 'Each pass moves the current maximum to the right end of the unfinished part.' },
      { type: 'mc', q: 'True or false: "after step $j$ of InsertionSort, $A[1..j]$ contains the $j$ smallest elements".', o: ['False', 'True'], a: 0, fixed: true, why: 'Only true if the first $j$ input values happened to be the smallest.' },
      { type: 'mc', q: 'Partition invariant just before the final swap?', o: ['$A[ℓ..i−1] ≤ p$ and $A[i..r−1] &gt; p$', '$A[ℓ..i] &gt; p$', '$A$ is sorted', '$i = r$'], a: 0, why: 'That is why the pivot belongs at position $i$.' },
      { type: 'mc', q: 'Input $[3, 6, 1, 7, 2, 5]$, snapshot $[3, 2, 1, 5, 6, 7]$. Which algorithm produced it?', o: ['SelectionSort (max version) after 3 iterations', 'BubbleSort after 3 passes', 'InsertionSort after step $j = 4$', 'Partition with pivot 5'], a: 0, hint: 'Simulate a few steps. BubbleSort moves small elements left too.', why: 'Selection: 7↔5 → $[3, 6, 1, 5, 2, 7]$, 6↔2 → $[3, 2, 1, 5, 6, 7]$, 5 stays. Bubble after 3 passes would already be sorted; Insertion would have a sorted prefix $[1, 3, 6, 7]$.' },
    ],
  });
})();
