/* =========================================================
   Question engine. One widget for inline checks, recap quizzes
   and master exercises.
   Rule: a wrong answer never reveals the solution right away.
   You get a hint and must try again; only after 2 misses does a
   "Reveal" button appear (you can still keep trying).
   types: mc · multi · num · text · order · cells · self
   ========================================================= */
(function (AD) {
  'use strict';
  const { h, fmt } = AD;
  const Q = AD.Q = {};

  Q.norm = s => String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/->|→|⇒/g, '').replace(/[\s,;]+/g, '').replace(/\.$/, '').replace(/[·*×]/g, '');
  function parseNum(s) {
    s = String(s).trim().replace(/[−–]/g, '-').replace(',', '.').replace(/\s+/g, '');
    if (/^(inf|∞|infinity)$/i.test(s)) return Infinity;
    if (/^-(inf|∞)$/i.test(s)) return -Infinity;
    const f = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); if (f) return +f[1] / +f[2];
    return s === '' ? NaN : Number(s);
  }
  const optLetter = i => String(i + 1);
  const GENERIC = ['Not quite. Re-read the question and try again.', 'Still not it. Look at the hint and give it one more go.'];

  /** grade helper for master mode */
  function scoreOf(st, pts) {
    if (!pts) return 0;
    if (st.partial != null) return Math.round(st.partial * pts * 2) / 2;
    if (!st.right || st.revealed) return 0;
    return st.firstTry ? pts : st.tries <= 1 ? pts / 2 : 0;
  }
  Q.scoreOf = scoreOf;

  Q.mount = function (host, q, opts = {}) {
    const st = q._st || (q._st = { done: false, right: false, tries: 0, revealed: false, firstTry: false });
    const kick = opts.kicker || (q.type === 'self' ? 'Explain it' : 'Quick check');
    const card = h('div', { class: opts.inline ? 'icheck' : 'qcard' + (opts.flat ? ' inline' : '') });
    const head = h('div.qk', null, [h('span', { html: kick }), opts.optional ? h('span.opt-tag', { text: 'optional' }) : null, opts.pts ? h('span.pts', { text: opts.pts + ' P' }) : null]);
    card.append(head, h('div.qq', { html: fmt(q.q) }));
    if (q.code) card.append(h('div.qcode', { text: q.code }));
    if (q.fig) { const f = h('div.qfig'); const sh = h('div'); f.append(sh); card.append(f); const S = new AD.Stage(sh); requestAnimationFrame(() => S.render(q.fig())); }
    const body = h('div'); card.append(body);
    const fb = h('div.fb', { 'aria-live': 'polite' }); card.append(fb);
    host.append(card);

    const finish = () => { opts.onDone && opts.onDone(st, opts.pts ? Q.finalScore(q, opts.pts) : 0); };
    const showWhy = (lead) => {
      const why = q.why ? `<div class="why"><b>${lead}</b> ${fmt(q.why)}</div>` : `<div class="why"><b>${lead}</b></div>`;
      fb.innerHTML = (st.right ? `<div class="good"><b>${st.firstTry ? 'Spot on!' : 'Got it!'}</b> ${st.firstTry ? 'First try.' : 'Persistence pays.'}</div>` : '') + why;
    };
    const wrong = (extra) => {
      st.tries++;
      const hint = extra || (q.hints && q.hints[Math.min(st.tries - 1, q.hints.length - 1)]) || q.hint || GENERIC[Math.min(st.tries - 1, 1)];
      fb.innerHTML = `<div class="hint"><b>Not quite${st.tries > 1 ? ' yet' : ''}.</b> ${fmt(hint)}</div>`;
      if (st.tries >= 2) {
        const acts = h('div.acts', null, [h('button.qb.sec.small', { text: 'Reveal the solution', onclick: () => { st.revealed = true; st.done = true; st.right = false; paintAll(); showWhy('Here’s how it works:'); finish(); } })]);
        fb.append(acts);
      }
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      opts.onWrong && opts.onWrong(st);
    };
    const correct = () => {
      st.firstTry = st.tries === 0; st.right = true; st.done = true;
      paintAll(); showWhy(q.whyLead || 'Why:'); card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump'); finish();
    };
    let paintAll = () => { };

    /* ---------------- MC ---------------- */
    if (q.type === 'mc' || q.type === 'multi') {
      const multi = q.type === 'multi';
      const order = q.fixed ? q.o.map((_, i) => i) : (q._ord || (q._ord = AD.shuffle(q.o.length, AD.seed(q.q))));
      const ans = multi ? new Set(q.a) : new Set([q.a ?? 0]);
      st.wrongs = st.wrongs || [];
      const sel = new Set(st.sel || []);
      const box = h('div.opts'); body.append(box);
      const btns = order.map((k, n) => {
        const b = h('button.opt', { 'data-k': k }, opts.noKeys ? [h('span', { html: fmt(q.o[k]) })] : [h('kbd', { text: optLetter(n) }), h('span', { html: fmt(q.o[k]) })]);
        box.append(b); return b;
      });
      paintAll = () => btns.forEach(b => {
        const k = +b.dataset.k;
        b.classList.toggle('sel', multi && sel.has(k) && !st.done);
        if (!multi && st.wrongs.includes(k)) { b.classList.add('no'); b.disabled = true; }
        if (st.done) { b.disabled = true; b.classList.remove('sel'); if (ans.has(k)) b.classList.add('ok'); else if (multi && sel.has(k)) b.classList.add('no'); }
      });
      let chk;
      if (multi) {
        chk = h('button.qb', { text: 'Check', style: { marginTop: '12px' } });
        body.append(h('div.inrow', null, [chk, h('span.tries', { text: 'Select all that apply' })]));
        chk.onclick = () => {
          if (st.done) return;
          st.sel = [...sel];
          const ok = ans.size === sel.size && [...ans].every(k => sel.has(k));
          if (opts.pts && st.tries === 0 && !ok) {
            let good = 0; q.o.forEach((_, k) => { if (ans.has(k) === sel.has(k)) good++; }); st.partialFirst = good / q.o.length;
          }
          if (ok) correct(); else {
            const missing = [...ans].filter(k => !sel.has(k)).length, extra = [...sel].filter(k => !ans.has(k)).length;
            wrong((q.hint ? fmt(q.hint) + ' ' : '') + `<span class="c-mut">(${missing ? missing + ' correct option' + (missing > 1 ? 's' : '') + ' missing' : ''}${missing && extra ? ', ' : ''}${extra ? extra + ' selected option' + (extra > 1 ? 's are' : ' is') + ' wrong' : ''})</span>`);
          }
          if (st.done) chk.disabled = true;
        };
      }
      btns.forEach(b => b.onclick = () => {
        if (st.done) return; const k = +b.dataset.k;
        if (multi) { sel.has(k) ? sel.delete(k) : sel.add(k); st.sel = [...sel]; paintAll(); return; }
        if (ans.has(k)) correct();
        else { st.wrongs.push(k); paintAll(); wrong(q.oh && q.oh[k]); }
      });
      paintAll();
      if (st.done) { if (chk) chk.disabled = true; showWhy(st.right ? (q.whyLead || 'Why:') : 'Here’s how it works:'); }
      card._keys = n => { const b = btns[n]; if (b && !b.disabled) b.click(); };
    }

    /* ---------------- NUM / TEXT ---------------- */
    else if (q.type === 'num' || q.type === 'text') {
      const inp = h('input', { type: 'text', inputmode: q.type === 'num' ? 'decimal' : 'text', autocomplete: 'off', spellcheck: 'false', placeholder: q.ph || 'Your answer', 'aria-label': 'Your answer' });
      const chk = h('button.qb', { text: 'Check' });
      body.append(h('div.inrow', null, [inp, chk, q.unit ? h('span.tries', { html: fmt(q.unit) }) : null]));
      const accepts = [].concat(q.a);
      const isRight = v => {
        if (q.check) return q.check(v);
        if (q.type === 'num') { const x = parseNum(v); return accepts.some(a => Math.abs(x - a) <= (q.tol ?? 1e-9) || x === a); }
        const n = (q.norm || Q.norm)(v); return accepts.some(a => (q.norm || Q.norm)(a) === n);
      };
      paintAll = () => { if (st.done) { inp.disabled = true; chk.disabled = true; inp.classList.toggle('ok', st.right); if (st.revealed) inp.value = q.show || accepts[0]; } };
      const go = () => {
        if (st.done) return; const v = inp.value; if (!v.trim()) { inp.focus(); return; }
        st.val = v; const r = isRight(v);
        if (r === true) { inp.classList.remove('no'); correct(); }
        else { inp.classList.add('no'); wrong(typeof r === 'string' ? r : undefined); }
      };
      chk.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } };
      inp.oninput = () => inp.classList.remove('no');
      if (st.val) inp.value = st.val;
      paintAll(); if (st.done) showWhy(st.right ? (q.whyLead || 'Why:') : 'Here’s how it works:');
      else if (opts.focus) setTimeout(() => inp.focus({ preventScroll: true }), 80);
    }

    /* ---------------- ORDER (tap to build a sequence) ---------------- */
    else if (q.type === 'order') {
      st.seq = st.seq || [];
      const line = h('div.seqline', { 'data-ph': q.ph || 'Tap the items below in the right order…' });
      const pool = h('div.pool');
      const chk = h('button.qb', { text: 'Check' }), clr = h('button.qb.sec', { text: 'Clear' });
      body.append(line, pool, h('div.inrow', null, [chk, clr]));
      const items = q.items;
      const poolOrder = q._pord || (q._pord = q.keepOrder ? items.map((_, i) => i) : AD.shuffle(items.length, AD.seed(q.q + 'p')));
      paintAll = () => {
        line.innerHTML = ''; pool.innerHTML = '';
        st.seq.forEach((ix, n) => line.append(h('button.chipb', {
          html: fmt(items[ix]),
          onclick: () => {
            if (st.done) return;
            const removedIx = st.seq[n];
            st.seq.splice(n, 1); paintAll();
            const lBtns = line.querySelectorAll('.chipb');
            if (lBtns.length) lBtns[Math.min(n, lBtns.length - 1)].focus();
            else { const pIdx = poolOrder.indexOf(removedIx), pBtns = pool.querySelectorAll('.chipb'); if (pBtns[pIdx]) pBtns[pIdx].focus(); }
          },
        })));
        poolOrder.forEach(ix => pool.append(h('button.chipb' + (st.seq.includes(ix) ? '.used' : ''), {
          html: fmt(items[ix]),
          onclick: () => {
            if (st.done) return;
            st.seq.push(ix); line.classList.remove('no'); paintAll();
            const nx = pool.querySelector('.chipb:not(.used)');
            if (nx) nx.focus(); else chk.focus();
          },
        })));
        if (st.done) { line.classList.toggle('ok', st.right); chk.disabled = clr.disabled = true; }
      };
      clr.onclick = () => { if (!st.done) { st.seq = []; paintAll(); } };
      chk.onclick = () => {
        if (st.done) return;
        const need = q.len || items.length;
        if (st.seq.length < need) { fb.innerHTML = `<div class="hint">Place all ${need} items first.</div>`; return; }
        const seq = st.seq.map(i => items[i]);
        const r = q.valid ? q.valid(seq) : (Array.isArray(q.a[0]) ? q.a : [q.a]).some(a => a.every((x, i) => x === seq[i]));
        if (r === true) correct(); else { line.classList.add('no'); wrong(typeof r === 'string' ? r : undefined); }
      };
      const origReveal = () => { if (q.a) st.seq = (Array.isArray(q.a[0]) ? q.a[0] : q.a).map(x => items.indexOf(x)); };
      const ob = paintAll; paintAll = () => { if (st.revealed && q.a) origReveal(); ob(); };
      paintAll(); if (st.done) showWhy(st.right ? (q.whyLead || 'Why:') : 'Here’s how it works:');
    }

    /* ---------------- CELLS (fill an array / table) ---------------- */
    else if (q.type === 'cells') {
      const C = q.cells; st.cv = st.cv || {};
      const grid = h('div.cells'); body.append(grid);
      const inputs = [];
      const isWide = !!(C.wide || (C.heads && C.heads.some(x => String(x).replace(/<[^>]+>|\$/g, '').length > 7)));
      if (C.heads) grid.append(h('div.crow', null, [h('span.clab', { text: '' }), ...C.heads.map(x => h('span.chead' + (isWide ? '.wide' : ''), { html: fmt(x) }))]));
      C.rows.forEach((r, i) => {
        const row = h('div.crow', null, [h('span.clab', { html: fmt(r.l ?? '') })]);
        r.a.forEach((a, j) => {
          if (a == null) { row.append(h('span.chead' + (isWide ? '.wide' : ''))); return; }
          const fixed = String(a)[0] === '=';
          const inp = h('input.cellin' + (isWide ? '.wide' : '') + (fixed ? '.fixed' : ''), { type: 'text', autocomplete: 'off', 'aria-label': `row ${i + 1} cell ${j + 1}` });
          if (fixed) { inp.value = String(a).slice(1); inp.disabled = true; }
          else { inp._a = String(a).split('|'); inp._key = i + '_' + j; if (st.cv[inp._key] != null) inp.value = st.cv[inp._key]; inputs.push(inp); inp.oninput = () => { inp.classList.remove('no'); st.cv[inp._key] = inp.value; }; }
          row.append(inp);
        });
        grid.append(row);
      });
      const chk = h('button.qb', { text: 'Check' });
      body.append(h('div.inrow', null, [chk, h('span.tries', { text: q.note || 'Fill every empty cell' })]));
      const norm = q.norm || Q.norm;
      paintAll = () => {
        if (st.done) { chk.disabled = true; inputs.forEach(inp => { if (st.revealed) inp.value = inp._a[0]; inp.disabled = true; inp.classList.add('ok'); }); }
      };
      chk.onclick = () => {
        if (st.done) return;
        if (inputs.some(inp => !inp.value.trim())) { fb.innerHTML = `<div class="hint">Some cells are still empty.</div>`; return; }
        let bad = 0;
        inputs.forEach(inp => { const ok = inp._a.some(a => norm(a) === norm(inp.value)); inp.classList.toggle('ok', ok); inp.classList.toggle('no', !ok); if (!ok) bad++; });
        if (opts.pts && st.tries === 0 && bad) st.partialFirst = (inputs.length - bad) / inputs.length;
        if (!bad) correct(); else wrong(`${bad} cell${bad > 1 ? 's are' : ' is'} wrong (marked red). ${q.hint ? fmt(q.hint) : ''}`);
      };
      paintAll(); if (st.done) showWhy(st.right ? (q.whyLead || 'Why:') : 'Here’s how it works:');
    }

    /* ---------------- SELF (open answer, compare with model) ---------------- */
    else if (q.type === 'self') {
      const ta = h('textarea.text-answer', { placeholder: q.ph || 'Write your answer (keywords are fine)…' });
      if (st.val) ta.value = st.val;
      ta.oninput = () => { st.val = ta.value; };
      const show = h('button.qb', { text: 'Compare with model answer', style: { marginTop: '10px' } });
      body.append(ta, show);
      const reveal = () => {
        show.remove(); st.shown = true;
        const sol = h('div.why', { html: '<b>Model answer:</b> ' + fmt(q.sol || q.why || '') });
        const rub = h('div.selfcheck');
        (q.rubric || []).forEach((r, i) => {
          const cb = h('input', { type: 'checkbox' }); cb.checked = !!(st.ticks && st.ticks[i]);
          cb.onchange = () => { st.ticks = st.ticks || []; st.ticks[i] = cb.checked; };
          rub.append(h('label', null, [cb, h('span', { html: fmt(r) })]));
        });
        const done = h('button.qb.small', { text: st.done ? 'Saved ✓' : 'Done, score it' });
        done.onclick = () => {
          const n = (q.rubric || []).length, got = (st.ticks || []).filter(Boolean).length;
          st.partial = n ? got / n : 1; st.done = true; st.right = st.partial >= .99; st.firstTry = st.right;
          done.textContent = 'Saved ✓'; finish();
        };
        fb.innerHTML = ''; fb.append(sol);
        if (q.rubric) fb.append(h('div', { html: '<b>Tick what your answer covered:</b>' }), rub);
        fb.append(h('div.acts', null, [done]));
      };
      show.onclick = reveal;
      if (st.shown) reveal();
    }

    card._st = st;
    return card;
  };

  /* finalize partial score for master on first check */
  Q.finalScore = function (q, pts) {
    const st = q._st; if (!st || !st.done) return 0;
    if (q.type === 'self') return Math.round((st.partial || 0) * pts * 2) / 2;
    if (st.right && st.firstTry) return pts;
    if (st.right && st.tries <= 1) return Math.max(pts / 2, st.partialFirst != null ? Math.round(st.partialFirst * pts * 1.5) / 2 : 0);
    if (st.partialFirst != null) return Math.round(st.partialFirst * pts * .75 * 2) / 2;
    return 0;
  };
})(window.AD);
