AD.subhub({
  id: 'dp', title: 'Dynamic Programming', hue: 'pur', shape: 'gem', glyph: 'DP',
  blurb: 'Memoization, the 5-step recipe, Jump Game, LCS, edit distance, subset sum, knapsack, LIS and matrix chains.',
  long: 'DP = recursion with remembered subresults. Every problem here follows the same recipe: <b>define the subproblem, write the recursion (with base cases), fix the computation order, read off the answer, analyse the runtime</b>. Watch the tables fill cell by cell and backtrack the optimal solutions.',
  cheats: [
    { t: 'The recipe (script 6.2)', b: '<ol><li><b>Subproblem</b>: what does $DP[i]$ / $DP[i, j]$ mean? (in words!)</li><li><b>Recursion</b> + base cases, justified by a case distinction on the last decision.</li><li><b>Order</b>: fill so that dependencies come first (bottom-up) or use memoization.</li><li><b>Solution</b>: which entry holds the answer; backtrack for the actual solution.</li><li><b>Runtime</b>: #entries × time per entry.</li></ol>' },
    { t: 'Fibonacci', b: '<p>Naive recursion: $T(n) ≥ T(n−1) + T(n−2)$ ⇒ $Ω(1.5^{n})$. Memoization or bottom-up: $O(n)$.</p>' },
    { t: 'Jump Game', b: '<p>$S[i]$ = min #jumps to reach $i$: $S[1] = 0$, $S[i] = min\{S[j] + 1 : j &lt; i, j + A[j] ≥ i\}$ ⇒ $Θ(n^2)$. Better: $M[k]$ = farthest position reachable with $k$ jumps: $M[k] = max\{i + A[i] : M[k−2] &lt; i ≤ M[k−1]\}$ ⇒ $O(n)$.</p>' },
    { t: 'LCS (LGT)', b: '<p>$L(i, j)$ = length of an LCS of $A[1..i]$, $B[1..j]$. $L(i, 0) = L(0, j) = 0$.<br>$a_i = b_j$: $L(i,j) = L(i−1, j−1) + 1$; else $max(L(i−1, j), L(i, j−1))$. $Θ(nm)$.</p>' },
    { t: 'Edit distance', b: '<p>$ED(i, j)$ for $A[1..i] → B[1..j]$. $ED(i, 0) = i$, $ED(0, j) = j$.<br>$ED(i,j) = min( ED(i−1,j) + 1$ [delete], $ED(i,j−1) + 1$ [insert], $ED(i−1,j−1) + [a_i ≠ b_j]$ [replace/keep] $)$. $Θ(nm)$.</p>' },
    { t: 'Subset sum', b: '<p>$T(i, s)$ = 1 iff a subset of $A[1..i]$ sums to $s$. $T(i, 0) = 1$, $T(0, s) = 0$ for $s ≥ 1$.<br>$T(i,s) = T(i−1, s) ∨ T(i−1, s − A[i])$ (second only if $s ≥ A[i]$). $Θ(n·b)$: <b>pseudo-polynomial</b> (polynomial in the value $b$, exponential in its bit length).</p>' },
    { t: 'Knapsack', b: '<p>$P(i, w)$ = max profit with items $1..i$ and capacity $w$. $P(0, w) = 0$.<br>$P(i,w) = max(P(i−1, w),\ P(i−1, w − w_i) + p_i)$ (second if $w_i ≤ w$). $Θ(nW)$.<br>Alternative: $W(i, p)$ = min weight for profit ≥ $p$, $Θ(nP)$; used by the FPTAS: round profits to multiples of $K$.</p>' },
    { t: 'LIS (LAT)', b: '<p>$M[l]$ = smallest possible last element of an increasing subsequence of length $l$ (so far). $M$ is sorted ⇒ each new $A[i]$ replaces the first entry $≥ A[i]$, found by binary search. $O(n log n)$. Answer: largest $l$ with $M[l] &lt; ∞$.</p>' },
    { t: 'Matrix chain', b: '<p>$A_i$ has size $d_{i−1} × d_i$. $M(i, i) = 0$, $M(i, j) = min_{i ≤ k &lt; j} M(i, k)$ $+$ $M(k+1, j)$ $+$ $d_{i−1}d_k d_j$. Fill by increasing $j − i$. $Θ(n^3)$.</p>' },
  ],
});
