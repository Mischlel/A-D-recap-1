AD.master('ind', {
  intro: 'Six exam-style tasks: write induction proofs, find flaws, choose invariants. Proof parts use a model answer + checklist so you can grade yourself honestly.',
  exercises: [
    {
      title: 'Sum of odd numbers', intro: 'Claim: $Σ_{i=1}^{n} (2i − 1) = n^2$ for all $n ≥ 1$.',
      parts: [
        { type: 'mc', pts: 1, q: 'Which base case do you check?', o: ['$n = 1$: $1 = 1^2$', '$n = 0$: $0 = 0$', '$n = 2$: $1 + 3 = 4$', 'No base case is needed for sums'], a: 0, why: 'The claim is for $n ≥ 1$, so the base case is $n = 1$.' },
        { type: 'mc', pts: 1, q: 'Key line of the induction step?', o: ['$Σ_{i=1}^{k+1}(2i−1) = k^2 + 2(k+1) − 1 = k^2 + 2k + 1 = (k+1)^2$', '$(k+1)^2 = k^2 + 1$', '$Σ_{i=1}^{k+1}(2i−1) = (k+1)^2 ⇒ k^2 = k^2$', '$2(k+1) − 1 = k + 1$'], a: 0, hint: 'Split off the last summand and use the IH.', why: 'Option 3 works backwards from the goal, which proves nothing.' },
        { type: 'self', pts: 3, q: 'Write the complete proof (IA, IH, IS, conclusion).', sol: 'IA: $n = 1$: $2·1 − 1 = 1 = 1^2$. IH: for some $k ≥ 1$, $Σ_{i=1}^{k}(2i−1) = k^2$. IS: $Σ_{i=1}^{k+1}(2i−1) = Σ_{i=1}^{k}(2i−1) + 2(k+1) − 1 = k^2 + 2k + 1 = (k+1)^2$ by the IH. By induction the claim holds for all $n ≥ 1$.', rubric: ['base case checked', 'hypothesis stated for some k', 'last summand split off and IH used', 'algebra reaches (k+1)² forwards', 'conclusion sentence'] },
      ],
      sol: '<p>Template answer: see the model in part c). The examiners mostly look for (1) correct base case, (2) explicit use of the IH, (3) forward reasoning.</p>',
    },
    {
      title: 'Factorial beats powers of two', intro: 'Claim: $n! &gt; 2^{n}$ for all $n ≥ n_0$.',
      parts: [
        { type: 'num', pts: 1, q: 'Smallest $n_0$ for which the claim holds for <b>all</b> $n ≥ n_0$?', a: 4, hint: 'Check $3! = 6$ vs $2^3 = 8$.', why: '$4! = 24 &gt; 16$, and $3! = 6 &lt; 8$.' },
        { type: 'mc', pts: 2, q: 'Correct induction step for $k ≥ n_0$?', o: ['$(k+1)! = (k+1)·k! &gt; (k+1)·2^{k} ≥ 2·2^{k} = 2^{k+1}$', '$(k+1)! = k! + k &gt; 2^{k} + k ≥ 2^{k+1}$', '$2^{k+1} = 2·2^{k} &lt; 2·k! = (k+1)!$', '$(k+1)! &gt; 2^{k+1}$ since factorials grow fast'], a: 0, why: 'Uses the IH and $k + 1 ≥ 2$. Option 3 claims $2·k! = (k+1)!$, which is wrong.' },
      ],
      sol: '<p>IA: $n = 4$: $24 &gt; 16$. IS: $(k+1)! = (k+1)k! &gt; (k+1)2^{k} ≥ 2·2^{k}$ because $k + 1 ≥ 2$.</p>',
    },
    {
      title: 'A recurrence', intro: '$T(1) = 1$ and $T(n) = T(n−1) + 2n − 1$ for $n ≥ 2$.',
      parts: [
        { type: 'num', pts: 1, q: '$T(5) = ?$', a: 25, hint: 'Compute $T(2), T(3), …$', why: '1, 4, 9, 16, 25.' },
        { type: 'text', pts: 1, q: 'Closed form of $T(n)$?', a: ['n^2', 'n²', 'n*n', 'n·n'], why: 'Telescoping gives the sum of the first $n$ odd numbers: $n^2$.' },
        { type: 'mc', pts: 1, q: 'Which proof technique turns your guess into a proof?', o: ['Induction over $n$', 'The master theorem', 'A decision tree', 'Nothing, telescoping already is a proof'], a: 0, why: 'Telescoping with "…" is a guess; induction makes it rigorous.' },
      ],
      sol: '<p>$T(n) = T(1) + Σ_{i=2}^{n}(2i−1) = Σ_{i=1}^{n}(2i−1) = n^2$. Verify: $T(k+1) = k^2 + 2k + 1 = (k+1)^2$.</p>',
    },
    {
      title: 'Find the flaw', intro: '"Claim: all horses have the same colour. Induction over the number $n$ of horses. IA $n = 1$: trivial. IS: take $k + 1$ horses. Remove horse 1: the remaining $k$ have the same colour (IH). Remove horse $k+1$: the remaining $k$ have the same colour (IH). Both groups overlap, so all $k+1$ have the same colour."',
      parts: [
        { type: 'mc', pts: 2, q: 'Where exactly does the proof break?', o: ['In the step from $k = 1$ to $k + 1 = 2$: the two groups do not overlap', 'In the base case', 'The IH may not be applied to $k$ horses', 'Induction cannot be used for horses'], a: 0, why: 'For two horses the groups are {2} and {1}: no common horse links their colours. The step must work for every $k ≥ n_0$.' },
        { type: 'mc', pts: 1, q: 'General lesson?', o: ['Check that the step is valid for the smallest $k$ too', 'Always use two base cases', 'Never use induction for sets', 'Use strong induction instead'], a: 0, why: 'Hidden assumptions such as "$k ≥ 2$" break the chain at the start.' },
      ],
      sol: '<p>The argument silently assumes the groups share a horse, which needs $k + 1 ≥ 3$. The chain of dominoes breaks between 1 and 2.</p>',
    },
    {
      title: 'Loop invariant', intro: 'Algorithm: <code>i ← 0; s ← 0; while i &lt; n do: i ← i + 1; s ← s + 2i − 1</code>; return $s$.',
      parts: [
        { type: 'mc', pts: 2, q: 'Which invariant (checked before each test of the loop condition) proves the result?', o: ['$s = i^2$', '$s ≥ i$', '$s = n^2$', '$s = 2i − 1$'], a: 0, why: 'Init: $0 = 0^2$. Maintenance: $i^2 + 2(i+1) − 1 = (i+1)^2$. Exit: $i = n$ ⇒ $s = n^2$.' },
        { type: 'num', pts: 1, q: 'Return value for $n = 7$?', a: 49, why: '$7^2$.' },
        { type: 'mc', pts: 1, q: 'Variant proving termination?', o: ['$n − i$ (decreases by 1, stays ≥ 0)', '$s$', '$i$', '$s − i$'], a: 0, why: 'A non-negative integer that strictly decreases.' },
      ],
      sol: '<p>Invariant $s = i^2$. Initialisation, maintenance and termination as in the explanation of part a). The loop stops because $n − i$ decreases each iteration.</p>',
    },
    {
      title: 'Star search', intro: 'Inductive star search with the "never send out the star" trick.',
      parts: [
        { type: 'num', pts: 1, q: 'Number of questions for $n = 7$?', a: 17, why: '$3·7 − 4 = 17$.' },
        { type: 'mc', pts: 1, q: '"Does $p_4$ know $p_2$?" — "Yes." Who is sent out?', o: ['$p_4$', '$p_2$', 'both', 'nobody'], a: 0, why: 'A star knows nobody, so $p_4$ is not a star.' },
        { type: 'text', pts: 1, q: 'Recurrence of the question count (form <code>F(n) = F(n-1) + c</code>)?', a: ['F(n)=F(n-1)+3', 'f(n)=f(n-1)+3'], norm: s => AD.Q.norm(s).replace(/−/g, '-'), why: '1 question to choose whom to remove + 2 to check the candidate.' },
      ],
      sol: '<p>$F(2) = 2$, $F(n) = F(n−1) + 3$ ⇒ $F(n) = 3n − 4$.</p>',
    },
  ],
});
