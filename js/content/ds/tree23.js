/* 2-3 tree (external: keys in leaves) with frame recording for animations.
   Separators are derived: s_i = max key of child i (for all but the last child). */
(function () {
  const { T, K } = AD;
  let uid = 0;
  const leaf = k => ({ id: 'L' + k, leaf: true, k });
  const node = ch => ({ id: 'N' + (++uid), ch });
  const maxKey = n => n.leaf ? n.k : maxKey(n.ch[n.ch.length - 1]);
  const seps = n => n.ch.slice(0, -1).map(maxKey);
  const clone = t => JSON.parse(JSON.stringify(t));
  const childIndex = (n, x) => { const s = seps(n); let i = 0; while (i < s.length && x > s[i]) i++; return i; };

  function pathTo(root, x) { // list of internal nodes down to the parent of leaves
    const p = []; let n = root;
    while (!n.leaf) { p.push(n); const c = n.ch[childIndex(n, x)]; if (c.leaf) break; n = c; }
    return p;
  }
  function parentOf(root, target) {
    if (root.leaf) return null;
    for (const c of root.ch) { if (c === target) return root; const r = parentOf(c, target); if (r) return r; }
    return null;
  }

  /** insert x, returns { root, frames } */
  function insert(root0, x) {
    let root = clone(root0); const F = [];
    const snap = (msg, hl, kind) => F.push({ root: clone(root), msg, hl: hl || {}, kind });
    const P = pathTo(root, x);
    snap(`search(${x}): follow the separators`, Object.fromEntries(P.map(n => [n.id, 'solid'])), 'search');
    const p = P[P.length - 1];
    if (p.ch.some(c => c.leaf && c.k === x)) { snap(`${x} is already there`, { ['L' + x]: 'badS' }, 'dup'); return { root, frames: F }; }
    let i = 0; while (i < p.ch.length && p.ch[i].k < x) i++;
    p.ch.splice(i, 0, leaf(x));
    snap(`new leaf ${x}; parent now has ${p.ch.length} children`, { ['L' + x]: 'okS', [p.id]: p.ch.length === 4 ? 'badS' : 'warnS' }, 'leaf');
    let v = p;
    while (v.ch.length === 4) {
      const L = node(v.ch.slice(0, 2)), R = node(v.ch.slice(2));
      L.id = v.id; // keep the left half's identity so it glides
      const par = parentOf(root, v);
      if (!par) { root = node([L, R]); snap(`root split: middle separator ${maxKey(L)} becomes a new root (height +1)`, { [root.id]: 'okS', [L.id]: 'warnS', [R.id]: 'warnS' }, 'split'); break; }
      const j = par.ch.indexOf(v); par.ch.splice(j, 1, L, R);
      snap(`split into 2 + 2; separator ${maxKey(L)} moves up`, { [L.id]: 'warnS', [R.id]: 'warnS', [par.id]: par.ch.length === 4 ? 'badS' : 'hl' }, 'split');
      v = par;
    }
    snap(`done: all leaves on one level`, {}, 'done');
    return { root, frames: F };
  }

  /** delete x, returns { root, frames } */
  function remove(root0, x) {
    let root = clone(root0); const F = [];
    const snap = (msg, hl, kind) => F.push({ root: clone(root), msg, hl: hl || {}, kind });
    const P = pathTo(root, x), p = P[P.length - 1];
    snap(`search(${x})`, Object.fromEntries(P.map(n => [n.id, 'solid']).concat([['L' + x, 'badS']])), 'search');
    const li = p.ch.findIndex(c => c.leaf && c.k === x);
    if (li < 0) { snap(`${x} not found`, {}, 'none'); return { root, frames: F }; }
    p.ch.splice(li, 1);
    snap(`leaf ${x} removed; parent has ${p.ch.length} child${p.ch.length > 1 ? 'ren' : ''}`, { [p.id]: p.ch.length === 1 ? 'badS' : 'hl' }, 'cut');
    let v = p;
    while (v !== root && v.ch.length === 1) {
      const par = parentOf(root, v), j = par.ch.indexOf(v);
      // prefer a neighbour with 3 children (adoption); otherwise merge with the left one if it exists
      const cand = [j - 1, j + 1].filter(q => q >= 0 && q < par.ch.length);
      const ui = cand.find(q => par.ch[q].ch.length === 3) ?? cand[0], u = par.ch[ui];
      if (u.ch.length === 3) {
        if (ui < j) v.ch.unshift(u.ch.pop()); else v.ch.push(u.ch.shift());
        snap(`neighbour has 3 children: adopt one (separators updated)`, { [v.id]: 'okS', [u.id]: 'warnS' }, 'adopt');
        break;
      }
      if (ui < j) u.ch.push(v.ch[0]); else u.ch.unshift(v.ch[0]);
      par.ch.splice(j, 1);
      snap(`neighbour has 2 children: merge, the parent loses a child`, { [u.id]: 'okS', [par.id]: par.ch.length === 1 ? 'badS' : 'hl' }, 'merge');
      v = par;
    }
    if (!root.leaf && root.ch.length === 1 && !root.ch[0].leaf) { root = root.ch[0]; snap('root has a single child: delete the root (height −1)', { [root.id]: 'okS' }, 'shrink'); }
    snap('done', {}, 'done');
    return { root, frames: F };
  }

  function toKTree(n, hl) {
    if (n.leaf) return { id: n.id, t: n.k, box: 1, w: 5.6, c: hl[n.id] || 'blue', fs: 2.8 };
    const s = seps(n);
    return { id: n.id, t: s.join(' · '), box: 1, w: 3.6 + 4.4 * s.length, c: hl[n.id] || 'hl', fs: 2.8, ch: n.ch.map(c => toKTree(c, hl)) };
  }
  function render(root, hl = {}, o = {}) {
    return K.tree('tt', toKTree(root, hl), { x0: o.x0 ?? 3, x1: o.x1 ?? 97, y0: o.y0 ?? 7, dy: o.dy ?? 14, nh: 6, round: false });
  }
  function height(n) { return n.leaf ? 0 : 1 + height(n.ch[0]); }
  function leaves(n) { return n.leaf ? 1 : n.ch.reduce((a, c) => a + leaves(c), 0); }
  /** explicit builder: spec like [[3,5],[12,15,17],[20,24,31]] (nested arrays of leaves) */
  function make(spec) { return Array.isArray(spec) ? node(spec.map(make)) : leaf(spec); }

  AD.T23 = { insert, remove, render, make, seps, maxKey, height, leaves, clone, childIndex };
})();
