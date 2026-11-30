/* Dev helper: open the app, then in the console run
     await import('./tools/sweep.js')   (or inject as <script>)
     await sweep('graph')
   It visits every step, plays every frame, clicks every control and opens
   every master exercise, collecting runtime errors. */
window.__errs = window.__errs || [];
if (!window.__sweepHooked) {
  window.__sweepHooked = true;
  addEventListener('error', e => window.__errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => window.__errs.push('rejection ' + (e.reason && e.reason.message)));
}
window.sweep = async function (sid) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const sub = AD.DATA.by[sid], log = [];
  for (const m of sub.mods) {
    for (let i = 0; i < m.steps.length; i++) {
      try {
        AD.go(`#/m/${sid}/${m.id}/${i}`); await sleep(450);
        const s = m.steps[i], nextF = () => document.querySelector('.ctl .seg button[title^="Next frame"]');
        if (s.sim) { const n = typeof s.sim.n === 'function' ? s.sim.n(s._st) : s.sim.n; for (let f = 0; f <= n; f++) { nextF().click(); await sleep(10); } }
        for (const b of [...document.querySelectorAll('.ctl .seg button[data-k], .ctl .act')]) { b.click(); await sleep(20); if (s.sim) for (let f = 0; f < 60; f++) nextF() && nextF().click(); }
        for (const r of document.querySelectorAll('.ctl input[type=range]')) for (let v = +r.min; v <= +r.max; v += +(r.step || 1)) { r.value = v; r.dispatchEvent(new Event('input')); await sleep(6); }
        for (const t of document.querySelectorAll('.t.tap')) { t.click(); await sleep(8); }
      } catch (e) { log.push(m.id + '#' + i + ': ' + e.message); }
    }
    AD.go(`#/m/${sid}/${m.id}/${m.steps.length}`); await sleep(50);
  }
  AD.go('#/x/' + sid); await sleep(150);
  for (let k = 0; k < sub.master.exercises.length; k++) { document.querySelectorAll('.mnav button')[k].click(); await sleep(50); }
  return { log, errs: window.__errs.slice() };
};
