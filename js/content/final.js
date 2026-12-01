/* Final quiz: 4 versions × 15 questions, 3 per hub, all topics mixed.
   Every question links back to the module that teaches it (hub + mod). */
(function () {
  const digits = s => s.replace(/[^0-9]/g, '');
  const letters = s => s.replace(/[^A-Za-z]/g, '').toUpperCase();
  const arr = (label, xs) => ({ rows: [{ l: label, a: xs.map(String) }], heads: xs.map((_, i) => String(i + 1)) });

  AD.final({
    id: 'a', minutes: 40, blurb: 'Classic mix: growth rates, a partition trace, invariants, heaps, 2-3 trees, LCS, knapsack, BFS and DFS edge classes.',
    questions: [
      { hub: 'sort', mod: 'growth', name: 'Growth rates', pts: 2, type: 'multi', q: 'Select all true statements.', o: ['$n^{2}·2^{n} ≤ O(3^{n})$', '$log(n^{5}) = Θ(log n)$', '$n! ≤ O(2^{n})$', '$√n ≤ O(log^{2} n)$'], a: [0, 1], hint: 'Compare with the limit test. $log(n^5) = 5 log n$.', why: '$n^2 2^n / 3^n = n^2 (2/3)^n → 0$. $n!$ grows faster than $2^n$; $√n$ grows faster than any polylog.' },
      { hub: 'sort', mod: 'runtime', name: 'Recurrence', pts: 2, type: 'num', q: '$T(1) = 1$ and $T(n) = T(n/2) + n$ for powers of two. What is $T(16)$?', a: 31, hint: 'Unroll: $16 + 8 + 4 + 2 + 1$.', why: '$T(16) = 16 + 8 + 4 + 2 + T(1) = 31$; in general $2n − 1 = Θ(n)$.' },
      { hub: 'sort', mod: 'quick', name: 'Partition trace', pts: 3, type: 'cells', q: 'Script partition (pivot = last element) of $A = [7, 2, 9, 4, 3, 8, 5]$. Array afterwards?', cells: arr('A', [3, 2, 4, 5, 7, 8, 9]), hint: 'First swap 7 ↔ 3, then 9 ↔ 4, then the pointers cross at index 4.', why: '$[3, 2, 9, 4, 7, 8, 5]$ → $[3, 2, 4, 9, 7, 8, 5]$ → pivot to index 4: $[3, 2, 4, 5, 7, 8, 9]$.' },
      { hub: 'ind', mod: 'loopinv', name: 'Loop invariant', pts: 2, type: 'mc', q: '<code>p ← 1; i ← 0; while i &lt; n: i ← i + 1; p ← 2·p</code>. Which invariant (checked at the loop condition) proves $p = 2^{n}$ at the end?', o: ['$p = 2^{i}$', '$p = 2^{i+1}$', '$p ≥ i$', '$p = 2^{n}$'], a: 0, why: 'Init $1 = 2^0$; maintenance $2·2^{i} = 2^{i+1}$; exit $i = n$.' },
      { hub: 'ind', mod: 'star', name: 'Star search', pts: 1, type: 'num', q: 'How many questions does the improved star search need for $n = 12$ people?', a: 32, why: '$3n − 4 = 32$.' },
      { hub: 'ind', mod: 'recur', name: 'Strong induction', pts: 2, type: 'num', q: 'You prove a bound for $a_n = a_{n−1} + a_{n−3}$ ($n ≥ 4$) by induction. How many base cases do you need?', a: 3, hint: 'Which earlier indices does the step for $n$ use?', why: 'The step uses $a_{n−1}$ and $a_{n−3}$, so $a_1, a_2, a_3$ must be checked directly.' },
      { hub: 'ds', mod: 'pq', name: 'Heap insert', pts: 2, type: 'cells', q: 'Insert 8 into the max-heap $[9, 7, 6, 3, 5, 2]$.', cells: arr('A', [9, 7, 8, 3, 5, 2, 6]), hint: '8 starts at index 7; its parent is index 3.', why: 'Swap with 6; 9 ≥ 8 stops the sift-up.' },
      { hub: 'ds', mod: 'tree23', name: '2-3 tree height', pts: 2, type: 'num', q: 'A 2-3 tree stores 10 keys. What is the <b>largest</b> possible height?', a: 3, hint: 'Height $h$ needs at least $2^{h}$ leaves.', why: '$2^{3} = 8 ≤ 10 &lt; 16 = 2^{4}$, so $h ≤ 3$.' },
      { hub: 'ds', mod: 'lists', name: 'Lists', pts: 1, type: 'mc', q: 'Runtime of <code>delete(k, L)</code> in a <b>doubly</b> linked list when the node of $k$ is given?', o: ['$O(1)$', '$O(ℓ)$', '$O(log ℓ)$', '$O(ℓ^2)$'], a: 0, why: 'Predecessor and successor are one pointer away.' },
      { hub: 'dp', mod: 'lcs', name: 'LCS', pts: 2, type: 'num', q: 'Length of a longest common subsequence of DYNAMIC and DRAMA?', a: 3, why: 'DAM (D, A, M appear in this order in both).' },
      { hub: 'dp', mod: 'edit', name: 'Edit distance base', pts: 1, type: 'mc', q: 'Base case $ED(0, j)$ of the edit-distance DP?', o: ['$j$', '0', '$∞$', '1'], a: 0, why: 'Turning the empty string into $B[1..j]$ needs $j$ insertions.' },
      { hub: 'dp', mod: 'knapsack', name: 'Knapsack', pts: 2, type: 'num', q: '$W = 10$, items (w, p): (5, 10), (4, 40), (6, 30), (3, 50). Maximum profit?', a: 90, hint: 'The two most valuable per weight fit together.', why: '(4, 40) + (3, 50): weight 7, profit 90. Adding anything else exceeds $W$.' },
      { hub: 'graph', mod: 'bfs', name: 'BFS distance', pts: 2, type: 'num', q: 'Undirected graph with edges A–B, A–C, B–D, C–D, C–E, D–F, E–F. BFS from A: what is $d(A, F)$?', a: 3, why: 'A → C → E → F (or via D): 3 edges.' },
      { hub: 'graph', mod: 'dfs', name: 'DFS edge class', pts: 2, type: 'mc', q: 'DFS examines edge $(u, v)$ and $[pre(u), post(u)] ⊂ [pre(v), post(v)]$. Which class?', o: ['back edge', 'forward edge', 'cross edge', 'tree edge'], a: 0, why: '$u$ is a descendant of $v$: the edge points back to an ancestor.' },
      { hub: 'graph', mod: 'bellman', name: 'Algorithm choice', pts: 2, type: 'mc', q: 'Directed graph, some negative edge weights, no negative cycles. Single-source shortest paths?', o: ['Bellman-Ford, $O(n·m)$', 'Dijkstra, $O((n+m)log n)$', 'BFS, $O(n + m)$', 'Prim'], a: 0, why: 'Dijkstra needs non-negative weights; BFS ignores weights.' },
    ],
  });

  AD.final({
    id: 'b', minutes: 40, blurb: 'Ordering functions, binary search, proof details, BSTs and queues, subset sum and LIS, Dijkstra and topological order.',
    questions: [
      { hub: 'sort', mod: 'growth', name: 'Order of growth', pts: 3, type: 'order', q: 'Order by asymptotic growth, slowest first.', items: ['√n · log n', 'n^{3}/1000', '2^{n/2}', 'n^{1.5}', '4^{log₂ n}'], a: ['√n · log n', 'n^{1.5}', '4^{log₂ n}', 'n^{3}/1000', '2^{n/2}'], hint: '$4^{log_2 n} = n^2$.', why: '$n^{0.5}log n &lt; n^{1.5} &lt; n^2 &lt; n^3/1000 &lt; 2^{n/2}$.' },
      { hub: 'sort', mod: 'lower', name: 'Pick a sort', pts: 1, type: 'mc', q: 'Which algorithm is in place <b>and</b> $O(n log n)$ in the worst case?', o: ['HeapSort', 'MergeSort', 'QuickSort', 'InsertionSort'], a: 0, why: 'MergeSort needs $Θ(n)$ extra memory; QuickSort is $Θ(n^2)$ worst case.' },
      { hub: 'sort', mod: 'search', name: 'Binary search', pts: 2, type: 'text', q: 'Binary search for 11 in $[3, 8, 11, 15, 21, 30, 42, 50]$ ($m = ⌊(ℓ + r)/2⌋$). Midpoints evaluated?', a: ['4 2 3'], norm: digits, hint: 'First $m = 4$.', why: '$m = 4$ (15 &gt; 11, r = 3), $m = 2$ (8 &lt; 11, ℓ = 3), $m = 3$: found.' },
      { hub: 'ind', mod: 'induction', name: 'Base case', pts: 2, type: 'num', q: 'Smallest $n_0$ such that $n^2 ≤ 2^{n}$ for <b>all</b> $n ≥ n_0$?', a: 4, hint: 'Check $n = 3$.', why: '$n = 3$: $9 &gt; 8$ fails; from $n = 4$ ($16 ≤ 16$) on it always holds.' },
      { hub: 'ind', mod: 'loopinv', name: 'Termination', pts: 1, type: 'mc', q: 'Why does binary search terminate?', o: ['$r − ℓ + 1$ is a non-negative integer that strictly decreases each round', 'Because the array is sorted', 'Because $m$ is an integer', 'Because of the invariant'], a: 0, why: 'A strictly decreasing natural number (variant).' },
      { hub: 'ind', mod: 'recursive', name: 'Recursive correctness', pts: 2, type: 'mc', q: 'How do you prove a divide-and-conquer algorithm correct?', o: ['Strong induction over the input size, using correctness of the combine step', 'With a decision tree', 'By the master theorem', 'By testing all inputs up to size 3'], a: 0, why: 'Recursive calls get smaller inputs, so the IH covers them.' },
      { hub: 'ds', mod: 'bst', name: 'BST height', pts: 2, type: 'num', q: 'Insert 15, 10, 20, 8, 12, 25, 6 into an empty BST. Height?', a: 3, why: '15 | 10 20 | 8 12 25 | 6.' },
      { hub: 'ds', mod: 'stackqueue', name: 'Queue implementation', pts: 1, type: 'mc', q: 'Queue with a singly linked list and $O(1)$ operations. What do you need?', o: ['a tail pointer; enqueue at the tail, dequeue at the head', 'enqueue at the head, dequeue at the tail', 'a doubly linked list', 'an array of fixed size'], a: 0, why: 'Removing the last node would need its predecessor.' },
      { hub: 'ds', mod: 'tree23del', name: '2-3 delete', pts: 2, type: 'mc', q: 'After deleting a leaf its parent has one child, and the neighbour has <b>3</b> children. What happens?', o: ['adopt one child of the neighbour', 'merge both nodes', 'split the neighbour', 'delete the root'], a: 0, why: 'Adoption fixes it locally; merging would give 4 children.' },
      { hub: 'dp', mod: 'subset', name: 'Subset sums', pts: 2, type: 'num', q: '$A = (2, 5, 9)$. How many distinct values $s ∈ {0, …, 16}$ are subset sums?', a: 8, why: '0, 2, 5, 7, 9, 11, 14, 16.' },
      { hub: 'dp', mod: 'lis', name: 'LIS', pts: 2, type: 'num', q: 'Length of a longest increasing subsequence of $(10, 22, 9, 33, 21, 50, 41, 60)$?', a: 5, why: '10, 22, 33, 50, 60.' },
      { hub: 'dp', mod: 'mcm', name: 'Matrix chain runtime', pts: 1, type: 'mc', q: 'Runtime of the matrix-chain DP for $n$ matrices?', o: ['$Θ(n^3)$', '$Θ(n^2)$', '$Θ(n log n)$', '$Θ(2^{n})$'], a: 0, why: '$Θ(n^2)$ entries, $O(n)$ split points each.' },
      { hub: 'graph', mod: 'dijkstra', name: 'Dijkstra', pts: 2, type: 'num', q: 'Edges $s→a$ (1), $s→b$ (4), $a→b$ (2), $a→c$ (6), $b→c$ (3). Distance $d(s, c)$?', a: 6, why: '$s → a → b → c$: 1 + 2 + 3 = 6.' },
      { hub: 'graph', mod: 'topo', name: 'Topological order', pts: 2, type: 'text', q: 'Edges $x→y$, $y→z$, $x→z$, $w→x$. Give the (unique) topological order.', a: ['W X Y Z'], norm: letters, why: '$w$ has no incoming edge, then $x$, $y$, $z$.' },
      { hub: 'graph', mod: 'basics', name: 'Euler', pts: 2, type: 'mc', q: 'A connected graph has degrees 2, 2, 4, 4, 2. Euler tour?', o: ['Yes, all degrees are even', 'No', 'Only if it is a tree', 'Only a Hamilton cycle'], a: 0, why: 'Euler\'s theorem.' },
    ],
  });

  AD.final({
    id: 'c', minutes: 40, blurb: 'Master-theorem cases, selection sort, Fibonacci-style proofs, heaps and stacks, edit distance, Jump Game, MSTs and DFS timestamps.',
    questions: [
      { hub: 'sort', mod: 'runtime', name: 'Master theorem', pts: 2, type: 'mc', q: 'Solve $T(n) = 8T(n/2) + n^3$.', o: ['$Θ(n^3 log n)$', '$Θ(n^3)$', '$Θ(n^4)$', '$Θ(n^2)$'], a: 0, hint: 'Compute $a/2^{b}$.', why: '$8/2^3 = 1$: all levels equal ⇒ $n^3 · log n$.' },
      { hub: 'sort', mod: 'elementary', name: 'SelectionSort', pts: 2, type: 'cells', q: 'SelectionSort (max to the end) on $[4, 9, 2, 7, 1]$: array after the first <b>two</b> iterations ($j = 5$ and $j = 4$).', cells: arr('A', [4, 1, 2, 7, 9]), hint: '$j = 5$: swap 9 with 1. $j = 4$: is 7 already in place?', why: '$[4, 1, 2, 7, 9]$; in the second iteration the maximum 7 is already at index 4.' },
      { hub: 'sort', mod: 'elementary', name: 'Best case', pts: 1, type: 'mc', q: 'On which input does InsertionSort run in $Θ(n)$?', o: ['already sorted', 'reverse sorted', 'random', 'never'], a: 0, why: 'Each key needs one comparison.' },
      { hub: 'ind', mod: 'recur', name: 'Closed form', pts: 2, type: 'text', q: '$F(1) = 2$ and $F(n) = 2F(n−1)$. Closed form? (e.g. <code>2^n</code>)', a: ['2^n', '2ⁿ', '2**n'], why: 'Each step doubles: $F(n) = 2^{n}$; prove by induction.' },
      { hub: 'ind', mod: 'sortinv', name: 'Partition invariant', pts: 2, type: 'mc', q: 'Partition invariant (pivot $p = A[r]$)?', o: ['$A[ℓ..i−1] ≤ p$ and $A[j+1..r−1] &gt; p$', '$A[ℓ..i]$ is sorted', '$A[i] = p$ throughout', 'all elements left of $j$ are $&gt; p$'], a: 0, why: 'This proves the final pivot position $i$ is correct.' },
      { hub: 'ind', mod: 'induction', name: 'Find the flaw', pts: 2, type: 'mc', q: 'A proof of $A(k+1)$ starts from $A(k+1)$ and simplifies it until it reaches $0 = 0$. Verdict?', o: ['Invalid unless every step is an equivalence', 'Valid', 'Valid if the base case holds', 'Invalid because 0 = 0 is false'], a: 0, why: 'A true conclusion does not prove the starting point.' },
      { hub: 'ds', mod: 'pq', name: 'Which structure?', pts: 1, type: 'mc', q: 'You need many <code>insert</code> and <code>extractMin</code> operations, both fast. Best choice?', o: ['min-heap', 'sorted array', 'unsorted linked list', 'stack'], a: 0, why: 'Both $O(log n)$.' },
      { hub: 'ds', mod: 'pq', name: 'Heap size', pts: 2, type: 'num', q: 'A binary heap of height 3 contains at most how many keys?', a: 15, why: '$1 + 2 + 4 + 8 = 15$.' },
      { hub: 'ds', mod: 'stackqueue', name: 'Stack trace', pts: 2, type: 'text', q: 'Stack: push 1, push 2, pop, push 3, push 4, pop, push 5. Contents bottom → top?', a: ['1 3 5'], norm: digits, why: 'Pops remove 2 and 4.' },
      { hub: 'dp', mod: 'edit', name: 'Edit distance', pts: 2, type: 'num', q: 'Edit distance of SUNDAY and SATURDAY?', a: 3, hint: 'Insert two letters, replace one.', why: 'Insert A and T, replace N by R.' },
      { hub: 'dp', mod: 'jump', name: 'Jump Game', pts: 1, type: 'mc', q: 'Runtime of the Jump Game algorithm with $M[k]$ (farthest position after $k$ jumps)?', o: ['$O(n)$', '$Θ(n^2)$', '$O(n log n)$', '$O(2^{n})$'], a: 0, why: 'Every position lies in exactly one block.' },
      { hub: 'dp', mod: 'subset', name: 'Pseudo-polynomial', pts: 2, type: 'mc', q: 'Why is the $Θ(n·b)$ subset-sum algorithm called pseudo-polynomial?', o: ['$b$ is a number whose encoding has only $log b$ bits', 'because it uses a table', 'because subset sum is in P', 'because it is randomised'], a: 0, why: 'Exponential in the input length.' },
      { hub: 'graph', mod: 'mst', name: 'Spanning tree', pts: 1, type: 'num', q: 'How many edges does a minimum spanning tree of a connected graph with 9 vertices have?', a: 8, why: 'Every tree has $n − 1$ edges.' },
      { hub: 'graph', mod: 'mst', name: 'Kruskal', pts: 2, type: 'mc', q: 'When does Kruskal skip an edge $\{u, v\}$?', o: ['If $u$ and $v$ are already in the same component', 'If it is the heaviest edge so far', 'If $u$ has degree ≥ 2', 'Never'], a: 0, why: 'It would close a cycle.' },
      { hub: 'graph', mod: 'dfs', name: 'Timestamps', pts: 1, type: 'num', q: 'DFS with timestamps on a graph with 9 vertices. Largest timestamp?', a: 18, why: 'Two stamps per vertex: $1 … 2n$.' },
    ],
  });

  AD.final({
    id: 'd', minutes: 40, blurb: 'Inversions and the sorting lower bound, sums by induction, extractMax, LCS and matrix chains, Bellman-Ford and Dijkstra traces.',
    questions: [
      { hub: 'sort', mod: 'elementary', name: 'Inversions', pts: 1, type: 'num', q: 'How many swaps does BubbleSort perform on $[3, 1, 4, 2]$?', a: 3, why: 'Inversions (3,1), (3,2), (4,2).' },
      { hub: 'sort', mod: 'lower', name: 'Lower bound', pts: 2, type: 'num', q: 'Minimum worst-case number of comparisons to sort 5 elements, by the decision-tree bound $⌈log_2 n!⌉$?', a: 7, why: '$5! = 120$, $2^6 = 64 &lt; 120 ≤ 128 = 2^7$.' },
      { hub: 'sort', mod: 'merge', name: 'Sorting facts', pts: 2, type: 'multi', q: 'Select all true statements.', o: ['MergeSort needs $Θ(n)$ extra memory', 'QuickSort with last-element pivot is $Θ(n^2)$ on sorted input', 'HeapSort builds the heap in $O(n)$', 'SelectionSort makes $Θ(n^2)$ swaps'], a: [0, 1, 2], why: 'SelectionSort makes at most $n − 1$ swaps.' },
      { hub: 'ind', mod: 'induction', name: 'Sum of squares', pts: 1, type: 'num', q: '$Σ_{i=1}^{10} i^2 = ?$', a: 385, hint: '$n(n+1)(2n+1)/6$', why: '$10·11·21/6 = 385$.' },
      { hub: 'ind', mod: 'sortinv', name: 'Bubble invariant', pts: 2, type: 'mc', q: 'BubbleSort invariant after $j$ passes?', o: ['The $j$ largest elements are final in $A[n−j+1..n]$', '$A[1..j]$ is sorted', 'The $j$ smallest are in $A[1..j]$', 'No invariant exists'], a: 0, why: 'Each pass carries the current maximum to the right.' },
      { hub: 'ind', mod: 'recur', name: 'O-trap', pts: 2, type: 'mc', q: 'What is wrong with "IH: $T(k) ≤ O(k)$ ⇒ $T(n) = 2T(n/2) + n ≤ O(n)$"?', o: ['The hidden constant grows each step; induction needs an explicit constant', 'Nothing', 'The base case is missing', 'Strong induction is required'], a: 0, why: 'In fact $T(n) = Θ(n log n)$.' },
      { hub: 'ds', mod: 'pq', name: 'extractMax', pts: 3, type: 'cells', q: 'Max-heap $[20, 15, 18, 7, 11, 16]$. Array after one <code>extractMax</code>?', cells: arr('A', [18, 15, 16, 7, 11]), hint: '16 moves to the root and sinks below its larger child.', why: '$[16, 15, 18, 7, 11]$ → swap with 18 → $[18, 15, 16, 7, 11]$.' },
      { hub: 'ds', mod: 'tree23del', name: 'get(i)', pts: 1, type: 'mc', q: 'How does a 2-3 tree support <code>get(i)</code> in $O(log n)$?', o: ['Store leaf counts of the child subtrees and skip whole subtrees', 'Binary search over the leaves', 'Walk the leaves', 'Impossible'], a: 0, why: 'Exercise 6.2c.' },
      { hub: 'ds', mod: 'lists', name: 'Singly linked delete', pts: 1, type: 'mc', q: 'Why is <code>delete(k, L)</code> $Θ(ℓ)$ in a singly linked list?', o: ['The predecessor must be found from the head', 'Elements must be shifted', 'The list must be sorted', 'It is $O(1)$'], a: 0, why: 'No prev pointer.' },
      { hub: 'dp', mod: 'lcs', name: 'LCS', pts: 2, type: 'num', q: 'LCS length of ABAB and BABA?', a: 3, why: 'ABA or BAB.' },
      { hub: 'dp', mod: 'mcm', name: 'Matrix chain', pts: 2, type: 'num', q: '$A_1$: 5×10, $A_2$: 10×3, $A_3$: 3×12. Minimal number of scalar multiplications?', a: 330, why: '$(A_1A_2)A_3 = 150 + 180 = 330$ beats $A_1(A_2A_3) = 360 + 600$.' },
      { hub: 'dp', mod: 'knapsack', name: 'Knapsack recurrence', pts: 2, type: 'mc', q: 'Knapsack recursion $P(i, w)$?', o: ['$max(P(i−1, w), P(i−1, w − w_i) + p_i)$ if $w_i ≤ w$', '$P(i−1, w) + p_i$', '$min(P(i−1, w), p_i)$', '$P(i, w−1) + 1$'], a: 0, why: 'Skip or take item $i$.' },
      { hub: 'graph', mod: 'topo', name: 'Topological sort', pts: 1, type: 'mc', q: 'A topological order exists iff …', o: ['the graph has no directed cycle', 'the graph is connected', 'it is a tree', 'all weights are positive'], a: 0, why: 'DAG.' },
      { hub: 'graph', mod: 'bellman', name: 'Bellman-Ford rounds', pts: 1, type: 'num', q: 'Graph with 8 vertices, no negative cycles. After how many rounds is Bellman-Ford guaranteed to be done?', a: 7, why: '$n − 1$ rounds (round $n$ only tests for negative cycles).' },
      { hub: 'graph', mod: 'dijkstra', name: 'Dijkstra order', pts: 2, type: 'text', q: 'Edges $s→a$ (2), $s→b$ (6), $a→b$ (3), $a→c$ (7), $b→c$ (1). In which order does Dijkstra finalise the vertices?', a: ['S A B C'], norm: letters, why: 'Distances 0, 2, 5, 6.' },
    ],
  });
})();
