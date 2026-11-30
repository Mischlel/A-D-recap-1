/* =========================================================
   Master quiz: exam-style exercises with parts, auto-correction,
   points (full on first try, half on second) and worked solutions.
   ========================================================= */
(function (AD) {
  'use strict';
  const { h, fmt, $ } = AD;
  const M = AD.Master = {};
  let root, sub, m, cur = 0, els = {};

  const partPts = p => p.pts || 1;
  const exTotal = ex => ex.parts.reduce((a, p) => a + partPts(p), 0);
  const exScore = ex => ex.parts.reduce((a, p) => a + AD.Q.finalScore(p, partPts(p)), 0);
  const exDone = ex => ex.parts.every(p => p._st && p._st.done);
  const total = () => m.exercises.reduce((a, e) => a + exTotal(e), 0);
  const score = () => m.exercises.reduce((a, e) => a + exScore(e), 0);
  const fmtP = x => (Math.round(x * 2) / 2).toString();

  M.open = function (sid, i) {
    sub = AD.DATA.by[sid]; m = sub && sub.master;
    root = $('#master'); root.innerHTML = '';
    root.className = 'view on h-' + (sub ? sub.hue : 'blue');
    if (!m) { root.append(h('div.wrap', null, [h('p', { text: 'No master quiz yet.' })])); return; }
    cur = AD.clamp(i || 0, 0, m.exercises.length);
    els.nav = h('nav.mnav'); els.main = h('div.ex');
    const best = (AD.Prog.get().master[sid] || {}).best;
    root.append(
      h('div.wrap', null, [
        h('div.shead', { style: { marginBottom: '18px' } }, [
          h('div', { html: AD.icon('burst', '★') }),
          h('div', null, [
            h('h1', { html: 'Master quiz · ' + fmt(sub.title) }),
            h('p', { html: fmt(m.intro || 'Exam-style exercises. Every part is corrected right here. Full points for a correct first answer, half points on the second try.') }),
            h('div.acts', null, [
              h('span.chip.hc', { text: `${total()} points total` }),
              best != null ? h('span.chip', { text: `Best so far: ${fmtP(best)} P` }) : null,
              h('button.pillbtn', { text: 'Start a fresh attempt', onclick: () => { m.exercises.forEach(e => e.parts.forEach(p => { delete p._st; })); M.open(sid, 0); } }),
            ]),
          ]),
        ]),
        h('div.mlayout', null, [els.nav, els.main]),
      ]),
      h('nav.pnav', null, [h('div.wrap', null, [
        h('span.keys', { html: 'Exercises are independent, do them in any order' }),
        els.prev = h('button.nb.sec', { text: 'Previous', onclick: () => show(cur - 1) }),
        els.next = h('button.nb.pri', { text: 'Next exercise', onclick: () => show(cur + 1) }),
      ])]),
    );
    show(cur, true);
  };

  function navPaint() {
    els.nav.innerHTML = '';
    m.exercises.forEach((ex, i) => {
      const done = exDone(ex), sc = exScore(ex), tt = exTotal(ex);
      const cls = (i === cur ? 'cur ' : '') + (done ? (sc >= tt ? 'full' : sc > 0 ? 'part' : 'zero') : '');
      els.nav.append(h('button', { class: cls, onclick: () => show(i) }, [h('span.n', { text: done ? (sc >= tt ? '✓' : String(i + 1)) : String(i + 1) }), h('span', { html: fmt(ex.title) }), h('span.pts', { text: done ? `${fmtP(sc)}/${tt}` : `${tt} P` })]));
    });
    const all = m.exercises.every(exDone);
    els.nav.append(h('button', { class: cur === m.exercises.length ? 'cur' : '', onclick: () => show(m.exercises.length) }, [h('span.n', { text: '★' }), h('span', { text: 'Results' }), h('span.pts', { text: all ? 'ready' : '' })]));
    els.nav.append(h('div.sum', null, [h('div', { html: `<b>${fmtP(score())}</b> <span class="c-mut">/ ${total()} P</span>` }), h('div.c-mut', { style: { fontSize: '13px' }, text: `${m.exercises.filter(exDone).length} of ${m.exercises.length} exercises finished` })]));
  }

  function show(i, first) {
    cur = AD.clamp(i, 0, m.exercises.length);
    try { history.replaceState(null, '', `#/x/${sub.id}/${cur}`); } catch (e) { }
    navPaint();
    els.main.innerHTML = '';
    els.prev.disabled = cur === 0;
    els.next.onclick = () => show(cur + 1);
    if (cur === m.exercises.length) return results();
    els.next.textContent = cur === m.exercises.length - 1 ? 'Results' : 'Next exercise';
    const ex = m.exercises[cur];
    els.main.append(h('div.exh.enter-up', null, [h('div.qk', { text: `Exercise ${cur + 1} · ${exTotal(ex)} points` }), h('h2', { html: fmt(ex.title) }), ex.intro ? h('p', { html: fmt(ex.intro) }) : null]));
    if (ex.fig) {
      const f = h('div.part', null, [h('div')]); els.main.append(f);
      const S = new AD.Stage(f.firstChild); f.firstChild.style.aspectRatio = ex.figAspect || '100 / 52'; f.firstChild.style.background = 'var(--bg)';
      requestAnimationFrame(() => S.render(ex.fig()));
    }
    ex.parts.forEach((p, j) => {
      const holder = h('div', { style: { animationDelay: (j * 80) + 'ms' } });
      els.main.append(holder);
      AD.Q.mount(holder, p, { flat: true, kicker: 'Part ' + String.fromCharCode(97 + j) + ')', pts: partPts(p), onDone: () => { navPaint(); maybeSol(); save(); } });
    });
    const solBox = h('div'); els.main.append(solBox);
    const solBtn = h('button.qb.sec', { text: exDone(ex) ? 'Show the full worked solution' : 'Stuck? Show the full worked solution', onclick: () => { solBox.innerHTML = ''; solBox.append(h('div.sol', null, [h('h4', { text: 'Worked solution' }), h('div', { html: fmt(ex.sol || 'See the explanations under each part.') })])); solBtn.remove(); } });
    els.main.append(solBtn);
    function maybeSol() { if (exDone(ex) && solBtn.isConnected) solBtn.textContent = 'Show the full worked solution'; }
    if (!first) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function save() { if (m.exercises.every(exDone)) AD.Prog.master(sub.id, score(), total()); }

  function results() {
    els.next.textContent = 'Back to ' + sub.title.replace(/&amp;/g, '&'); els.next.onclick = () => AD.go('#/s/' + sub.id);
    const sc = score(), tt = total(), done = m.exercises.filter(exDone).length;
    const pct = tt ? sc / tt : 0;
    const grade = Math.max(1, Math.min(6, Math.round((1 + 5 * pct) * 4) / 4));
    els.main.append(h('div.bigcard.enter-up', null, [
      h('div.qk', { text: 'Master quiz result' }),
      h('div.score', { html: `${fmtP(sc)}<small> / ${tt} P</small>` }),
      h('p', { html: `${done} of ${m.exercises.length} exercises finished. Rough Swiss-scale estimate: <b>${grade.toFixed(2)}</b>.` + (done < m.exercises.length ? ' Unfinished exercises count as 0 points.' : ''), style: { marginTop: '10px' } }),
      h('p', { html: pct >= .8 ? 'That is exam-ready territory. 🎉' : pct >= .55 ? 'Solid base. Revisit the modules behind the exercises where you lost points.' : 'Use the worked solutions, then replay the matching modules and try a fresh attempt.' }),
      h('div.acts', null, [h('button.qb', { text: 'Back to the subhub', onclick: () => AD.go('#/s/' + sub.id) }), h('button.qb.sec', { text: 'Review exercise 1', onclick: () => { els.next.onclick = () => show(cur + 1); show(0); } })]),
    ]));
    if (done === m.exercises.length) { AD.Prog.master(sub.id, sc, tt); if (pct >= .6) setTimeout(() => AD.confetti(200), 200); }
  }
})(window.AD);
