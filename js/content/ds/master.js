(function () {
  const X = AD.T23;
  const arr = (label, xs) => ({ rows: [{ l: label, a: xs.map(String) }], heads: xs.map((_, i) => String(i + 1)) });
  AD.master('ds', {
    intro: 'Seven tasks on lists, stacks/queues, heaps, binary search trees and 2-3 trees, the way they appear in part A of the exam.',
    exercises: [
      {
        title: 'Runtime table', intro: 'Worst-case runtimes for a list of length $ℓ$ (for insertAfter/delete the memory location of $k$ is given).',
        parts: [
          { type: 'cells', pts: 3, q: 'Fill in: write <code>1</code> for $O(1)$ and <code>l</code> for $O(ℓ)$.', cells: { wide: true, heads: ['insert', 'get', 'insertAfter', 'delete'], rows: [{ l: 'array', a: ['1', '1', 'l', 'l'] }, { l: 'singly', a: ['l', 'l', '1', 'l'] }, { l: 'doubly', a: ['1', 'l', '1', '1'] }] }, norm: s => s.trim().toLowerCase().replace(/[o()\s]/g, '').replace(/ℓ|n/g, 'l'), why: 'Script Table 4.1.' },
        ],
        sol: '<p>Array: random access but shifting. Singly linked: rewiring is cheap, but no tail pointer (insert at end is $O(ℓ)$) and no predecessor (delete is $O(ℓ)$). Doubly linked: tail and prev pointers make insert and delete $O(1)$.</p>',
      },
      {
        title: 'Stacks and queues', intro: 'Operations are applied to an initially empty structure.',
        parts: [
          { type: 'text', pts: 1.5, q: 'Stack: push 4, push 7, pop, push 1, push 9, pop, pop, push 3. Contents from bottom to top?', a: ['4 3', '43'], norm: s => s.replace(/[^0-9]/g, ''), why: 'Pops remove 7, 9, 1. Remaining: 4, then 3 on top.' },
          { type: 'text', pts: 1.5, q: 'Queue: enqueue 4, enqueue 7, dequeue, enqueue 1, enqueue 9, dequeue, enqueue 3. Contents from front to back?', a: ['1 9 3', '193'], norm: s => s.replace(/[^0-9]/g, ''), why: 'The two dequeues remove 4 and then 7; the queue holds 1, 9, 3.' },
        ],
        sol: '<p>Stack: [4] → [4,7] → [4] → [4,1] → [4,1,9] → [4,1] → [4] → [4,3]. Queue: [4] → [4,7] → [7] → [7,1] → [7,1,9] → [1,9] → [1,9,3].</p>',
      },
      {
        title: 'Heap operations', intro: 'Max-heap stored in an array (root at index 1): $A = [42, 30, 35, 12, 25, 20]$.',
        parts: [
          { type: 'cells', pts: 2, q: 'Array after <code>insert(40)</code>.', cells: arr('A', [42, 30, 40, 12, 25, 20, 35]), hint: '40 starts at index 7; its parent is index 3.', why: 'Swap with 35 (index 3); 42 ≥ 40 stops it.' },
          { type: 'cells', pts: 2, q: 'Starting again from the original $A$: array after one <code>extractMax</code>.', cells: arr('A', [35, 30, 20, 12, 25]), hint: '20 moves to the root and sinks.', why: '$[20, 30, 35, 12, 25]$ → swap with the larger child 35 → $[35, 30, 20, 12, 25]$.' },
        ],
        sol: '<p>insert: append + sift up. extractMax: last leaf to the root + sift down with the larger child.</p>',
      },
      {
        title: 'Binary search tree', intro: 'Insert 40, 20, 60, 10, 30, 50, 70, 25, 35 in this order into an empty BST.',
        parts: [
          { type: 'num', pts: 1, q: 'Height of the resulting tree?', a: 3, why: 'Levels: 40 | 20 60 | 10 30 50 70 | 25 35.' },
          { type: 'text', pts: 1.5, q: 'Keys compared when searching for 33?', a: ['40 20 30 35', '40203035'], norm: s => s.replace(/[^0-9]/g, ''), hint: '33 < 40, 33 > 20, …', why: '40 → 20 → 30 → 35, then the left child of 35 is null: not found.' },
          { type: 'mc', pts: 1.5, q: 'Delete 20 (two children) using the in-order successor. Which key takes its place?', o: ['25', '30', '10', '35'], a: 0, why: 'Smallest key in the right subtree of 20: go right to 30, then left to 25.' },
        ],
        sol: '<p>Draw the tree level by level. Search follows a single path. For deletion with two children, replace by the minimum of the right subtree.</p>',
      },
      {
        title: '2-3 tree insert', intro: 'Tree: root with separators 5 · 17 and leaf groups (3, 5), (12, 15, 17), (20, 24, 31).',
        fig: () => X.render(X.make([[3, 5], [12, 15, 17], [20, 24, 31]]), {}, { dy: 16, y0: 10 }),
        parts: [
          { type: 'num', pts: 1, q: '<code>insert(13)</code>: how many nodes are split?', a: 2, hint: 'Count children after adding the leaf, then look at the root.', why: 'The middle node gets 4 children → split; the root then has 4 children → split → new root.' },
          { type: 'num', pts: 1, q: 'Height of the tree after inserting 13 (the original height is 2)?', a: 3, why: 'A root split creates a new root.' },
          { type: 'mc', pts: 1, q: 'Instead, <code>insert(4)</code>. What happens?', o: ['Leaf 4 joins (3, 5); that node has 3 children, no split', 'The root splits', 'The left node splits', '4 cannot be inserted'], a: 0, why: 'The left node had only 2 children.' },
        ],
        sol: '<p>insert(13): $(12, 13, 15, 17)$ splits into $(12, 13)$ and $(15, 17)$; the root now has 4 children and splits into two nodes; a new root with one separator appears.</p>',
      },
      {
        title: '2-3 tree delete', intro: 'Tree: root 5 · 17 with leaf groups (3, 5), (12, 15), (20, 24, 31).',
        fig: () => X.render(X.make([[3, 5], [12, 15], [20, 24, 31]]), {}, { dy: 16, y0: 10 }),
        parts: [
          { type: 'mc', pts: 1.5, q: '<code>delete(3)</code>. Which rebalancing step happens?', o: ['Merge: 5 joins (12, 15), the root keeps 2 children', 'Adopt from (12, 15)', 'Adopt from (20, 24, 31)', 'The root is deleted'], a: 0, hint: 'Which neighbours does the left node have, and how many children do they have?', why: 'The only direct neighbour (12, 15) has 2 children ⇒ merge.' },
          { type: 'mc', pts: 1.5, q: 'From the original tree: <code>delete(15)</code>. Which step happens?', o: ['Adopt: the middle node takes leaf 20 from its right neighbour', 'Merge with (3, 5)', 'Nothing', 'The root splits'], a: 0, why: 'Right neighbour (20, 24, 31) has 3 children ⇒ adopt one (20).' },
        ],
        sol: '<p>Underflow (one child left): neighbour with 3 children ⇒ adopt; neighbour with 2 ⇒ merge and check the parent.</p>',
      },
      {
        title: 'Design', intro: 'Short design question.',
        parts: [
          { type: 'mc', pts: 1, q: 'Which structure supports insert, delete, search, min and max all in $O(log n)$?', o: ['2-3 tree', 'max-heap', 'sorted array', 'doubly linked list'], a: 0, why: 'Heaps cannot search or find the min of a max-heap quickly; arrays must shift.' },
          { type: 'self', pts: 3, q: 'Describe how to support <code>get(i)</code> (the $i$-th smallest key) in $O(log n)$ in a 2-3 tree.', sol: 'Store in every inner node the number of leaves in each child subtree ($s_l, s_m, s_r$). get(i): at a node, if $i ≤ s_l$ go left; else if $i ≤ s_l + s_m$ go to the middle child with $i − s_l$; else go right with $i − s_l − s_m$. At a leaf return its key. One node per level ⇒ $O(log n)$. insert/delete update the counts on the search path and recompute them locally after splits, adoptions and merges, still $O(log n)$.', rubric: ['subtree leaf counts stored per node', 'descend by comparing i with the counts', 'subtract skipped counts', 'O(log n) by one node per level', 'counts maintained during insert/delete'] },
        ],
        sol: '<p>See the model answer. This is exercise 6.2c.</p>',
      },
    ],
  });
})();
