/* =========================================================
   Exam-style quiz runner, used by
   · the master quiz of every hub (#/x/<hub>)
   · the cross-topic final quiz versions (#/f/<version>)
   Exercises with parts, auto-correction, points (full on first
   try, half on second), worked solutions, optional timer and
   per-topic breakdown.
   ========================================================= */
(function (AD) {
  'use strict';
  const { h, fmt, $ } = AD;
  const M = AD.Master = {};
  let root, cfg, cur = 0, els = {}, timer = null;

  const partPts = p => p.pts || 1;
  const exTotal = ex => ex.parts.reduce((a, p) => a + partPts(p), 0);
  const exScore = ex => ex.parts.reduce((a, p) => a + AD.Q.finalScore(p, partPts(p)), 0);
  const exDone = ex => ex.parts.every(p => p._st && p._st.done);
  const total = () => cfg.exercises.reduce((a, e) => a + exTotal(e), 0);
  const score = () => cfg.exercises.reduce((a, e) => a + exScore(e), 0);
  const fmtP = x => (Math.round(x * 2) / 2).toString();
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const elapsed = () => Math.round(((cfg.state.stop || Date.now()) - cfg.state.t0) / 1000);

  /** master quiz of a hub */
  M.open = function (sid, i) {
    const sub = AD.DATA.by[sid], m = sub && sub.master;
    if (!m) { $('#master').innerHTML = '<div class="wrap"><p>No master quiz yet.</p></div>'; return; }
    M.run({
      key: sid, hue: sub.hue, glyph: '★', kind: 'Master quiz', title: 'Master quiz · ' + sub.title,
      intro: m.intro || 'Exam-style exercises. Every part is corrected right here. Full points for a correct first answer, half points on the second try.',
      exercises: m.exercises, hashBase: '#/x/' + sid, back: { label: 'Back to ' + sub.title.replace(/&amp;/g, '&'), hash: '#/s/' + sid }, state: m,
    }, i);
  };

  /** generic runner */
  M.run = function (c, i) {
    cfg = c; if (timer) clearInterval(timer); timer = null;
    root = $('#master'); root.innerHTML = '';
    root.className = 'view on h-' + (cfg.hue || 'blue');
    cur = AD.clamp(i || 0, 0, cfg.exercises.length);
    if (cfg.timer && !cfg.state.t0) cfg.state.t0 = Date.now();
    els.nav = h('nav.mnav'); els.main = h('div.ex');
    const best = (AD.Prog.get().master[cfg.key] || {}).best;
    root.append(
      h('div.wrap', null, [
        h('div.shead', { style: { marginBottom: '18px' } }, [
          h('div', { html: AD.icon(cfg.shape || 'burst', cfg.glyph || '★') }),
          h('div', null, [
            h('h1', { html: fmt(cfg.title) }),
            h('p', { html: fmt(cfg.intro) }),
            h('div.acts', null, [
              h('span.chip.hc', { text: `${total()} points total` }),
              cfg.timer ? h('span.chip', { text: `suggested time ${cfg.timer} min` }) : null,
              best != null ? h('span.chip', { text: `Best so far: ${fmtP(best)} P` }) : null,
              h('button.pillbtn', { text: 'Start a fresh attempt', onclick: () => { cfg.exercises.forEach(e => e.parts.forEach(p => { delete p._st; })); delete cfg.state.t0; delete cfg.state.stop; M.run(cfg, 0); } }),
              cfg.home ? h('button.pillbtn', { text: cfg.home.label, onclick: () => AD.go(cfg.home.hash) }) : null,
            ]),
          ]),
        ]),
        h('div.mlayout', null, [els.nav, els.main]),
      ]),
      h('nav.pnav', null, [h('div.wrap', null, [
        h('span.keys', { html: cfg.keysHint || 'Exercises are independent, do them in any order' }),
        els.prev = h('button.nb.sec', { text: 'Previous', onclick: () => show(cur - 1) }),
        els.next = h('button.nb.pri', { text: 'Next exercise', onclick: () => show(cur + 1) }),
      ])]),
    );
    if (cfg.timer) timer = setInterval(() => { const t = $('#mtime'); if (!t || !root.classList.contains('on')) { clearInterval(timer); timer = null; return; } t.textContent = mmss(elapsed()); t.classList.toggle('c-red', elapsed() > cfg.timer * 60); }, 1000);
    show(cur, true);
  };

  function navPaint() {
    els.nav.innerHTML = '';
    cfg.exercises.forEach((ex, i) => {
      const done = exDone(ex), sc = exScore(ex), tt = exTotal(ex);
      const cls = (i === cur ? 'cur ' : '') + (done ? (sc >= tt ? 'full' : sc > 0 ? 'part' : 'zero') : '');
      els.nav.append(h('button', { class: cls, onclick: () => show(i) }, [h('span.n', { text: done && sc >= tt ? '✓' : String(i + 1) }), h('span', { html: fmt(ex.title) }), h('span.pts', { text: done ? `${fmtP(sc)}/${tt}` : `${tt} P` })]));
    });
    const all = cfg.exercises.every(exDone);
    els.nav.append(h('button', { class: cur === cfg.exercises.length ? 'cur' : '', onclick: () => show(cfg.exercises.length) }, [h('span.n', { text: '★' }), h('span', { text: 'Results' }), h('span.pts', { text: all ? 'ready' : '' })]));
    els.nav.append(h('div.sum', null, [
      h('div', { html: `<b>${fmtP(score())}</b> <span class="c-mut">/ ${total()} P</span>` }),
      h('div.c-mut', { style: { fontSize: '13px' }, text: `${cfg.exercises.filter(exDone).length} of ${cfg.exercises.length} ${cfg.unit || 'exercises'} finished` }),
      cfg.timer ? h('div', { style: { fontSize: '13px', marginTop: '4px' }, html: `⏱ <span id="mtime" class="mono">${mmss(elapsed())}</span> <span class="c-mut">/ ${cfg.timer}:00</span>` }) : null,
    ]));
  }

  function show(i, first) {
    cur = AD.clamp(i, 0, cfg.exercises.length);
    try { history.replaceState(null, '', `${cfg.hashBase}/${cur}`); } catch (e) { }
    navPaint();
    els.main.innerHTML = '';
    els.prev.disabled = cur === 0;
    els.next.onclick = () => show(cur + 1);
    if (cur === cfg.exercises.length) return results();
    els.next.textContent = cur === cfg.exercises.length - 1 ? 'Results' : (cfg.nextLabel || 'Next exercise');
    const ex = cfg.exercises[cur];
    els.main.append(h('div.exh.enter-up', null, [h('div.qk', { text: `${cfg.unitCap || 'Exercise'} ${cur + 1} · ${exTotal(ex)} point${exTotal(ex) === 1 ? '' : 's'}` + (ex.topic ? ' · ' + ex.topic : '') }), h('h2', { html: fmt(ex.title) }), ex.intro ? h('p', { html: fmt(ex.intro) }) : null]));
    if (ex.fig) {
      const f = h('div.part', null, [h('div')]); els.main.append(f);
      const S = new AD.Stage(f.firstChild); f.firstChild.style.aspectRatio = ex.figAspect || '100 / 52'; f.firstChild.style.background = 'var(--bg)';
      requestAnimationFrame(() => S.render(ex.fig()));
    }
    const mcCount = ex.parts.filter(p => p.type === 'mc' || p.type === 'multi').length;
    const fine = matchMedia('(pointer: fine)').matches;
    ex.parts.forEach((p, j) => {
      const holder = h('div', { style: { animationDelay: (j * 80) + 'ms' } });
      els.main.append(holder);
      AD.Q.mount(holder, p, { flat: true, focus: j === 0 && fine, noKeys: mcCount > 1, kicker: ex.parts.length > 1 ? 'Part ' + String.fromCharCode(97 + j) + ')' : 'Your answer', pts: partPts(p), onDone: () => { navPaint(); maybeSol(); save(); } });
    });
    let solBtn = null;
    if (ex.sol) {
      const solBox = h('div'); els.main.append(solBox);
      solBtn = h('button.qb.sec', { text: exDone(ex) ? 'Show the full worked solution' : 'Stuck? Show the full worked solution', onclick: () => { solBox.innerHTML = ''; solBox.append(h('div.sol', null, [h('h4', { text: 'Worked solution' }), h('div', { html: fmt(ex.sol) })])); solBtn.remove(); } });
      els.main.append(solBtn);
    }
    if (ex.link) els.main.append(h('button.qb.sec', { html: 'Revise: ' + fmt(ex.link.label) + ' →', style: { marginLeft: '8px' }, onclick: () => AD.go(ex.link.hash) }));
    function maybeSol() { if (solBtn && exDone(ex) && solBtn.isConnected) solBtn.textContent = 'Show the full worked solution'; }
    if (!first) window.scrollTo({ top: 0, behavior: document.documentElement.classList.contains('calm') ? 'auto' : 'smooth' });
  }
  M.key = function (e) {
    if (!cfg || !root || !root.classList.contains('on')) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (/^[1-6]$/.test(e.key)) {
      const cards = AD.$$('.qcard', els.main).filter(c => c._keys);
      const hit = cards.length === 1 ? cards[0] : (e.target && e.target.closest && e.target.closest('.qcard'));
      if (hit && hit._keys) { e.preventDefault(); hit._keys(+e.key - 1); }
    }
  };
  function save() {
    if (!cfg.exercises.every(exDone)) return;
    if (cfg.timer && !cfg.state.stop) cfg.state.stop = Date.now();
    AD.Prog.master(cfg.key, score(), total());
  }

  function results() {
    els.next.textContent = cfg.back.label; els.next.onclick = () => AD.go(cfg.back.hash);
    const sc = score(), tt = total(), done = cfg.exercises.filter(exDone).length;
    const pct = tt ? sc / tt : 0;
    const grade = Math.max(1, Math.min(6, Math.round((1 + 5 * pct) * 4) / 4));
    const card = h('div.bigcard.enter-up', null, [
      h('div.qk', { text: cfg.kind + ' result' }),
      h('div.score', { html: `${fmtP(sc)}<small> / ${tt} P</small>` }),
      h('p', { html: `${done} of ${cfg.exercises.length} ${cfg.unit || 'exercises'} finished${cfg.timer ? ' in ' + mmss(elapsed()) : ''}. Rough Swiss-scale estimate: <b>${grade.toFixed(2)}</b>.` + (done < cfg.exercises.length ? ' Unfinished ones count as 0 points.' : ''), style: { marginTop: '10px' } }),
      h('p', { html: pct >= .8 ? 'That is exam-ready territory. 🎉' : pct >= .55 ? 'Solid base. Revisit the modules behind the questions where you lost points.' : 'Use the explanations, replay the matching modules, then try another version.' }),
    ]);
    // per-topic breakdown (final quiz)
    if (cfg.topics) {
      const rows = h('div.topicbars');
      cfg.topics.forEach(t => {
        const exs = cfg.exercises.filter(e => e.hub === t.id); if (!exs.length) return;
        const s = exs.reduce((a, e) => a + exScore(e), 0), T = exs.reduce((a, e) => a + exTotal(e), 0), f = T ? s / T : 0;
        const weak = exs.filter(e => exScore(e) < exTotal(e) && e.link);
        rows.append(h('div.tb.h-' + t.hue, null, [
          h('span.tl', { html: fmt(t.title) }),
          h('span.bar', null, [h('i', { style: { width: (f * 100) + '%' } })]),
          h('span.tv', { text: `${fmtP(s)}/${T}` }),
          weak.length ? h('div.tw', null, weak.map(e => h('button.chipb', { html: fmt(e.link.label), onclick: () => AD.go(e.link.hash) }))) : null,
        ]));
      });
      card.append(h('h3', { text: 'By topic', style: { margin: '18px 0 8px', fontSize: '18px' } }), rows);
    }
    card.append(h('div.acts', { style: { marginTop: '16px' } }, [h('button.qb', { text: cfg.back.label, onclick: () => AD.go(cfg.back.hash) }), h('button.qb.sec', { text: 'Review from the start', onclick: () => { els.next.onclick = () => show(cur + 1); show(0); } })]));
    els.main.append(card);
    if (done === cfg.exercises.length) { save(); if (pct >= .6) setTimeout(() => AD.confetti(200), 200); }
  }
})(window.AD);
