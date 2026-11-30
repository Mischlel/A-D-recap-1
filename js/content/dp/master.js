AD.master('dp', {
  intro: 'Seven DP tasks: tables to fill, values to compute, and one full DP design graded with the 5-step checklist.',
  exercises: [
    {
      title: 'Memoization', intro: '$A_1 = 1, A_2 = 2, A_3 = 3, A_4 = 4$ and $A_n = A_{n−1} + A_{n−3} + 2A_{n−4}$ for $n ≥ 5$ (exercise 6.3).',
      parts: [
        { type: 'num', pts: 1, q: '$A_7 = ?$', a: 25, hint: 'Compute $A_5$ and $A_6$ first.', why: '$A_5 = 4 + 2 + 2 = 8$, $A_6 = 8 + 3 + 4 = 15$, $A_7 = 15 + 4 + 6 = 25$.' },
        { type: 'mc', pts: 1, q: 'Runtime of the naive recursion?', o: ['Exponential: at least $3^{n/4}$', '$Θ(n)$', '$Θ(n^2)$', '$Θ(n log n)$'], a: 0, why: 'Each call spawns 3 calls on values ≥ $n − 4$: $T(n) ≥ 3T(n−4)$.' },
        { type: 'mc', pts: 1, q: 'Runtime with memoization?', o: ['$Θ(n)$', '$Θ(n^2)$', '$Θ(log n)$', 'still exponential'], a: 0, why: 'Each $A_k$ is computed once with $O(1)$ work.' },
      ],
      sol: '<p>Bottom-up: $A[1..4]$ given, for $k = 5..n$: $A[k] ← A[k−1] + A[k−3] + 2A[k−4]$. Careful: $2·A(n−4)$ in code must not become two recursive calls.</p>',
    },
    {
      title: 'LCS table', intro: '$A = $ ABC, $B = $ BAC.',
      parts: [
        { type: 'cells', pts: 3, q: 'Fill $L(i, j)$ (rows A, B, C; columns B, A, C).', cells: { heads: ['B', 'A', 'C'], rows: [{ l: 'A', a: ['0', '1', '1'] }, { l: 'B', a: ['1', '1', '1'] }, { l: 'C', a: ['1', '1', '2'] }] }, why: 'Matches: (A, A), (B, B), (C, C). Last cell: diagonal L(B, A) = 1, +1 = 2.' },
        { type: 'num', pts: 1, q: 'LCS length?', a: 2, why: 'e.g. "AC" or "BC".' },
      ],
      sol: '<p>Equal letters: diagonal + 1; otherwise max(up, left). Base row/column 0.</p>',
    },
    {
      title: 'Edit distance', intro: 'Transform LIEBE into LEBEN.',
      parts: [
        { type: 'num', pts: 2, q: '$ED($LIEBE, LEBEN$)$?', a: 2, hint: 'Compare lengths and a common subsequence.', why: 'Delete I, insert N. One operation is impossible: four positions differ.' },
        { type: 'mc', pts: 1, q: 'Which entry does $ED(i, j)$ use for "replace $a_i$ by $b_j$"?', o: ['$ED(i−1, j−1) + 1$', '$ED(i−1, j) + 1$', '$ED(i, j−1) + 1$', '$ED(i−1, j−1)$'], a: 0, why: 'Both last characters are handled by one operation.' },
      ],
      sol: '<p>Recursion: min(delete $ED(i−1,j)+1$, insert $ED(i,j−1)+1$, replace/keep $ED(i−1,j−1)+[a_i≠b_j]$).</p>',
    },
    {
      title: 'Subset sum', intro: '$A = (3, 5, 7)$.',
      parts: [
        { type: 'mc', pts: 1, q: 'Which target is reachable?', o: ['12', '11', '9', '14'], a: 0, why: 'Subset sums: 0, 3, 5, 7, 8, 10, 12, 15.' },
        { type: 'cells', pts: 2, q: 'Row $i = 2$ (numbers 3 and 5) of $T(i, s)$ for $s = 0 … 8$.', cells: { heads: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], rows: [{ l: 'i=2', a: ['1', '0', '0', '1', '0', '1', '0', '0', '1'] }] }, why: 'Reachable: 0, 3, 5, 8.' },
      ],
      sol: '<p>$T(i, s) = T(i−1, s) ∨ T(i−1, s − A[i])$. Runtime $Θ(nb)$, pseudo-polynomial.</p>',
    },
    {
      title: 'Knapsack', intro: '$W = 7$; items (w, p): ① (3, 4), ② (4, 5), ③ (2, 3), ④ (5, 7).',
      parts: [
        { type: 'num', pts: 2, q: 'Maximum profit?', a: 10, hint: 'Check pairs with total weight ≤ 7.', why: '③ + ④: weight 7, profit 10.' },
        { type: 'text', pts: 1, q: 'Which items (numbers)?', a: ['3 4', '34', '4 3'], norm: s => s.replace(/[^0-9]/g, '').split('').sort().join(''), why: 'Items 3 and 4.' },
      ],
      sol: '<p>$P(i, w) = max(P(i−1, w), P(i−1, w − w_i) + p_i)$; backtrack: if $P(i, w) ≠ P(i−1, w)$, item $i$ was taken.</p>',
    },
    {
      title: 'Longest increasing subsequence', intro: '$A = (4, 8, 1, 6, 3, 7, 2, 9)$.',
      parts: [
        { type: 'cells', pts: 2, q: 'Final content of $M[1..4]$.', cells: { heads: ['M[1]', 'M[2]', 'M[3]', 'M[4]'], rows: [{ l: 'M', a: ['1', '2', '7', '9'] }] }, hint: 'Each new element replaces the first entry ≥ it.', why: '4 | 4 8 | 1 8 | 1 6 | 1 3 | 1 3 7 | 1 2 7 | 1 2 7 9.' },
        { type: 'num', pts: 1, q: 'Length of the LAT?', a: 4, why: 'E.g. 4, 6, 7, 9.' },
      ],
      sol: '<p>Binary search for the first $M[l] ≥ x$; replace or append. $O(n log n)$.</p>',
    },
    {
      title: 'Design a DP (exercise 8.1)', intro: 'Knapsack with a weight limit $W$ <b>and</b> a volume limit $V$: item $i$ has weight $w_i$, volume $v_i$, profit $p_i$.',
      parts: [
        { type: 'self', pts: 4, q: 'Give subproblem, recursion with base cases, order, solution and runtime.', sol: 'Subproblem: $P(i, w, v)$ = max profit using items $1..i$ with weight ≤ $w$ and volume ≤ $v$. Base: $P(0, w, v) = 0$. Recursion: $P(i, w, v) = max(P(i−1, w, v),\\ P(i−1, w − w_i, v − v_i) + p_i)$, the second only if $w_i ≤ w$ and $v_i ≤ v$. Order: increasing $i$ (any order in $w, v$). Answer: $P(n, W, V)$. Runtime: $(n+1)(W+1)(V+1)$ entries × $O(1)$ = $O(nWV)$.', rubric: ['3-parameter subproblem defined in words', 'base case i = 0', 'skip/take recursion with both constraints checked', 'computation order', 'answer P(n, W, V)', 'runtime O(n·W·V)'] },
      ],
      sol: '<p>Same structure as knapsack, one more dimension.</p>',
    },
  ],
});
