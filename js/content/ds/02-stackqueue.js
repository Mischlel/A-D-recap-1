(function () {
  const { T, K } = AD;
  const BR = '([{}]())'.split('');
  const BF = []; {
    const st = []; let ok = true;
    BF.push({ i: -1, st: [], msg: 'scan left to right' });
    BR.forEach((c, i) => {
      if ('([{'.includes(c)) { st.push({ c, id: i }); BF.push({ i, st: st.map(x => ({ ...x })), msg: `"${c}" opens: push` }); }
      else { const top = st.pop(); const match = top && '([{'.indexOf(top.c) === ')]}'.indexOf(c); if (!match) ok = false; BF.push({ i, st: st.map(x => ({ ...x })), msg: `"${c}" closes: pop "${top ? top.c : '∅'}" ${match ? '✓ matches' : '✗'}`, pop: top && top.id }); }
    });
    BF.push({ i: BR.length, st: [], msg: ok && !st.length ? 'stack empty at the end: balanced ✓' : 'not balanced', end: true });
  }
  // ring buffer ops
  const RB = []; {
    const N = 6, A = Array(N).fill(null); let head = 0, tail = 0, cnt = 0, v = 1;
    const snap = (msg, hl) => RB.push({ A: A.slice(), head, tail, cnt, msg, hl });
    snap('empty: head = tail = 0');
    const enq = () => { A[tail] = v++; const t = tail; tail = (tail + 1) % N; cnt++; snap(`enqueue(${A[t]}) at index ${t}, tail → ${tail}`, t); };
    const deq = () => { const x = A[head]; A[head] = null; const h = head; head = (head + 1) % N; cnt--; snap(`dequeue() = ${x} from index ${h}, head → ${head}`, h); };
    enq(); enq(); enq(); enq(); deq(); deq(); enq(); enq(); enq(); deq();
  }

  AD.module('ds', {
    id: 'stackqueue', title: 'Stacks & Queues', sub: 'LIFO vs. FIFO, O(1) implementations, bracket matching and the ring buffer',
    glyph: '⇅', shape: 'square', tags: ['script 4.2 / 4.3'],
    steps: [
      {
        t: 'Stack: last in, first out', mile: 'Stack',
        b: `<p>A <b>stack</b> (Stapel, Keller) only gives access to the most recently inserted key, like a pile of plates. Operations: <code>push(k, S)</code>, <code>pop(S)</code>, <code>top(S)</code>, <code>isEmpty(S)</code>.</p>
            <p>Implementation: a singly linked list with the <b>newest element at the front</b>: push inserts at the head, pop removes the head. Both <b>$Θ(1)$</b>. Try it:</p>`,
        st: { S: [3, 7], nx: 5 },
        ctl: [{ act: 'push', fn: s => { if (s.S.length < 6) { s.S.push(s.nx); s.nx = (s.nx * 7 + 3) % 20 + 1; } } }, { act: 'pop', sec: true, fn: s => { s.S.pop(); } }],
        v: s => {
          const out = [T('base', 30, 52, 40, 2, '', 'solid', 2)];
          s.S.forEach((v, i) => out.push(T('s' + v + '_' + i, 34, 45 - i * 7.4, 32, 6.6, v, i === s.S.length - 1 ? 'warnS big' : 'hl', 3.4)));
          if (s.S.length) out.push(T('top', 68, 45 - (s.S.length - 1) * 7.4, 14, 6.6, '← top', 'tx', 3));
          else out.push(T('emp', 34, 40, 32, 7, 'empty', 'ghost', 3));
          return out;
        },
        tok: s => ({ title: 'Stack content (top right)', toks: s.S.length ? s.S.map((v, i) => [String(v), i === s.S.length - 1 ? 'yel' : 'blue']) : [['∅', '']] }),
      },
      {
        t: 'Stack in action: matching brackets', mile: 'Brackets',
        b: `<p>Classic stack application: is a bracket string balanced? Push every opening bracket; on a closing bracket, pop and check that the types match. Balanced ⇔ every pop matches and the stack is empty at the end.</p>`,
        st: { f: 0 }, sim: { n: BF.length, ms: 850 },
        v: s => {
          const F = BF[s.f], out = [];
          BR.forEach((c, i) => out.push(T('c' + i, 14 + i * 9.4, 6, 8, 8, c, i === F.i ? 'solid big' : i < F.i ? 'dim big' : 'big', 4)));
          out.push(T('base', 38, 54, 24, 1.6, '', 'solid', 2));
          F.st.forEach((x, k) => out.push(T('st' + x.id, 40, 47 - k * 7, 20, 6.4, x.c, 'warn big', 3.6)));
          out.push(T('msg', 6, 22, 88, 7, F.msg, F.end ? 'okS' : 'panel', 2.9));
          return out;
        },
      },
      {
        t: 'Queue: first in, first out', mile: 'Queue',
        b: `<p>A <b>queue</b> (Schlange) gives access to the <b>oldest</b> key: <code>enqueue(k, S)</code> adds at the back, <code>dequeue(S)</code> removes from the front.</p>
            <p>Implementation: singly linked list <b>plus a tail pointer</b>. Enqueue appends at the tail, dequeue removes at the head: both $O(1)$. The other way round would fail: removing the <i>last</i> element needs its predecessor.</p>`,
        st: { Q: [[1, 2], [2, 9], [3, 4]], nx: 6, id: 4 },
        ctl: [{ act: 'enqueue', fn: s => { if (s.Q.length < 7) { s.Q.push([s.id++, s.nx]); s.nx = (s.nx * 5 + 2) % 19 + 1; } } }, { act: 'dequeue', sec: true, fn: s => { s.Q.shift(); } }],
        v: s => {
          const out = [];
          s.Q.forEach(([id, v], i) => out.push(T('q' + id, 12 + i * 11, 22, 9.4, 9, v, i === 0 ? 'blueS big' : i === s.Q.length - 1 ? 'purS big' : 'hl', 3.6)));
          s.Q.slice(0, -1).forEach(([id], i) => out.push(AD.Arr('qa' + i, 12 + i * 11 + 9.4, 26.5, 12 + (i + 1) * 11, 26.5, 'var(--hc)', .4)));
          if (s.Q.length) { out.push(T('hd', 10, 12, 14, 5, 'head ↓', 'lb', 2.6), T('tl', 12 + (s.Q.length - 1) * 11 - 2, 33, 14, 5, '↑ tail', 'lb', 2.6)); }
          out.push(T('cap', 8, 46, 84, 7, 'dequeue ← front ··· back ← enqueue', 'lb', 2.8));
          return out;
        },
        check: { type: 'mc', q: 'Queue via singly linked list with head and tail pointer. Where do we enqueue and dequeue?', o: ['Enqueue at the tail, dequeue at the head', 'Enqueue at the head, dequeue at the tail', 'Both at the head', 'Both at the tail'], a: 0, hint: 'Which end can you remove from without knowing a predecessor?', why: 'Removing at the tail would require the second-to-last node.' },
      },
      {
        t: 'Queue in an array: the ring buffer', mile: 'Ring buffer',
        b: `<p>If a maximum size is known, a queue fits into an array used as a <b>ring</b>: indices $head$ and $tail$ move forward modulo $N$, so the queue can wrap around the end of the array.</p>
            <p>enqueue: $A[tail] ← k$, $tail ← (tail + 1) mod N$. dequeue: read $A[head]$, $head ← (head + 1) mod N$. Both $O(1)$.</p>`,
        st: { f: 0 }, sim: { n: RB.length, ms: 1000 },
        v: s => {
          const F = RB[s.f], out = [], N = 6;
          for (let i = 0; i < N; i++) {
            const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = 50 + 18 * Math.cos(a), y = 26 + 14.5 * Math.sin(a);
            out.push(T('r' + i, x - 4.7, y - 4, 9.4, 8, F.A[i] == null ? '' : F.A[i], F.A[i] == null ? 'ghost' : i === F.hl ? 'warnS big' : 'hl big', 3.4));
            out.push(T('ri' + i, x - 3 + Math.cos(a) * 8.2, y - 1.8 + Math.sin(a) * 6.8, 6, 3.6, String(i), 'lb', 2.4));
          }
          const ang = i => -Math.PI / 2 + i * 2 * Math.PI / N, same = F.head === F.tail;
          const ha = ang(F.head), ta = ang(F.tail), ox = same ? 4.6 : 0;
          out.push(T('ph', 50 + 6 * Math.cos(ha) - 4 + Math.sin(ha) * ox, 26 + 4.8 * Math.sin(ha) - 2.3 - Math.cos(ha) * ox, 8, 4.6, 'head', 'blueS pill', 2.3));
          out.push(T('pt', 50 + (same ? 6 : 10) * Math.cos(ta) - 4 - Math.sin(ta) * ox, 26 + (same ? 4.8 : 7.2) * Math.sin(ta) - 2.3 + Math.cos(ta) * ox, 8, 4.6, 'tail', 'purS pill', 2.3));
          out.push(T('msg', 4, 53, 92, 7, F.msg, 'panel', 2.8));
          return out;
        },
        tok: s => ({ title: 'Indices', toks: [['head = ' + RB[s.f].head, 'blue'], ['tail = ' + RB[s.f].tail, 'pur'], ['size = ' + RB[s.f].cnt, '']] }),
      },
    ],
    recap: [
      { type: 'mc', q: 'Stack: push 1, push 2, push 3, pop, push 4, pop, pop. What is popped last?', o: ['2', '1', '3', '4'], a: 0, hint: 'Write the stack after every operation.', why: 'Pops return 3, 4, 2.' },
      { type: 'mc', q: 'Queue: enqueue 1, 2, 3, dequeue, enqueue 4, dequeue. Which element is now at the front?', o: ['3', '1', '2', '4'], a: 0, why: 'Dequeues return 1 and 2; remaining 3, 4.' },
      { type: 'mc', q: 'Which ADT matches "undo" in an editor?', o: ['Stack', 'Queue', 'Priority queue', 'Dictionary'], a: 0, why: 'The most recent action is undone first: LIFO.' },
      { type: 'mc', q: 'Is <code>( [ ) ]</code> balanced?', o: ['No: ")" pops "[" which does not match', 'Yes, every bracket is closed', 'Yes, the stack is empty at the end', 'Cannot be decided with a stack'], a: 0, why: 'Types must match on every pop.' },
      { type: 'num', q: 'Ring buffer with $N = 5$, $tail = 4$. After one enqueue, what is $tail$?', a: 0, why: '$(4 + 1) mod 5 = 0$: it wraps around.' },
    ],
  });
})();
