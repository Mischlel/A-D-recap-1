(function () {
  const { T, K } = AD;
  // linked list renderer: nodes {id, k}, positions left→right
  function llist(p, nodes, o = {}) {
    const out = [], w = o.w || 11, gap = o.gap || 6, y = o.y ?? 20, x0 = o.x ?? (50 - (nodes.length * (w + gap) - gap) / 2);
    nodes.forEach((nd, i) => {
      const x = x0 + i * (w + gap) + (nd.dx || 0), yy = y + (nd.dy || 0);
      out.push(T(p + 'n' + nd.id, x, yy, w, 8, nd.k, (nd.c || '') + ' big', 3.4));
      nd._x = x; nd._y = yy;
    });
    out.push(T(p + 'head', (nodes[0] ? nodes[0]._x : 10) - 1, y - 9, 13, 5, 'head', 'lb', 2.6));
    if (nodes[0]) out.push(AD.Arr(p + 'hp', nodes[0]._x + 5.5, y - 4, nodes[0]._x + 5.5, y - .4, 'var(--mut)', .4));
    const links = o.links || nodes.slice(0, -1).map((nd, i) => [nd.id, nodes[i + 1].id]);
    const by = Object.fromEntries(nodes.map(n => [n.id, n]));
    links.forEach(([a, b, c]) => { const A = by[a], B = by[b]; if (!A || !B) return; out.push(AD.Arr(p + 'l' + a + '-' + b, A._x + w, A._y + 3.2, B._x, B._y + 3.2, c || 'var(--hc)', .5, { bend: o.doubly ? -1.2 : (A._y !== B._y ? 0 : 0) })); if (o.doubly) out.push(AD.Arr(p + 'b' + b + '-' + a, B._x, B._y + 5, A._x + w, A._y + 5, 'var(--pur)', .4, { bend: -1.2 })); });
    const last = nodes[nodes.length - 1];
    if (last) out.push(T(p + 'null', last._x + w + 1, y + 1.5, 7, 5, 'null', 'lb', 2.4));
    if (o.tail && last) out.push(T(p + 'tail', last._x - 1, y + 11, 13, 5, 'tail', 'lb', 2.6), AD.Arr(p + 'tp', last._x + 5.5, y + 12, last._x + 5.5, y + 8.4, 'var(--mut)', .4));
    return out;
  }
  const BASE = [{ id: 1, k: 4 }, { id: 2, k: 8 }, { id: 3, k: 15 }, { id: 4, k: 16 }, { id: 5, k: 23 }];

  AD.module('ds', {
    id: 'lists', title: 'ADTs & the List', sub: 'Interface vs. implementation: array, singly and doubly linked lists, and the runtime table',
    glyph: '→', shape: 'soft', tags: ['script 4.1', 'runtime table'],
    steps: [
      {
        t: 'ADT = what, data structure = how', mile: 'ADT',
        b: `<p>An <b>abstract data type</b> fixes objects and operations, nothing else. The ADT <b>List</b> stores keys in a fixed order and offers e.g. <code>insert(k, L)</code> (append), <code>get(i, L)</code>, <code>insertAfter(k, k′, L)</code>, <code>delete(k, L)</code>.</p>
            <p>A <b>data structure</b> implements an ADT. The same list can live in an array, a singly or a doubly linked list, and the runtimes of the operations differ completely.</p>`,
        st: { impl: 'array' }, ctl: [{ k: 'impl', l: 'implementation', o: [['array', 'array'], ['single', 'singly linked'], ['double', 'doubly linked']] }],
        v: s => {
          const out = [T('adt', 20, 3, 60, 9, 'ADT List: insert · get · insertAfter · delete', 'solid pill', 2.9)];
          if (s.impl === 'array') {
            out.push(...K.cells('arr', BASE.map(n => n.k).concat(['', '']), { y: 24, w: 9, h: 9, gap: .4, idx: true, cls: i => i >= 5 ? 'ghost' : 'hl' }));
            out.push(T('cap', 10, 42, 80, 7, 'contiguous memory, fixed maximum length', 'lb', 2.8));
          } else {
            out.push(...llist('L', BASE.map(n => ({ ...n, c: 'hl' })), { y: 26, doubly: s.impl === 'double', tail: s.impl === 'double' }));
            out.push(T('cap', 10, 45, 80, 7, s.impl === 'double' ? 'each node: key + next + prev pointer; head and tail' : 'each node: key + pointer to the next node', 'lb', 2.8));
          }
          return out;
        },
      },
      {
        t: 'Array: instant get, expensive insertAfter', mile: 'Array',
        b: `<p>An array finds $A[i]$ by address arithmetic: <b>$O(1)$</b>. Appending is $O(1)$ (if the maximum length is known).</p>
            <p>But <code>insertAfter</code> needs a gap: everything behind the position shifts one cell right, $O(ℓ)$ moves ($ℓ$ = current length). Play: insert 10 after 8.</p>`,
        st: { f: 0 }, sim: { n: 5, ms: 800 },
        v: s => {
          const vals = [4, 8, 15, 16, 23];
          const shifted = Math.min(s.f, 3);
          const out = [];
          vals.forEach((v, i) => { let pos = i; if (i >= 2 && 4 - i < shifted) pos = i + 1; out.push(T('a' + v, K.cellX(7, pos, { w: 9, gap: .4 }) - 4.5, 22, 9, 9, v, pos !== i ? 'warn' : 'hl', 3.6)); });
          for (let i = 0; i < 7; i++) out.push(T('ix' + i, K.cellX(7, i, { w: 9, gap: .4 }) - 4.5, 31.6, 9, 4, String(i + 1), 'lb', 2.4));
          if (s.f >= 4) out.push(T('a10', K.cellX(7, 2, { w: 9, gap: .4 }) - 4.5, 22, 9, 9, '10', 'okS', 3.6));
          else out.push(T('a10', K.cellX(7, 2, { w: 9, gap: .4 }) - 4.5, 8, 9, 9, '10', 'solid', 3.6));
          out.push(T('cap', 10, 42, 80, 7, s.f < 4 ? `shifting ${shifted} of 3 elements right…` : 'inserted after 3 shifts: Θ(ℓ) in the worst case', s.f < 4 ? 'panel' : 'ok', 2.8));
          return out;
        },
        tok: () => ({ title: 'Array runtimes', toks: [['get O(1)', 'green'], ['insert O(1)', 'green'], ['insertAfter O(ℓ)', 'red'], ['delete O(ℓ)', 'red']] }),
      },
      {
        t: 'Linked list: walk to get, rewire to insert', mile: 'Linked',
        b: `<p>A singly linked list stores each key with a pointer to its successor. <code>get(i)</code> must <b>follow</b> $i$ pointers from the head: $Θ(i)$.</p>
            <p><code>insertAfter(k, k′)</code> given the node of $k$: create $k′$ anywhere in memory, point $k′$ to $k$'s old successor, then point $k$ to $k′$. Two pointer changes: <b>$O(1)$</b>.</p>`,
        st: { f: 0 }, sim: { n: 4, ms: 1100 },
        v: s => {
          const nodes = BASE.map(n => ({ ...n, c: n.k === 8 ? 'warnS' : 'hl' }));
          let links = nodes.slice(0, -1).map((n, i) => [n.id, nodes[i + 1].id]);
          if (s.f >= 1) { nodes.splice(2, 0, { id: 9, k: 10, c: 'okS', dy: s.f >= 3 ? 0 : 16 }); }
          if (s.f >= 1) { links = links.filter(l => !(l[0] === 2 && l[1] === 3)); links.push([2, 3, s.f >= 2 ? 'transparent' : 'var(--hc)']); }
          if (s.f >= 2) links.push([9, 3, 'var(--green)']), links.push([2, 9, 'var(--green)']);
          const out = llist('L', nodes, { y: 22, links: links.filter(l => l[2] !== 'transparent') });
          out.push(T('cap', 8, 52, 84, 7, ['insertAfter(8, 10): we know where 8 lives', 'create node 10 anywhere in memory', 'set 10.next ← 8.next and 8.next ← 10', 'done in O(1), no shifting'][s.f], s.f === 3 ? 'okS' : 'panel', 2.8));
          return out;
        },
        tok: () => ({ title: 'Singly linked', toks: [['get O(ℓ)', 'red'], ['insertAfter O(1)', 'green'], ['insert O(ℓ)', 'yel'], ['delete O(ℓ)', 'red']], note: 'insert at the end is O(ℓ) because the script\'s singly linked list only has a head pointer.' }),
      },
      {
        t: 'Delete: why doubly linked lists win', mile: 'Delete',
        b: `<p>To delete $k$ we must redirect the <b>predecessor's</b> pointer around $k$. In a singly linked list we cannot reach the predecessor from $k$: walk from the head, $Θ(ℓ)$.</p>
            <p>A doubly linked list stores <code>prev</code> pointers, so the predecessor is one step away: <b>$O(1)$</b>. Price: more memory per node.</p>`,
        st: { kind: 'single', f: 0 }, ctl: [{ k: 'kind', l: 'list', o: [['single', 'singly'], ['double', 'doubly']], fn: s => { s.f = 0; } }], sim: { n: s => s.kind === 'single' ? 5 : 3, ms: 900 },
        v: s => {
          const nodes = BASE.map(n => ({ ...n, c: n.k === 16 ? 'badS' : 'hl' }));
          const out = [];
          if (s.kind === 'single') {
            const walk = Math.min(s.f, 3);
            nodes.forEach((n, i) => { if (i < walk && i <= 2) n.c = i === 2 && walk >= 3 ? 'warnS' : 'blue'; });
            let links = nodes.slice(0, -1).map((n, i) => [n.id, nodes[i + 1].id]);
            if (s.f >= 4) { links = links.filter(l => l[0] !== 3 && l[0] !== 4); links.push([3, 5, 'var(--green)']); nodes[3].dy = 14; nodes[3].c = 'bad'; }
            out.push(...llist('L', nodes, { y: 22, links }));
            out.push(T('cap', 8, 52, 84, 7, s.f < 3 ? `walking from the head to find the predecessor… (${walk} steps)` : s.f === 3 ? 'predecessor 15 found after ℓ-ish steps' : '15.next ← 23: deleted, but it cost Θ(ℓ)', s.f >= 4 ? 'ok' : 'panel', 2.8));
          } else {
            nodes[2].c = s.f >= 1 ? 'warnS' : 'hl';
            let links = nodes.slice(0, -1).map((n, i) => [n.id, nodes[i + 1].id]);
            if (s.f >= 2) { links = links.filter(l => l[0] !== 3 && l[0] !== 4); links.push([3, 5, 'var(--green)']); nodes[3].dy = 14; nodes[3].c = 'bad'; }
            out.push(...llist('L', nodes, { y: 22, links, doubly: true, tail: true }));
            out.push(T('cap', 8, 52, 84, 7, ['delete(16): we are given its node', '16.prev is 15: found in one step', 'rewire 15 ↔ 23: O(1)'][s.f], s.f === 2 ? 'okS' : 'panel', 2.8));
          }
          return out;
        },
        check: { type: 'mc', q: 'Why is <code>delete(k, L)</code> $Θ(ℓ)$ in a singly linked list even if we know where $k$ is stored?', o: ['We need the predecessor to update its pointer, and must search it from the head', 'All elements behind $k$ must be shifted', 'Freeing memory takes linear time', 'The list must be re-sorted'], a: 0, why: 'Without a prev pointer, the predecessor is only reachable from the head.' },
      },
      {
        t: 'The runtime table (script Tab. 4.1)', mile: 'Table',
        b: `<p>Learn this table by understanding <i>why</i>, not by heart:</p>
            <ul><li>arrays: random access good, gaps/shifts bad;</li><li>linked lists: rewiring good, walking bad;</li><li>doubly linked: predecessor and tail for free.</li></ul>
            <p>None is good at everything. Balanced search trees (2-3 trees) later give $O(log n)$ for search, insert and delete.</p>`,
        st: { hl: 'delete' }, ctl: [{ k: 'hl', l: 'operation', o: [['insert', 'insert'], ['get', 'get'], ['insertAfter', 'insertAfter'], ['delete', 'delete']] }],
        v: s => {
          const R = { insert: ['O(1)', 'O(ℓ)', 'O(1)'], get: ['O(1)', 'O(ℓ)', 'O(ℓ)'], insertAfter: ['O(ℓ)', 'O(1)', 'O(1)'], delete: ['O(ℓ)', 'O(ℓ)', 'O(1)'] };
          const ops = Object.keys(R), out = [];
          ['array', 'singly', 'doubly'].forEach((h, j) => out.push(T('h' + j, 34 + j * 21, 4, 19, 6, h, 'lb', 2.7)));
          ops.forEach((op, i) => {
            out.push(T('o' + i, 4, 12 + i * 11, 28, 9, op, op === s.hl ? 'solid' : 'tx r', 2.8));
            R[op].forEach((v, j) => out.push(T('c' + i + j, 34 + j * 21, 12 + i * 11, 19, 9, v, op === s.hl ? (v === 'O(1)' ? 'okS' : 'badS') : (v === 'O(1)' ? 'ok' : 'bad'), 3)));
          });
          return out;
        },
      },
    ],
    recap: [
      { type: 'mc', q: 'Which implementation supports both <code>insertAfter</code> and <code>delete</code> in $O(1)$ (given the node)?', o: ['Doubly linked list', 'Singly linked list', 'Array', 'Sorted array'], a: 0, why: 'The prev pointer makes the predecessor available.' },
      { type: 'mc', q: 'Runtime of <code>get(i, L)</code> in a linked list?', o: ['$Θ(i)$, follow pointers from the head', '$O(1)$', '$O(log i)$', '$Θ(ℓ^2)$'], a: 0, why: 'There is no address arithmetic for linked nodes.' },
      { type: 'mc', q: 'What is the difference between an ADT and a data structure?', o: ['An ADT specifies operations; a data structure implements them (and determines runtimes)', 'They are synonyms', 'An ADT is always faster', 'A data structure has no operations'], a: 0, why: 'Interface vs. implementation.' },
      { type: 'multi', q: 'Which operations are $O(1)$ for an array (with known maximum length)?', o: ['insert(k, L) at the end', 'get(i, L)', 'insertAfter(k, k′, L)', 'delete(k, L)'], a: [0, 1], why: 'insertAfter and delete must shift elements.' },
    ],
  });
})();
