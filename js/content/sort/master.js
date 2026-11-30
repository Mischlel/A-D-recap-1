(function () {
  const arr = (label, xs) => ({ rows: [{ l: label, a: xs.map(String) }], heads: xs.map((_, i) => String(i + 1)) });
  AD.master('sort', {
    intro: 'Seven exam-style exercises covering growth rates, runtime counting, recurrences, search and every sorting algorithm. Points: full on the first correct answer, half on the second.',
    exercises: [
      {
        title: 'Order of growth', intro: 'Classic first exam task: compare functions asymptotically.',
        parts: [
          { type: 'order', pts: 3, q: 'Order by asymptotic growth, slowest first. (No two are Θ of each other.)', items: ['log(n³)', '√n', 'n / log n', 'log(n!)', 'n^{1.5}', '2^{√n}', 'n!'], a: ['log(n³)', '√n', 'n / log n', 'log(n!)', 'n^{1.5}', '2^{√n}', 'n!'], hint: 'Simplify first: $log(n^3) = 3 log n$ and $log(n!) = Θ(n log n)$. Then compare exponents.', why: '$3log n &lt; n^{0.5} &lt; n/log n &lt; n log n &lt; n^{1.5} &lt; 2^{√n} &lt; n!$. For $2^{√n}$ vs $n^{1.5} = 2^{1.5 log n}$ compare exponents: $√n ≫ 1.5 log n$.' },
          { type: 'multi', pts: 2, q: 'Select all true statements.', o: ['$n^{2} + n log n = Θ(n^2)$', '$2^{n+5} ≤ O(2^{n})$', '$n^{log 3} ≤ O(n^{1.5})$ (log base 2)', '$(log n)^{100} ≤ O(√n)$'], a: [0, 1, 3], hint: '$log_2 3 ≈ 1.585$.', why: '$2^{n+5} = 32·2^{n}$. $n^{1.585}$ is NOT $O(n^{1.5})$. Polylog beats any polynomial.' },
        ],
        sol: '<p>Rewrite everything as $2^{(…)}$ or compare limits. $log(n^3) = 3log n$; $√n/(3 log n) → ∞$; $(n/log n)/√n = √n/log n → ∞$; $log(n!) = Θ(n log n)$ beats $n/log n$; $n^{1.5}/(n log n) = √n/log n → ∞$; $2^{√n}/n^{1.5} = 2^{√n − 1.5 log n} → ∞$; finally $n! ≥ (n/2)^{n/2} = 2^{(n/2)log(n/2)}$ dominates $2^{√n}$.</p>',
      },
      {
        title: 'Count the loops', intro: 'Determine the number of executions of the innermost line as a Θ-bound.',
        parts: [
          { type: 'mc', pts: 2, q: 'Runtime of the snippet?', code: 'for i ← 1 … n do\n    j ← 1\n    while j ≤ i do\n        j ← 2·j', o: ['$Θ(n log n)$', '$Θ(n)$', '$Θ(n^2)$', '$Θ(log n)$'], a: 0, hint: 'For fixed $i$ the while loop runs $⌊log_2 i⌋ + 1$ times.', why: '$Σ_{i=1}^{n} (log i + 1) = log(n!) + n = Θ(n log n)$.' },
          { type: 'num', pts: 1, q: 'For the snippet below and $n = 3$, how often is <code>x ← x + 1</code> executed?', code: 'for i ← 1 … n do\n    for j ← 1 … i·i do\n        x ← x + 1', a: 14, hint: '$1^2 + 2^2 + 3^2$.', why: '$1 + 4 + 9 = 14$. In general $Σ i^2 = n(n+1)(2n+1)/6 = Θ(n^3)$.' },
          { type: 'mc', pts: 2, q: 'Runtime of the snippet?', code: 'i ← n\nwhile i > 1 do\n    for j ← 1 … i do: O(1)\n    i ← ⌊i/2⌋', o: ['$Θ(n)$', '$Θ(n log n)$', '$Θ(log n)$', '$Θ(n^2)$'], a: 0, hint: 'Sum $n + n/2 + n/4 + …$', why: 'Geometric series: $n(1 + 1/2 + 1/4 + …) ≤ 2n$.' },
        ],
        sol: '<p>Always write the count as a sum and evaluate it. Halving/doubling loops contribute logarithms; geometric sums are dominated by their largest term.</p>',
      },
      {
        title: 'Recurrences', intro: 'Assume $n$ is a power of 2 and $T(1) = 1$.',
        parts: [
          { type: 'mc', pts: 1, q: '$T(n) = 2T(n/2) + n^2$', o: ['$Θ(n^2)$', '$Θ(n^2 log n)$', '$Θ(n log n)$', '$Θ(n^3)$'], a: 0, why: '$a/2^{b} = 2/4 &lt; 1$: root dominates.' },
          { type: 'mc', pts: 1, q: '$T(n) = 8T(n/2) + n^2$', o: ['$Θ(n^3)$', '$Θ(n^2 log n)$', '$Θ(n^2)$', '$Θ(8^{n})$'], a: 0, why: '$8/4 &gt; 1$: leaves dominate, $n^{log_2 8} = n^3$.' },
          { type: 'mc', pts: 1, q: '$T(n) = T(n − 1) + n$', o: ['$Θ(n^2)$', '$Θ(n log n)$', '$Θ(n)$', '$Θ(2^{n})$'], a: 0, why: 'Telescoping: $T(n) = 1 + 2 + … + n$.' },
          { type: 'text', pts: 2, q: 'Give the exact closed form of $T(n) = 2T(n/2) + n$, $T(1) = 1$ (e.g. <code>n log n + n</code>).', a: ['nlogn+n', 'nlog2n+n', 'n(logn+1)', 'nlog(n)+n', 'n+nlogn', 'n·log2(n)+n', 'nlog₂n+n'], norm: s => AD.Q.norm(s).replace(/₂/g, '2').replace(/\(n\)/g, 'n'), hint: 'Use the MergeSort formula with $c = d = 1$.', why: '$T(n) = dn log_2 n + cn = n log_2 n + n$.' },
        ],
        sol: '<p>Unroll: $T(n) = 2^{i}T(n/2^{i}) + i·n$. With $i = log_2 n$: $T(n) = n·T(1) + n log_2 n$. For the other two use the level ratio $a/2^{b}$ or telescope.</p>',
      },
      {
        title: 'Binary search', intro: '$A = [1, 4, 6, 9, 13, 17, 21, 25, 30, 42, 50]$ (1-indexed, $n = 11$), $m = ⌊(ℓ + r)/2⌋$.',
        parts: [
          { type: 'text', pts: 2, q: 'Search $b = 25$. Sequence of midpoints $m$?', a: ['6 9 7 8', '6978'], norm: s => s.replace(/[^0-9]/g, ''), hint: '$m = 6$ first ($A[6] = 17$).', why: '$m = 6$ (17 &lt; 25, ℓ = 7), $m = ⌊(7+11)/2⌋ = 9$ (30 &gt; 25, r = 8), $m = 7$ (21 &lt; 25, ℓ = 8), $m = 8$: found.' },
          { type: 'num', pts: 1, q: 'Search $b = 7$ (absent). At which index $ℓ$ do the pointers cross, i.e. where would 7 be inserted?', a: 4, hint: '7 lies between 6 and 9.', why: 'Final state $ℓ = 4$, $r = 3$.' },
        ],
        sol: '<p>Trace $(ℓ, r, m)$: $(1, 11, 6) → (7, 11, 9) → (7, 8, 7) → (8, 8, 8)$. For $b = 7$: $(1,11,6) → (1,5,3) → (4,5,4)$: $A[4] = 9 &gt; 7$ ⇒ $r = 3 &lt; ℓ = 4$.</p>',
      },
      {
        title: 'Sorting traces', intro: 'Input for every part: $A = [6, 2, 5, 1, 4, 3]$.',
        parts: [
          { type: 'cells', pts: 1.5, q: 'BubbleSort: array after the <b>first pass</b>.', cells: arr('A', [2, 5, 1, 4, 3, 6]), why: 'The 6 bubbles all the way to the right; everything else shifts one step left in order.' },
          { type: 'cells', pts: 1.5, q: 'InsertionSort: array right after the iteration $j = 4$.', cells: arr('A', [1, 2, 5, 6, 4, 3]), hint: 'The first four elements are sorted, the rest is untouched.', why: '$A[1..4] = [6, 2, 5, 1]$ sorted is $[1, 2, 5, 6]$.' },
          { type: 'cells', pts: 2, q: 'Aufteilen (script partition, pivot $A[6] = 3$): array after partitioning.', cells: arr('A', [1, 2, 3, 6, 4, 5]), hint: 'Swap 6 ↔ 1 first, then the pointers cross at index 3.', why: '$i$ stops at 6, $j$ at 1 → swap → $[1, 2, 5, 6, 4, 3]$. Then $i$ stops at 5 (index 3), $j$ at 2 (index 2): crossed; swap $A[3]$ with pivot → $[1, 2, 3, 6, 4, 5]$.' },
          { type: 'cells', pts: 2, q: 'Build a max-heap bottom-up.', cells: arr('A', [6, 4, 5, 1, 2, 3]), hint: '$i = 3$: fine. $i = 2$: 2 sinks below 4. $i = 1$: fine.', why: 'Only one swap is needed: 2 ↔ 4.' },
        ],
        sol: '<p>Bubble pass: compare neighbours left→right. Insertion: sorted prefix of length $j$. Partition: $i$ seeks elements $&gt; p$ from the left, $j$ elements $≤ p$ from the right. Heap: sift down $i = ⌊n/2⌋ … 1$.</p>',
      },
      {
        title: 'Concepts & proofs', intro: 'Short answers like in part B of the exam.',
        parts: [
          { type: 'multi', pts: 2, q: 'Which algorithms are in-place ($O(1)$ extra memory)?', o: ['BubbleSort', 'SelectionSort', 'InsertionSort', 'HeapSort', 'MergeSort'], a: [0, 1, 2, 3], why: 'MergeSort needs the auxiliary array $B$.' },
          { type: 'self', pts: 3, q: 'Explain why every comparison-based sorting algorithm needs $Ω(n log n)$ comparisons in the worst case.', sol: 'Model the algorithm as a binary decision tree. Every one of the $n!$ input orders must end in a different leaf, so the tree has ≥ $n!$ leaves. A binary tree of height $h$ has ≤ $2^{h}$ leaves ⇒ $h ≥ log_2 n! ≥ (n/2)log_2(n/2) = Ω(n log n)$. The height is the worst-case number of comparisons.', rubric: ['decision tree model (inner node = comparison)', '≥ n! leaves (one per permutation)', 'height h ⇒ ≤ 2^h leaves', 'log₂ n! = Ω(n log n) with a short justification'] },
        ],
        sol: '<p>See the model answer of part b). For a): in-place means only a constant number of extra variables.</p>',
      },
      {
        title: 'Maximum Subarray Sum', intro: '$a = (2, −5, 4, −1, 3, −7, 6, −2)$.',
        parts: [
          { type: 'cells', pts: 2, q: 'Inductive algorithm: values of $randmax$ after each index $i$.', cells: arr('randmax', [2, 0, 4, 3, 6, 0, 6, 4]), hint: '$randmax ← max(randmax + a_i, 0)$.', why: '2, max(−3,0)=0, 4, 3, 6, max(−1,0)=0, 6, 4.' },
          { type: 'num', pts: 1, q: 'Final value of $maxS$?', a: 6, why: 'Both $4 − 1 + 3 = 6$ and the single 6 achieve the maximum.' },
        ],
        sol: '<p>Track $randmax$ (best sum ending at $i$) and $maxS$ (best so far). Restart at 0 whenever the running sum becomes negative.</p>',
      },
    ],
  });
})();
