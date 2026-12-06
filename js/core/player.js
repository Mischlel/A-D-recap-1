/* =========================================================
   Module player.
   Learn steps keep ONE stage mounted for the whole module, so
   tiles with the same key glide between steps (in-place morph).
   Right column: narrative card · token morph bar · code/derivation
   ladder · optional inline check. After the last step: recap quiz.
   ========================================================= */
(function (AD) {
  'use strict';
  const { h, fmt, $ } = AD;
  const P = AD.Player = {};
  const calm = () => document.documentElement.classList.contains('calm');

  let root, sub, mod, idx = 0, dir = 1, S = null, els = {}, simTimer = null, rq = -1;

  /* ---------- token morph (FLIP) ---------- */
  function normTok(t) {
    if (t == null) return null;
    if (typeof t === 'string') return { t, c: 'op' };
    if (Array.isArray(t)) return { t: t[0], c: t[1] || '' };
    return t;
  }
  function morphTokens(box, toks) {
    const first = new Map();
    [...box.children].forEach(el => { if (!el._leaving) first.set(el._key, el.getBoundingClientRect()); });
    const old = new Map([...box.children].filter(e => !e._leaving).map(e => [e._key, e]));
    const counts = {}, next = [];
    (toks || []).map(normTok).filter(Boolean).forEach(tk => {
      const key = tk.k || (tk.t + '#' + (counts[tk.t] = (counts[tk.t] || 0) + 1));
      let el = old.get(key);
      if (el) old.delete(key); else { el = h('span'); el._key = key; el._fresh = true; }
      el.className = 'tok ' + (tk.c || '');
      const html = fmt(tk.t); if (el._h !== html) { el.innerHTML = '<span>' + html + '</span>'; el._h = html; }
      next.push(el);
    });
    const bx = box.getBoundingClientRect();
    old.forEach(el => {
      const r = el.getBoundingClientRect(); el._leaving = true;
      Object.assign(el.style, { position: 'absolute', left: (r.left - bx.left) + 'px', top: (r.top - bx.top) + 'px', margin: 0, pointerEvents: 'none' });
      if (calm()) el.remove(); else el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px) scale(.7)' }], { duration: 380, easing: 'ease-in' }).onfinish = () => el.remove();
    });
    next.forEach(el => box.appendChild(el));
    if (calm()) { next.forEach(el => { el._fresh = false; }); return; }
    next.forEach((el, i) => {
      if (el._fresh) { el._fresh = false; el.animate([{ opacity: 0, transform: 'translateY(16px) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 60 + i * 35, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }); return; }
      const a = first.get(el._key), b = el.getBoundingClientRect();
      if (!a) return; const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5) return;
      el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.34,1.3,.64,1)' });
    });
  }

  /* ---------- ladder (code / derivation) ---------- */
  function renderLadder(L) {
    const box = els.lad;
    if (!L) { box.style.display = 'none'; return; }
    box.style.display = '';
    box.classList.toggle('deriv', L.mode === 'deriv');
    const sig = JSON.stringify([L.title, L.mode, L.lines]);
    if (box._sig !== sig) {
      box._sig = sig; box.innerHTML = '';
      box.append(h('div.lh', null, [h('span', { html: fmt(L.title || (L.mode === 'deriv' ? 'Derivation' : 'Pseudocode')) })]));
      box._cursor = h('div.cursor'); box.append(box._cursor);
      box._rows = L.lines.map((ln, i) => {
        const row = L.mode === 'deriv'
          ? h('div.row', null, [h('code', { html: fmt(ln[0]) }), h('span.why', { html: fmt(ln[1] || '') })])
          : h('div.row', null, [h('span.ln', { text: L.nums === false ? '' : String(i + 1) }), h('code', { html: fmt(ln) }), h('span')]);
        if (!calm()) row.animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 40, easing: 'ease-out', fill: 'backwards' });
        box.append(row); return row;
      });
    }
    const hl = L.hl == null ? [] : [].concat(L.hl);
    const upto = L.upto;
    box._rows.forEach((r, i) => {
      r.classList.toggle('on', hl.includes(i));
      r.classList.toggle('off', upto != null && i > upto);
    });
    const c = box._cursor;
    if (hl.length) {
      const a = box._rows[hl[0]], b = box._rows[hl[hl.length - 1]];
      requestAnimationFrame(() => { c.style.opacity = '1'; c.style.top = a.offsetTop + 'px'; c.style.height = (b.offsetTop + b.offsetHeight - a.offsetTop) + 'px'; });
    } else c.style.opacity = '0';
  }

  /* ---------- skeleton ---------- */
  function build() {
    root = $('#player'); root.innerHTML = '';
    els.title = h('div.ptitle');
    els.cnt = h('span.cnt'); els.pills = h('div.pills');
    els.reset = h('button.iconbtn', { title: 'Reset this step', 'aria-label': 'Reset this step', html: AD.ICONS.reset, onclick: () => { resetStep(); } });
    els.top = h('div.ptop', null, [els.title, h('div.stepper', null, [els.cnt, els.pills, els.reset])]);
    els.stageHost = h('div'); els.ctl = h('div.ctl'); els.cap = h('div.cap', { 'aria-live': 'polite' }); els.miles = h('div.miles');
    els.scol = h('div.scol', null, [els.stageHost, els.ctl, els.cap, els.miles]);
    els.narr = h('div.card.narr', { 'aria-live': 'polite' });
    els.morphT = h('span'); els.morphB = h('span.badge'); els.toks = h('div.toks'); els.note = h('div.note');
    els.morph = h('div.morph', null, [h('div.mh', null, [els.morphT, els.morphB]), els.toks, els.note]);
    els.lad = h('div.ladder'); els.check = h('div');
    els.ccol = h('div.ccol', null, [els.narr, els.morph, els.lad, els.check]);
    els.q = h('div.qwrap');
    els.body = h('div.pbody', null, [els.scol, els.ccol, els.q]);
    els.back = h('button.nb.sec', { text: 'Back', onclick: () => back() });
    els.next = h('button.nb.pri', { text: 'Next', onclick: () => next() });
    els.keys = h('span.keys', { html: '<kbd>←</kbd><kbd>→</kbd> steps · <kbd>1</kbd>–<kbd>6</kbd> answers' });
    root.append(h('div.wrap', null, [els.top, els.body]), h('nav.pnav', null, [h('div.wrap', null, [els.keys, els.back, els.next])]));
    S = new AD.Stage(els.stageHost);
  }

  P.open = function (sid, mid, i, rect) {
    sub = AD.DATA.by[sid]; mod = sub && sub.mods.find(m => m.id === mid);
    if (!mod) return AD.go('#/s/' + sid);
    build();
    root.className = 'view on h-' + sub.hue;
    const n = mod.steps.length;
    idx = AD.clamp(i ?? 0, 0, n); rq = -1; dir = 1;
    mod.steps.forEach(s => { if (!s._st) s._st = AD.clone(s.st || {}); });
    els.title.innerHTML = AD.icon(mod.shape || sub.shape, mod.glyph || sub.glyph) + `<div><h1>${fmt(mod.title)}</h1><small>${fmt(sub.title)} · ${n} steps · ${(mod.recap || []).length}-question recap</small></div>`;
    render();
  };
  P.close = function () { stopSim(); if (S) S.clear(); };

  const learnN = () => mod.steps.length;
  function pills() {
    els.pills.innerHTML = '';
    const n = learnN();
    mod.steps.forEach((s, j) => {
      const b = h('button', { 'aria-label': 'Step ' + (j + 1), title: s.t ? s.t.replace(/<[^>]+>|\$/g, '') : 'Check' });
      if (s.q) b.classList.add('q');
      if (j < idx) b.classList.add('done'); if (j === idx) b.classList.add('cur');
      const qq = s.check || (s.q ? s : null); if (qq && qq._st && qq._st.right) b.classList.add('solved');
      b.onclick = () => go(j); els.pills.append(b);
    });
    const r = h('button.rq', { title: 'Recap quiz', 'aria-label': 'Recap quiz' });
    if (idx >= n) r.classList.add('cur'); const pr = AD.Prog.mod(sub.id, mod.id); if (pr && pr.done) r.classList.add('done');
    r.onclick = () => go(n); els.pills.append(r);
    els.cnt.textContent = idx < n ? `${idx + 1} / ${n}` : 'Recap';
  }

  function go(j) { if (j === idx) return; dir = j > idx ? 1 : -1; idx = j; rq = -1; render(); }
  function next() {
    const n = learnN();
    if (idx < n) { dir = 1; idx++; rq = -1; render(); scrollUp(); return; }
    const R = mod.recap || [];
    if (rq < R.length && !(rq < 0 && !AD.prep())) { rq++; renderRecap(); scrollUp(); return; }
    leave();
  }
  function leave() {
    const nx = sub.mods[sub.mods.indexOf(mod) + 1];
    AD.go(nx ? `#/m/${sub.id}/${nx.id}` : `#/x/${sub.id}`, { reveal: true });
  }
  const nextTitle = () => { const nx = sub.mods[sub.mods.indexOf(mod) + 1]; return nx ? 'Next module' : 'Master quiz'; };
  const learnNextLabel = () => idx === learnN() - 1 ? (AD.prep() ? 'Recap quiz →' : 'Recap (optional) →') : 'Next';
  /* prep mode toggled while a module is open: refresh the gate without rebuilding the stage */
  document.addEventListener('ad:prep', () => {
    if (!mod || !root || !root.classList.contains('on')) return;
    if (idx >= learnN()) renderRecap(); else els.next.textContent = learnNextLabel();
  });
  function back() {
    if (idx >= learnN() && rq > -1) { rq--; renderRecap(); return; }
    if (idx > 0) { dir = -1; idx--; rq = -1; render(); }
  }
  const scrollUp = () => { if (innerWidth < 980) window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); };
  P.key = function (e) {
    if (!mod || !root.classList.contains('on')) return;
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') { if (!els.next.disabled) { e.preventDefault(); next(); } }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    else if (/^[1-6]$/.test(e.key)) { const c = root.querySelector('.qcard, .icheck'); if (c && c._keys) c._keys(+e.key - 1); }
    else if (e.key === ' ' && cur() && cur().sim && !(e.target && e.target.closest && e.target.closest('button, a, [role="button"], input, textarea, select'))) { e.preventDefault(); toggleSim(); }
    else if ((e.key === '.' || e.key === ',') && cur() && cur().sim) { e.preventDefault(); stepSim(e.key === '.' ? 1 : -1); }
  };

  const cur = () => idx < learnN() ? mod.steps[idx] : null;

  /* ---------- main render ---------- */
  function render() {
    stopSim();
    const n = learnN();
    AD.Prog.step(sub.id, mod.id, Math.min(idx, n), n);
    try { history.replaceState(null, '', `#/m/${sub.id}/${mod.id}/${idx}`); } catch (e) { }
    pills();
    els.back.disabled = idx === 0;
    if (idx >= n) { root.classList.add('qmode'); renderRecap(); return; }
    root.classList.remove('qmode');
    const s = mod.steps[idx];
    if (s.q) { renderCheckStep(s); return; }
    els.reset.style.visibility = (s.st || s.sim) ? 'visible' : 'hidden';
    // narrative
    const learnIdx = mod.steps.filter(x => !x.q).indexOf(s) + 1, learnTot = mod.steps.filter(x => !x.q).length;
    const inner = h('div', { class: dir > 0 ? 'swap-in-r' : 'swap-in-l' }, [
      h('div.kick', null, [h('span', { text: `Step ${learnIdx} of ${learnTot}` }), s.badge ? h('span.badge', { html: fmt(s.badge) }) : null]),
      h('h2', { html: fmt(s.t) }), h('div.bd', { html: fmt(s.b || '') }),
    ]);
    els.narr.innerHTML = ''; els.narr.append(inner);
    // controls
    buildCtl(s);
    // milestones
    const miles = mod.steps.map((x, j) => [x, j]).filter(([x]) => x.mile);
    els.miles.innerHTML = '';
    miles.forEach(([x, j]) => els.miles.append(h('button', { class: (j < idx ? 'past' : '') + (j === idx ? ' cur' : ''), onclick: () => go(j) }, [h('i'), h('span', { html: fmt(x.mile) })])));
    // inline check
    els.check.innerHTML = '';
    if (s.check) AD.Q.mount(els.check, s.check, { inline: true, optional: true, kicker: 'Quick check', onDone: () => pills() });
    els.next.textContent = learnNextLabel();
    els.next.disabled = false;
    draw(true);
    if (s.sim && s.sim.auto && !calm()) setTimeout(() => { if (cur() === s) playSim(); }, 700);
  }

  const api = { draw: () => draw(), set: (k, v) => { const s = cur(); if (!s) return; s._st[k] = v; draw(); syncCtl(); }, get st() { const s = cur(); return s ? s._st : {}; } };
  function draw(enter) {
    const s = cur(); if (!s || s.q) return;
    const st = s._st;
    S.render(s.v ? s.v(st, api) : []);
    const cap = s.cap ? s.cap(st, api) : '';
    if (els.cap._h !== cap) { els.cap.innerHTML = fmt(cap); els.cap._h = cap; if (!enter) { els.cap.classList.remove('flash'); void els.cap.offsetWidth; els.cap.classList.add('flash'); } }
    const tk = s.tok ? s.tok(st, api) : null;
    if (tk) { els.morph.style.display = ''; els.morphT.innerHTML = fmt(tk.title || 'Live expression'); els.morphB.innerHTML = fmt(tk.badge || ''); els.morphB.style.display = tk.badge ? '' : 'none'; morphTokens(els.toks, tk.toks); els.note.innerHTML = fmt(tk.note || ''); }
    else { els.morph.style.display = 'none'; els.toks.innerHTML = ''; }
    renderLadder(s.lad ? s.lad(st, api) : null);
    if (s.sim) syncSimLabel();
  }

  /* ---------- controls ---------- */
  function buildCtl(s) {
    els.ctl.innerHTML = '';
    const st = s._st;
    (s.ctl || []).forEach((g, gi) => {
      const wrap = h('div.g');
      if (g.l) wrap.append(h('span', { html: fmt(g.l) }));
      if (g.o) {
        const seg = h('div.seg', { role: 'group' });
        g.o.forEach((o, oi) => {
          const val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : String(o);
          seg.append(h('button', { 'aria-pressed': String(String(st[g.k]) === String(val)), html: fmt(lab), 'data-k': g.k, 'data-v': val, onclick: () => { st[g.k] = typeof val === 'number' ? +val : val; if (g.fn) g.fn(st, api); syncCtl(); draw(); } }));
        });
        wrap.append(seg);
      } else if (g.range) {
        const [a, b, stp] = g.range;
        const r = h('input', { type: 'range', min: a, max: b, step: stp || 1, value: st[g.k], 'data-k': g.k, 'aria-label': g.l || g.k });
        const v = h('span.val', { text: st[g.k] });
        r.oninput = () => { st[g.k] = +r.value; v.textContent = r.value; if (g.fn) g.fn(st, api); draw(); };
        wrap.append(r, v);
      } else if (g.act) {
        wrap.append(h('button.act' + (g.sec ? '.sec' : ''), { html: fmt(g.act), onclick: () => { g.fn(st, api); syncCtl(); draw(); } }));
      }
      els.ctl.append(wrap);
    });
    if (s.sim) {
      const b = (ic, t, fn) => h('button', { html: ic, title: t, 'aria-label': t, onclick: fn });
      els.simLbl = h('span.val');
      els.playBtn = h('button.act', { html: '▶ Play', 'aria-label': 'Play simulation', 'aria-pressed': 'false', onclick: () => toggleSim() });
      els.ctl.append(h('div.g', null, [
        h('div.seg', null, [b('⏮', 'Start', () => setFrame(0)), b('◀', 'Previous frame ( , )', () => stepSim(-1)), b('▶', 'Next frame ( . )', () => stepSim(1)), b('⏭', 'End', () => setFrame(simN() - 1))]),
        els.playBtn, els.simLbl,
      ]));
    }
  }
  function syncCtl() {
    const s = cur(); if (!s) return;
    els.ctl.querySelectorAll('.seg button[data-k]').forEach(b => b.setAttribute('aria-pressed', String(String(s._st[b.dataset.k]) === b.dataset.v)));
    els.ctl.querySelectorAll('input[type=range][data-k]').forEach(r => { r.value = s._st[r.dataset.k]; if (r.nextSibling) r.nextSibling.textContent = r.value; });
  }
  function resetStep() { const s = cur(); if (!s) return; stopSim(); s._st = AD.clone(s.st || {}); buildCtl(s); draw(); }

  /* ---------- simulation frames (state key f) ---------- */
  const simN = () => { const s = cur(); return s && s.sim ? (typeof s.sim.n === 'function' ? s.sim.n(s._st) : s.sim.n) : 0; };
  function setFrame(f) { const s = cur(); if (!s) return; s._st.f = AD.clamp(f, 0, simN() - 1); draw(); }
  function stepSim(d) { const s = cur(); if (!s || !s.sim) return; stopSim(); setFrame((s._st.f || 0) + d); }
  function syncSimLabel() { const s = cur(); if (els.simLbl && s) els.simLbl.textContent = `${(s._st.f || 0) + 1}/${simN()}`; }
  function playSim() {
    const s = cur(); if (!s || !s.sim) return;
    if ((s._st.f || 0) >= simN() - 1) s._st.f = 0, draw();
    if (els.playBtn) { els.playBtn.innerHTML = '❚❚ Pause'; els.playBtn.setAttribute('aria-label', 'Pause simulation'); els.playBtn.setAttribute('aria-pressed', 'true'); }
    simTimer = setInterval(() => {
      const c = cur(); if (!c || c !== s) return stopSim();
      if ((s._st.f || 0) >= simN() - 1) return stopSim();
      s._st.f = (s._st.f || 0) + 1; draw();
    }, s.sim.ms || 900);
  }
  function stopSim() { if (simTimer) clearInterval(simTimer); simTimer = null; if (els.playBtn) { els.playBtn.innerHTML = '▶ Play'; els.playBtn.setAttribute('aria-label', 'Play simulation'); els.playBtn.setAttribute('aria-pressed', 'false'); } }
  function toggleSim() { simTimer ? stopSim() : playSim(); }

  /* ---------- standalone check step ---------- */
  function renderCheckStep(s) {
    root.classList.add('qmode'); els.reset.style.visibility = 'hidden';
    els.q.innerHTML = '';
    const wrap = h('div', { class: dir > 0 ? 'swap-in-r' : 'swap-in-l' }); els.q.append(wrap);
    AD.Q.mount(wrap, s, { kicker: 'Quick check', optional: true, focus: matchMedia('(pointer: fine)').matches, onDone: () => pills() });
    els.next.textContent = learnNextLabel(); els.next.disabled = false;
  }

  /* ---------- recap quiz ---------- */
  function renderRecap() {
    const R = mod.recap || [];
    root.classList.add('qmode'); els.reset.style.visibility = 'hidden';
    els.q.innerHTML = ''; els.back.disabled = false;
    const nx = sub.mods[sub.mods.indexOf(mod) + 1];
    const prep = AD.prep();
    if (rq < 0) {
      els.q.append(h('div.bigcard.enter-up', null, [
        h('div.qk', null, [h('span', { text: 'Recap quiz' }), prep ? null : h('span.opt-tag', { text: 'optional' })]),
        h('h2', { html: `Show what stuck: ${R.length} questions` }),
        h('p', { html: prep
          ? 'Every question needs a correct answer before you move on. Wrong answers give you a hint first, the solution only unlocks after two tries.'
          : 'Prep mode is off, so this quiz is optional: answer what you like and skip the rest with <b>Next</b> or <kbd>→</kbd>. Switch prep mode on in the top bar to make every answer required again.' }),
        h('div.acts', null, [
          h('button.qb', { text: 'Start the quiz', onclick: () => { rq = 0; renderRecap(); } }),
          prep ? null : h('button.qb.sec', { text: 'Skip to ' + nextTitle().toLowerCase() + ' →', onclick: () => leave() }),
          h('button.qb.sec', { text: 'Review the steps again', onclick: () => go(0) }),
        ]),
      ]));
      els.next.textContent = prep ? 'Start' : 'Skip: ' + nextTitle() + ' →'; els.next.disabled = false; return;
    }
    if (rq >= R.length) {
      const first = R.filter(q => q._st && q._st.right && q._st.firstTry).length;
      const skipped = R.filter(q => !(q._st && q._st.done)).length;
      if (!skipped) AD.Prog.recap(sub.id, mod.id, first, R.length); pills();
      const pct = R.length ? first / R.length : 1;
      const msg = skipped ? `You skipped ${skipped} question${skipped > 1 ? 's' : ''}. The module counts as done once every recap question is answered: use Back or retake the quiz whenever you like.`
        : pct >= .99 ? 'Flawless. This topic is locked in.' : pct >= .7 ? 'Strong! Skim the ones you missed and you are set.' : pct >= .4 ? 'Getting there. Replay the steps of the parts that wobbled.' : 'Worth another round: run through the steps again, then retake the quiz.';
      els.q.append(h('div.bigcard.enter-up', null, [
        h('div.qk', { text: 'Recap done' }),
        h('div.score', { html: `${first}<small> / ${R.length} first try${skipped ? ` · ${skipped} skipped` : ''}</small>` }),
        h('p', { html: msg, style: { marginTop: '12px' } }),
        h('div.acts', null, [
          h('button.qb', { html: nx ? 'Next module: ' + fmt(nx.title) + ' →' : 'Master quiz →', onclick: () => next() }),
          h('button.qb.sec', { text: 'Retake quiz', onclick: () => { R.forEach(q => { delete q._st; }); rq = 0; renderRecap(); } }),
          h('button.qb.sec', { text: 'Back to ' + sub.title.replace(/&amp;/g, '&'), onclick: () => AD.go('#/s/' + sub.id) }),
        ]),
      ]));
      if (pct >= .7 && !skipped) setTimeout(() => AD.confetti(pct >= .99 ? 180 : 100), 250);
      els.next.textContent = nx ? 'Next module →' : 'Master quiz →'; els.next.disabled = false; return;
    }
    const q = R[rq];
    const bar = h('div.bar', null, [h('i', { style: { width: (rq / R.length * 100) + '%' } })]);
    els.q.append(h('div.rqhead', null, [h('span', { text: `Question ${rq + 1} / ${R.length}` }), bar]));
    requestAnimationFrame(() => { bar.firstChild.style.width = ((rq + (q._st && q._st.done ? 1 : 0)) / R.length * 100) + '%'; });
    const wrap = h('div', { class: 'swap-in-r' }); els.q.append(wrap);
    AD.Q.mount(wrap, q, { kicker: 'Recap · ' + (rq + 1), optional: !prep, focus: matchMedia('(pointer: fine)').matches, onDone: () => { els.next.disabled = false; bar.firstChild.style.width = ((rq + 1) / R.length * 100) + '%'; } });
    els.next.textContent = rq === R.length - 1 ? 'See result' : 'Next question';
    els.next.disabled = prep && !(q._st && q._st.done);
  }
})(window.AD);
