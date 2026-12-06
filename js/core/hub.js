/* =========================================================
   Hub: routing, home, subhub pages, formula sheet, settings.
   Routes: #/  ·  #/s/<sub>  ·  #/m/<sub>/<module>/<step>  ·  #/x/<sub>/<ex>
   ========================================================= */
(function (AD) {
  'use strict';
  const { h, fmt, $, $$ } = AD;
  const VIEWS = ['home', 'subhub', 'player', 'master'];
  let current = null;

  /* ---------- settings ---------- */
  const root = document.documentElement;
  function applySettings() {
    const th = AD.store.get('theme', 'auto');
    if (th === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', th);
    const savedM = AD.store.get('motion', null);
    root.classList.toggle('calm', savedM ? savedM === 'calm' : matchMedia('(prefers-reduced-motion: reduce)').matches);
    const tb = $('#themeBtn'); if (tb) { tb.innerHTML = th === 'dark' ? AD.ICONS.moon : th === 'light' ? AD.ICONS.sun : AD.ICONS.auto; tb.title = 'Theme: ' + th; }
    const pb = $('#prepBtn'); if (pb) {
      const on = AD.prep();
      pb.setAttribute('aria-checked', String(on));
      pb.title = on ? 'Prep mode on: recap questions must be answered before you continue. Click to make them optional.' : 'Prep mode off: recap quizzes are optional and can be skipped. Click to require them again.';
    }
    $$('.prep-state').forEach(x => { x.textContent = AD.prep() ? 'on' : 'off'; });
    const mb = $('#motionBtn'); if (mb) { const calm = root.classList.contains('calm'); mb.innerHTML = calm ? AD.ICONS.still : AD.ICONS.wave; mb.title = calm ? 'Animations: reduced' : 'Animations: full'; }
  }

  let modalLastFocus = null;
  function syncOverlayState() {
    const open = drawerOn() || $('#modal').classList.contains('on');
    root.classList.toggle('ov-open', open);
    const hdr = $('header.topbar'), mn = $('main');
    if (hdr) hdr.inert = open;
    if (mn) mn.inert = open;
  }
  function closeModal(restore = true) {
    const m = $('#modal');
    if (!m.classList.contains('on')) return;
    m.className = 'modal'; m.innerHTML = ''; m._esc = null;
    syncOverlayState();
    if (restore && modalLastFocus && modalLastFocus.focus) modalLastFocus.focus({ preventScroll: true });
    modalLastFocus = null;
  }

  /* ---------- routing ---------- */
  function parse(hash) {
    const p = (hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 's' && AD.DATA.by[p[1]]) return { v: 'subhub', sid: p[1] };
    if (p[0] === 'm' && AD.DATA.by[p[1]]) return { v: 'player', sid: p[1], mid: p[2], i: p[3] != null ? +p[3] : null };
    if (p[0] === 'x' && AD.DATA.by[p[1]]) return { v: 'master', sid: p[1], i: p[2] != null ? +p[2] : 0 };
    if (p[0] === 'f') return { v: 'final', vid: p[1] || null, i: p[2] != null ? +p[2] : 0 };
    return { v: 'home' };
  }
  function show(r) {
    closeDrawer(false); closeModal(false);
    if (current === 'player' && r.v !== 'player') AD.Player.close();
    VIEWS.forEach(v => $('#' + v).classList.toggle('on', v === (r.v === 'final' ? 'master' : r.v)));
    current = r.v;
    crumbs(r);
    document.body.className = r.sid ? 'h-' + AD.DATA.by[r.sid].hue : '';
    if (r.v === 'home') renderHome();
    else if (r.v === 'subhub') renderSub(r.sid);
    else if (r.v === 'player') {
      const sub = AD.DATA.by[r.sid]; const mod = sub.mods.find(m => m.id === r.mid) || sub.mods[0];
      let i = r.i; if (i == null) { const pr = AD.Prog.mod(r.sid, mod.id); i = pr && !pr.done ? (pr.cur ?? 0) : 0; }
      AD.Player.open(r.sid, mod.id, i);
    } else if (r.v === 'master') AD.Master.open(r.sid, r.i);
    else if (r.v === 'final') renderFinal(r);
    window.scrollTo(0, 0);
    document.title = r.v === 'home' ? 'A&D Recap Hub' : r.v === 'final' ? 'Final quiz · A&D Recap Hub' : (AD.DATA.by[r.sid].title.replace(/&amp;/g, '&') + ' · A&D Recap Hub');
  }
  AD.go = function (hash, opts = {}) {
    const r = parse(hash);
    if (location.hash !== hash) history.pushState(null, '', hash);
    AD.transition(() => show(r), opts);
  };
  window.addEventListener('popstate', () => AD.transition(() => show(parse(location.hash))));

  function crumbs(r) {
    const c = $('#crumbs'); c.innerHTML = '';
    if (r.v === 'home') return;
    if (r.v === 'final') { c.append(h('span.sep', { text: '/' }), h('button', { text: 'Final quiz', onclick: () => AD.go('#/f') })); if (r.vid) c.append(h('span.sep.hide-sm', { text: '/' }), h('span.hide-sm', { text: 'Version ' + r.vid.toUpperCase() })); return; }
    const sub = AD.DATA.by[r.sid];
    c.append(h('span.sep', { text: '/' }), h('button', { html: fmt(sub.title), onclick: () => AD.go('#/s/' + sub.id) }));
    if (r.v === 'player') { const mod = sub.mods.find(m => m.id === r.mid); if (mod) c.append(h('span.sep.hide-sm', { text: '/' }), h('span.hide-sm', { html: fmt(mod.title) })); }
    if (r.v === 'master') c.append(h('span.sep.hide-sm', { text: '/' }), h('span.hide-sm', { text: 'Master quiz' }));
  }

  /* ---------- home ---------- */
  function ring(frac, label) {
    const R = 22, C = 2 * Math.PI * R;
    const el = h('div.ring', { html: `<svg viewBox="0 0 54 54"><circle class="bgc" cx="27" cy="27" r="${R}"/><circle class="fgc" cx="27" cy="27" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><b>${label}</b>` });
    requestAnimationFrame(() => requestAnimationFrame(() => { el.querySelector('.fgc').style.strokeDashoffset = C * (1 - frac); }));
    return el;
  }
  function renderHome() {
    const el = $('#home'); el.innerHTML = '';
    const P = AD.Prog.get();
    const tot = AD.DATA.subs.reduce((a, s) => a + s.mods.length, 0);
    const done = AD.DATA.subs.reduce((a, s) => a + s.mods.filter(m => (AD.Prog.mod(s.id, m.id) || {}).done).length, 0);
    const floaters = h('div.floaters');
    [['cookie', '--blue', '6%', '8%', 140], ['clover', '--red', '72%', '4%', 120], ['flower', '--green', '86%', '58%', 160], ['gem', '--yel', '48%', '70%', 90], ['burst', '--pur', '24%', '62%', 110]].forEach(([sh, c, x, y, s], i) => {
      floaters.append(h('div', { html: `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="left:${x};top:${y};--c:var(${c});animation-delay:${-i * 3}s;animation-duration:${12 + i * 2}s"><path d="${AD.SHAPES[sh]}"/></svg>` }).firstChild);
    });
    const last = P.last && AD.DATA.by[P.last.sid] && AD.DATA.by[P.last.sid].mods.find(m => m.id === P.last.mid);
    el.append(h('div.wrap', null, [
      h('header.hero', null, [
        floaters,
        h('div.kick', null, [h('b', { text: 'Algorithmen & Datenstrukturen' }), h('span', { text: 'HS 26 · mock exam prep' })]),
        h('h1', { html: 'Get <span class="grad">exam-ready</span>, one morph at a time.' }),
        h('p', { text: `Five hubs, ${tot} bite-sized modules. Every idea is a short animated sequence you click through, with optional quick checks on the way, a recap quiz at the end of each module and an exam-style master quiz per hub.` }),
        h('div.cta', null, [
          last ? h('button.pillbtn.pri', { html: 'Continue: ' + fmt(last.title) + ' →', onclick: e => AD.go(`#/m/${P.last.sid}/${last.id}`, { reveal: true, x: e.clientX, y: e.clientY }) })
            : h('button.pillbtn.pri', { text: 'Start with the first hub →', onclick: () => AD.go('#/s/' + AD.DATA.subs[0].id) }),
          h('span.chip', { text: `${done} / ${tot} modules done`, style: { background: 'var(--soft)', alignSelf: 'center' } }),
        ]),
      ]),
      (() => {
        const g = h('div.hubgrid');
        AD.DATA.subs.forEach((s, i) => {
          const f = AD.Prog.subFrac(s.id), ms = (P.master[s.id] || {});
          const card = h('button.hubcard.h-' + s.hue, { style: { '--i': i }, onclick: e => AD.go('#/s/' + s.id) }, [
            h('div.top', null, [h('div', { html: AD.icon(s.shape, s.glyph, `style="view-transition-name:hub-${s.id}"`) }).firstChild, ring(f, Math.round(f * 100) + '%')]),
            h('div', null, [h('h2', { html: fmt(s.title) }), h('p', { html: fmt(s.blurb) })]),
            h('div.meta', null, [h('span.chip', { text: s.mods.length + ' modules' }), h('span.chip', { text: (s.master ? s.master.exercises.length : 0) + ' master exercises' }), ms.best != null ? h('span.chip.hc', { text: `★ ${ms.best}/${ms.total}` }) : null]),
            h('div', { html: `<svg class="blob" viewBox="0 0 100 100"><path d="${AD.SHAPES[s.shape]}"/></svg>` }).firstChild,
          ]);
          g.append(card);
        });
        return g;
      })(),
      finalCard(),
      h('div.howto', null, [
        h('div', null, [h('span.n', { text: '01' }), h('b', { text: 'Click through the morphs' }), h('span', { html: 'One stage per module stays on screen; every step reshapes it. Use <kbd>←</kbd> <kbd>→</kbd> or the pills, <kbd>Space</kbd> plays a ▶ animation.' })]),
        h('div', null, [h('span.n', { text: '02' }), h('b', { html: 'Press <kbd>Esc</kbd> for the menu' }), h('span', { text: 'Every hub folds open to its modules and steps, opened at where you are right now. Esc again closes it.' })]),
        h('div', null, [h('span.n', { text: '03' }), h('b', { html: 'Press <kbd>F</kbd> to search' }), h('span', { text: 'Look up any keyword, algorithm or theorem (“heap”, “Dijkstra”, “master theorem”); Enter opens the first hit.' })]),
        h('div', null, [h('span.n', { text: '04' }), h('b', { html: 'Prep mode · <span class="prep-state">' + (AD.prep() ? 'on' : 'off') + '</span>' }), h('span', { text: 'The switch in the top bar decides whether the recap quiz at the end of each module must be answered before you can move on (on) or can be skipped with Next / → (off).' })]),
        h('div', null, [h('span.n', { text: '05' }), h('b', { text: 'Checks, recaps and master quizzes' }), h('span', { text: 'Wrong answers give hints first; the solution only unlocks after two tries. Each hub ends with an exam-style master quiz.' })]),
        h('div', null, [h('span.n', { text: '06' }), h('b', { text: 'Formula sheets' }), h('span', { text: 'Every hub has a one-page cheat sheet. Open it from the hub page.' })]),
      ]),
    ]));
  }

  /* ---------- subhub ---------- */
  function renderSub(sid) {
    const s = AD.DATA.by[sid], el = $('#subhub'); el.innerHTML = ''; el.className = 'view on h-' + s.hue;
    const P = AD.Prog.get();
    const firstOpen = s.mods.find(m => !(AD.Prog.mod(sid, m.id) || {}).done) || s.mods[0];
    const doneN = s.mods.filter(m => (AD.Prog.mod(sid, m.id) || {}).done).length;
    const ms = P.master[sid] || {};
    const path = h('div.path'); const fill = h('div.fill'); path.append(fill);
    s.mods.forEach((m, i) => {
      const pr = AD.Prog.mod(sid, m.id), f = AD.Prog.frac(sid, m.id);
      const st = pr && pr.done ? `<span>${pr.rt ? `Recap ${pr.rs}/${pr.rt} ✓` : 'Done ✓'}</span>` : pr ? `<span>Step ${Math.min((pr.cur ?? pr.i) + 1, pr.n)} of ${pr.n}</span>` : `<span>${m.steps.length} steps · ${(m.recap || []).length} quiz</span>`;
      path.append(h('button.mcard' + (pr && pr.done ? '.done' : pr ? '.started' : ''), { style: { '--i': i }, onclick: e => AD.go(`#/m/${sid}/${m.id}`, { reveal: true, x: e.clientX, y: e.clientY }) }, [
        h('span.num', { text: pr && pr.done ? '✓' : String(i + 1) }),
        h('div', null, [h('b', { html: fmt(m.title) }), h('small', { html: fmt(m.sub) }), m.tags ? h('div.tags', null, m.tags.map(t => h('span.tag' + (/new|bonus/i.test(t) ? '.new' : ''), { text: t }))) : null]),
        h('div.st', { html: st + `<div class="mbar"><i style="width:${f * 100}%"></i></div>` }),
      ]));
    });
    if (s.master) path.append(h('button.mcard.master', { style: { '--i': s.mods.length }, onclick: e => AD.go('#/x/' + sid, { reveal: true, x: e.clientX, y: e.clientY }) }, [
      h('span.num', { html: AD.ICONS.trophy }), h('div', null, [h('b', { text: 'Master quiz' }), h('small', { html: `${s.master.exercises.length} exam-style exercises, corrected in the app` })]),
      h('div.st', { html: ms.best != null ? `<span>Best ${ms.best}/${ms.total} P</span>` : '<span>not attempted</span>' }),
    ]));
    el.append(h('div.wrap', null, [
      h('div.shead', null, [
        h('div', { html: AD.icon(s.shape, s.glyph, `style="view-transition-name:hub-${s.id}"`) }).firstChild,
        h('div', null, [
          h('h1', { html: fmt(s.title) }), h('p', { html: fmt(s.long || s.blurb) }),
          h('div.acts', null, [
            h('button.pillbtn.pri', { html: (doneN ? 'Continue' : 'Start') + ': ' + fmt(firstOpen.title) + ' →', onclick: e => AD.go(`#/m/${sid}/${firstOpen.id}`, { reveal: true, x: e.clientX, y: e.clientY }) }),
            s.cheats ? h('button.pillbtn', { html: AD.ICONS.book.replace('<svg', '<svg width="18" height="18"') + ' Formula sheet', onclick: () => sheet(s) }) : null,
            h('span.stat', { text: `${doneN}/${s.mods.length} modules done` }),
          ]),
        ]),
      ]),
      path,
    ]));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const cards = $$('.mcard', path); if (!cards.length) return;
      let lastDone = -1; cards.forEach((c, i) => { if (c.classList.contains('done')) lastDone = i; });
      const target = cards[Math.min(lastDone + 1, cards.length - 1)];
      fill.style.height = lastDone < 0 ? '0px' : Math.max(0, target.offsetTop + 24 - 30) + 'px';
    }));
  }

  /* ---------- formula sheet modal ---------- */
  function sheet(s) {
    modalLastFocus = $('#drawer').contains(document.activeElement) ? lastFocus : document.activeElement;
    const m = $('#modal'); m.className = 'modal on h-' + s.hue; m.innerHTML = '';
    const closeBtn = h('button.iconbtn.x', { html: AD.ICONS.x, title: 'Close', 'aria-label': 'Close', onclick: () => closeModal() });
    const sh = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modalTitle' }, [
      h('div.shtop', null, [h('div', { html: AD.icon(s.shape, s.glyph, 'style="width:42px;height:42px"') }).firstChild, h('h2#modalTitle', { html: 'Formula sheet · ' + fmt(s.title) }), closeBtn]),
      ...s.cheats.map((c, i) => {
        const bodyHtml = fmt(c.b).replace(/<table\b[\s\S]*?<\/table>/g, tbl => `<div class="ftbl-wrap">${tbl}</div>`);
        return h('div.fcard', { style: { animationDelay: (i * 50) + 'ms' } }, [h('h3', { html: fmt(c.t) }), h('div', { html: bodyHtml })]);
      }),
    ]);
    m.append(h('div.scrim', { onclick: () => closeModal() }), sh);
    m._esc = e => { if (e.key === 'Escape') { e.preventDefault(); closeModal(); } };
    syncOverlayState();
    requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
  }

  /* ---------- final quiz (cross-topic exam simulation) ---------- */
  const TOPICS = () => AD.DATA.subs.map(s => ({ id: s.id, title: s.title, hue: s.hue }));
  function finalCard() {
    if (!AD.DATA.finals.length) return null;
    const P = AD.Prog.get().master, tried = AD.DATA.finals.filter(v => P['final:' + v.id]).length;
    return h('button.finalcard', { onclick: e => AD.go('#/f', { reveal: true, x: e.clientX, y: e.clientY }) }, [
      h('div', { html: AD.icon('burst', 'FINAL') }).firstChild,
      h('div', null, [h('h2', { text: 'Final quiz · the last stop before the mock exam' }), h('p', { text: `${AD.DATA.finals.length} versions × ${AD.DATA.finals[0].questions.length} questions mixing all five hubs, timed like an exam, with a per-topic breakdown.` + (tried ? ` You have done ${tried} of them.` : '') })]),
      h('span.go2', { text: 'Start →' }),
    ]);
  }
  function finalCfg(v) {
    const ex = v._ex || (v._ex = v.questions.map((q, k) => {
      const sub = AD.DATA.by[q.hub], mod = sub && sub.mods.find(m => m.id === q.mod);
      return { title: q.name, topic: sub ? sub.title.replace(/&amp;/g, '&') : '', hub: q.hub, parts: [q], link: mod ? { label: mod.title, hash: `#/m/${q.hub}/${mod.id}` } : null };
    }));
    return {
      key: 'final:' + v.id, hue: 'blue', shape: 'burst', glyph: v.id.toUpperCase(), kind: 'Final quiz', title: `Final quiz · Version ${v.id.toUpperCase()}`,
      intro: v.blurb + ' One attempt per question counts like in the exam: full points first try, half on the second. The timer is a guideline, it never stops you.',
      exercises: ex, hashBase: '#/f/' + v.id, back: { label: 'All versions', hash: '#/f' }, home: { label: 'All versions', hash: '#/f' },
      state: v, timer: v.minutes || 40, topics: TOPICS(), unit: 'questions', unitCap: 'Question', nextLabel: 'Next question', keysHint: 'Answer in any order · results show your weak topics',
    };
  }
  function renderFinal(r) {
    const v = r.vid && AD.DATA.finals.find(x => x.id === r.vid);
    if (v) { AD.Master.run(finalCfg(v), r.i); return; }
    const el = $('#master'); el.innerHTML = ''; el.className = 'view on h-blue';
    const P = AD.Prog.get().master;
    el.append(h('div.wrap', null, [
      h('div.shead', { style: { marginBottom: '22px' } }, [
        h('div', { html: AD.icon('burst', 'FINAL') }).firstChild,
        h('div', null, [
          h('h1', { text: 'Final quiz' }),
          h('p', { html: `The supermaster: every version has ${AD.DATA.finals[0].questions.length} exam-style questions, three from each hub (asymptotics &amp; sorting, invariants &amp; induction, data structures, DP, graphs). Do one version under exam conditions: no notes, ~40 minutes, then read the per-topic breakdown and revise the modules it points to. Use the other versions for a second round.` }),
        ]),
      ]),
      h('div.vgrid', null, AD.DATA.finals.map((x, i) => {
        const pr = P['final:' + x.id];
        return h('button.vcard', { style: { '--i': i }, onclick: e => AD.go('#/f/' + x.id, { reveal: true, x: e.clientX, y: e.clientY }) }, [
          h('div.vl', { text: x.id.toUpperCase() }), h('h3', { text: 'Version ' + x.id.toUpperCase() }), h('p', { text: x.blurb }),
          h('div.dots', null, TOPICS().map(t => h('i.h-' + t.hue, { title: t.title.replace(/&amp;/g, '&') }))),
          h('p', { html: pr ? `<b>Best: ${pr.best}/${pr.total} P</b>` : `${x.questions.reduce((a, q) => a + (q.pts || 1), 0)} points · ~${x.minutes || 40} min` }),
        ]);
      })),
    ]));
  }

  /* ---------- navigation drawer (burger menu, toggled with Esc) ---------- */
  const NAV_KEY = 'navOpen';
  const openSet = new Set(AD.store.get(NAV_KEY, []));
  let lastFocus = null;
  const drawerOn = () => $('#drawer').classList.contains('on');
  function group(key, cls, lineKids, bodyKids, i) {
    const g = h('div.nv-grp' + (cls ? '.' + cls : '') + (openSet.has(key) ? '.open' : ''), { style: i != null ? { '--i': i } : null });
    const tog = h('button.nv-tog', { html: AD.ICONS.chev, 'aria-label': 'Expand', 'aria-expanded': String(openSet.has(key)) });
    tog.onclick = e => {
      e.stopPropagation();
      const on = g.classList.toggle('open'); tog.setAttribute('aria-expanded', String(on));
      on ? openSet.add(key) : openSet.delete(key); AD.store.set(NAV_KEY, [...openSet]);
    };
    g.append(h('div.nv-line', null, [...lineKids, tog]), h('div.nv-body', null, [h('div', null, bodyKids)]));
    return g;
  }
  function navTo(hash, e) { closeDrawer(false); AD.go(hash, { reveal: true, x: e && e.clientX, y: e && e.clientY }); }
  function buildDrawer() {
    const r = parse(location.hash);
    const curStep = r.v === 'player' ? (r.i ?? 0) : null;
    // the current hub and module are always unfolded
    if (r.sid) openSet.add('h:' + r.sid);
    if (r.v === 'player' && r.mid) openSet.add('m:' + r.sid + '/' + r.mid);
    const body = h('div.dbody');
    body.append(h('button.nv-row' + (r.v === 'home' ? '.cur' : ''), { onclick: e => navTo('#/', e) }, [h('span', { html: AD.ICONS.home.replace('<svg', '<svg width="20" height="20"') }), h('span.tx', { text: 'Home' })]));
    AD.DATA.subs.forEach((s, si) => {
      const pct = Math.round(AD.Prog.subFrac(s.id) * 100);
      const hubRow = h('button.nv-row' + (r.v === 'subhub' && r.sid === s.id ? '.cur' : ''), { onclick: e => navTo('#/s/' + s.id, e) }, [
        h('div', { html: AD.icon(s.shape, s.glyph) }).firstChild, h('span.tx', { html: fmt(s.title) }), h('span.meta', { text: pct + '%' }),
      ]);
      const mods = s.mods.map((m, mi) => {
        const pr = AD.Prog.mod(s.id, m.id) || null, isCurMod = r.v === 'player' && r.sid === s.id && r.mid === m.id;
        const modRow = h('button.nv-row' + (isCurMod ? '.cur' : ''), { onclick: e => navTo(`#/m/${s.id}/${m.id}`, e) }, [
          h('span.num', { text: pr && pr.done ? '✓' : String(mi + 1) }), h('span.tx', { html: fmt(m.title) }),
        ]);
        const seen = pr ? pr.i : -1;
        const steps = m.steps.map((st, k) => h('button.nv-row' + (isCurMod && curStep === k ? '.cur' : '') + (k <= seen ? '.seen' : ''), { onclick: e => navTo(`#/m/${s.id}/${m.id}/${k}`, e) }, [
          h('span.dot'), h('span.tx', { html: st.q ? 'Quick check' : fmt(st.mile || st.t) }),
        ]));
        steps.push(h('button.nv-row' + (isCurMod && curStep === m.steps.length ? '.cur' : '') + (pr && pr.done ? '.seen' : ''), { onclick: e => navTo(`#/m/${s.id}/${m.id}/${m.steps.length}`, e) }, [h('span.dot'), h('span.tx', { text: 'Recap quiz' + (pr && pr.rt ? ` · ${pr.rs}/${pr.rt}` : '') })]));
        return group('m:' + s.id + '/' + m.id, 'nv-mod' + (pr && pr.done ? '.done' : ''), [modRow], [h('div.nv-steps', null, steps)]);
      });
      const extra = h('div.nv-extra', null, [
        s.master ? h('button.nv-row' + (r.v === 'master' && r.sid === s.id ? '.cur' : ''), { onclick: e => navTo('#/x/' + s.id, e) }, [h('span', { html: '★' }), h('span.tx', { text: 'Master quiz' })]) : null,
        s.cheats ? h('button.nv-row', { onclick: () => { closeDrawer(false); sheet(s); } }, [h('span', { html: '∑' }), h('span.tx', { text: 'Formula sheet' })]) : null,
      ]);
      body.append(group('h:' + s.id, 'nv-hub.h-' + s.hue, [hubRow], [h('div.nv-mods', null, [...mods, extra])], si));
    });
    if (AD.DATA.finals.length) {
      const vs = AD.DATA.finals.map(v => { const pr = AD.Prog.get().master['final:' + v.id]; return h('button.nv-row' + (r.v === 'final' && r.vid === v.id ? '.cur' : ''), { onclick: e => navTo('#/f/' + v.id, e) }, [h('span.dot'), h('span.tx', { text: 'Version ' + v.id.toUpperCase() }), h('span.meta', { text: pr ? `${pr.best}/${pr.total}` : '' })]); });
      const fin = h('button.nv-row' + (r.v === 'final' && !r.vid ? '.cur' : ''), { onclick: e => navTo('#/f', e) }, [h('div', { html: AD.icon('burst', 'FIN') }).firstChild, h('span.tx', { text: 'Final quiz' }), h('span.meta', { text: AD.DATA.finals.length + ' versions' })]);
      if (r.v === 'final') openSet.add('final');
      body.append(group('final', 'nv-hub.h-blue', [fin], [h('div.nv-mods', null, [h('div.nv-steps', null, vs)])], AD.DATA.subs.length));
    }
    AD.store.set(NAV_KEY, [...openSet]);
    return body;
  }
  /* ---------- drawer search (press F) ---------- */
  const SYN = { mst: 'minimum spanning tree kruskal prim', lcs: 'longest common subsequence', lis: 'longest increasing subsequence', mcm: 'matrix chain multiplication', bfs: 'breadth first search', dfs: 'depth first search', dp: 'dynamic programming', bst: 'binary search tree', topo: 'topological sort', 'big o': 'o notation landau asymptotic', master: 'master theorem recurrence', pq: 'priority queue heap' };
  let _idx = null;
  const plain = x => String(x || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').replace(/[$\\{}_^]/g, '').replace(/\s+/g, ' ').trim();
  const ladText = l => Array.isArray(l) ? l.join(' ') : (l && typeof l === 'object' ? (l.t || l.l || l.s || '') : String(l || ''));
  function searchIndex() {
    if (_idx) return _idx;
    _idx = [];
    AD.DATA.subs.forEach(s => s.mods.forEach((m, mi) => {
      const steps = m.steps.map((st, k) => {
        const title = plain(st.q ? 'Quick check' : (st.t || ''));
        const mile = plain(st.mile || '');
        const t = mile && !title.toLowerCase().startsWith(mile.toLowerCase()) ? (title ? `${mile} · ${title}` : mile) : (title || mile);
        let L = ''; try { const o = typeof st.lad === 'function' ? st.lad({ f: 0 }, {}) : st.lad; if (o) L = (o.title || '') + ' ' + (o.lines || []).map(ladText).join(' '); } catch (e) { }
        const body = plain((st.b || '') + ' ' + L);
        return { k, t, tl: (mile + ' ' + title).toLowerCase(), body, bl: body.toLowerCase() };
      });
      const head = plain(m.title), meta = plain((m.sub || '') + ' ' + (m.tags || []).join(' ') + ' ' + s.title);
      const hay = (head + ' ' + meta).toLowerCase();
      const syn = Object.keys(SYN).filter(k => hay.includes(k) || SYN[k].split(' ').every(w => hay.includes(w))).map(k => k + ' ' + SYN[k]).join(' ');
      _idx.push({ s, m, mi, head, hl: head.toLowerCase(), ml: (meta + ' ' + syn).toLowerCase(), steps });
    }));
    return _idx;
  }
  function searchRun(q) {
    const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    const out = [];
    searchIndex().forEach(e => {
      let score = 0, ok = true; const hit = [];
      for (const t of toks) {
        const tit = e.hl.includes(t), meta = e.ml.includes(t);
        const sh = e.steps.filter(x => x.tl.includes(t) || x.bl.includes(t));
        if (!tit && !meta && !sh.length) { ok = false; break; }
        const wb = new RegExp('(?:^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        score += (tit ? (wb.test(e.hl) ? 18 : 12) : 0) + (meta ? (wb.test(e.ml) ? 8 : 5) : 0);
        sh.forEach(x => { score += x.tl.includes(t) ? (wb.test(x.tl) ? 7 : 4) : (wb.test(x.bl) ? 3 : 1); if (!hit.includes(x)) hit.push(x); });
      }
      if (!ok) return;
      const cnt = x => toks.filter(t => x.tl.includes(t) || x.bl.includes(t)).length;
      const inTitle = x => toks.some(t => x.tl.includes(t)) ? 1 : 0;
      hit.sort((a, b) => cnt(b) - cnt(a) || inTitle(b) - inTitle(a) || a.k - b.k);
      out.push({ e, score, hit: hit.slice(0, 4), more: Math.max(0, hit.length - 4), toks });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 25);
  }
  const esc = x => x.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const mark = (txt, toks) => {
    let o = esc(txt);
    toks.forEach(t => { const re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)', 'gi'); o = o.replace(re, '<mark>$1</mark>'); });
    return o;
  };
  function snippet(x, toks) {
    let at = -1;
    for (const t of toks) { at = x.bl.indexOf(t); if (at >= 0) break; }
    if (at < 0) return '';
    const a = Math.max(0, at - 36), b = Math.min(x.body.length, at + 70);
    return (a > 0 ? '…' : '') + x.body.slice(a, b) + (b < x.body.length ? '…' : '');
  }
  function searchPane(q) {
    const res = searchRun(q), box = h('div.dbody.dres');
    if (!res.length) { box.append(h('p.nores', { html: `Nothing found for <b>${esc(q)}</b>. Try a shorter keyword, e.g. “heap”, “invariant”, “Dijkstra”.` })); return box; }
    box.append(h('div.rcount', { text: `${res.length} module${res.length === 1 ? '' : 's'} match` }));
    res.forEach(({ e, hit, more, toks }) => {
      const mod = h('button.nv-row.rmod', { onclick: ev => navTo(`#/m/${e.s.id}/${e.m.id}`, ev) }, [
        h('span.num', { text: String(e.mi + 1) }), h('span.tx', { html: mark(e.head, toks) }), h('span.meta', { html: fmt(e.s.title) }),
      ]);
      const card = h('div.rcard.h-' + e.s.hue, null, [mod, ...hit.map(x => {
        const sn = toks.some(t => x.tl.includes(t)) ? '' : snippet(x, toks);
        return h('button.nv-row.rstep', { onclick: ev => navTo(`#/m/${e.s.id}/${e.m.id}/${x.k}`, ev) }, [h('span.dot'), h('span.tx', { html: mark(x.t || 'Step ' + (x.k + 1), toks) + (sn ? `<small>${mark(sn, toks)}</small>` : '') })]);
      }), more ? h('div.rmore', { text: `+ ${more} more step${more === 1 ? '' : 's'} in this module` }) : null]);
      box.append(card);
    });
    return box;
  }
  function focusSearch() { const i = document.querySelector('#drawer .dsearch input'); if (i) { i.focus(); i.select(); } }

  let suppressF = false;
  function openDrawer(searchFirst) {
    const d = $('#drawer'); lastFocus = document.activeElement;
    d.innerHTML = '';
    const holder = h('div.dsw', null, [buildDrawer()]);
    const input = h('input', { type: 'search', placeholder: 'Search topics, theorems, algorithms…', 'aria-label': 'Search modules', autocomplete: 'off', spellcheck: 'false' });
    input.addEventListener('beforeinput', ev => { if (suppressF && (ev.data === 'f' || ev.data === 'F')) { ev.preventDefault(); suppressF = false; } });
    input.oninput = () => { if (suppressF && (input.value === 'f' || input.value === 'F')) { input.value = ''; suppressF = false; return; } suppressF = false; const q = input.value.trim(); holder.innerHTML = ''; holder.append(q ? searchPane(q) : buildDrawer()); };
    input.onkeydown = ev => {
      if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); if (input.value) { input.value = ''; input.oninput(); } else closeDrawer(); }
      else if (ev.key === 'ArrowDown') { const f = holder.querySelector('.nv-row'); if (f) { ev.preventDefault(); f.focus(); } }
      else if (ev.key === 'Enter') { const f = holder.querySelector('.rstep, .rmod'); if (f) { ev.preventDefault(); f.click(); } }
    };
    const panel = h('nav.dpanel', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'drawerTitle' }, [
      h('div.dhead', null, [h('h2#drawerTitle', { text: 'All modules' }), h('span.hint', { html: '<kbd>Esc</kbd> toggle · <kbd>F</kbd> search' }), h('button.iconbtn', { html: AD.ICONS.x, title: 'Close (Esc)', 'aria-label': 'Close', onclick: () => closeDrawer() })]),
      h('div.dsearch', null, [h('span.si', { html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' }), input, h('kbd', { text: 'F' })]),
      holder,
    ]);
    d.append(h('div.dscrim', { onclick: () => closeDrawer() }), panel);
    d.classList.add('on'); d.setAttribute('aria-hidden', 'false'); $('#navBtn').setAttribute('aria-expanded', 'true');
    syncOverlayState();
    requestAnimationFrame(() => {
      if (searchFirst) { input.focus(); return; }
      const cur = panel.querySelectorAll('.nv-row.cur'), target = cur[cur.length - 1];
      if (target) { target.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true }); }
      else panel.querySelector('.nv-row').focus();
    });
  }
  function closeDrawer(restore = true) {
    const d = $('#drawer'); if (!drawerOn()) return;
    d.classList.remove('on'); d.setAttribute('aria-hidden', 'true'); $('#navBtn').setAttribute('aria-expanded', 'false');
    syncOverlayState();
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  AD.toggleNav = () => (drawerOn() ? closeDrawer() : openDrawer());

  /* ---------- install as an app (desktop, Android, iPad) ---------- */
  function setupInstall() {
    const btn = $('#installBtn');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (standalone || !btn) return;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferred = null;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; btn.hidden = false; });
    addEventListener('appinstalled', () => { btn.hidden = true; deferred = null; AD.toast('Installed! Find “A&amp;D Recap” in your apps ✨'); });
    if (isIOS) btn.hidden = false; // Safari has no install prompt: show instructions instead
    btn.onclick = async () => {
      if (deferred) { deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') btn.hidden = true; deferred = null; return; }
      modalLastFocus = document.activeElement;
      const m = $('#modal'); m.className = 'modal on'; m.innerHTML = '';
      const closeBtn = h('button.iconbtn.x', { html: AD.ICONS.x, title: 'Close', 'aria-label': 'Close', onclick: () => closeModal() });
      const share = '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      m.append(h('div.scrim', { onclick: () => closeModal() }), h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modalTitle' }, [
        h('div.shtop', null, [h('h2#modalTitle', { text: 'Install on your ' + (isIOS ? 'iPad / iPhone' : 'device') }), closeBtn]),
        isIOS ? h('ol.ios-steps', null, [
          h('li', { html: `Open this page in <b>Safari</b>.` }),
          h('li', { html: `Tap the <b>Share</b> button ${share} (top right on iPad).` }),
          h('li', { html: 'Choose <b>Add to Home Screen</b>, then <b>Add</b>.' }),
          h('li', { html: 'Start <b>A&amp;D Recap</b> from your home screen: full screen and offline.' }),
        ]) : h('ol.ios-steps', null, [
          h('li', { html: 'Use <b>Chrome</b> or <b>Edge</b> on a hosted copy (https) of the hub.' }),
          h('li', { html: 'Click the install icon in the address bar, or the browser menu → <b>Install A&amp;D Recap</b>.' }),
        ]),
      ]));
      m._esc = e => { if (e.key === 'Escape') { e.preventDefault(); closeModal(); } };
      syncOverlayState();
      requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
    };
  }

  /* ---------- boot ---------- */
  AD.start = function () {
    setupInstall();
    $('#navBtn').innerHTML = AD.ICONS.menu;
    $('#navBtn').onclick = () => AD.toggleNav();
    $('#brand').innerHTML = AD.icon('burst', 'A&D', 'style="width:34px;height:34px"') + '<span>A&amp;D Recap <small>mock exam hub</small></span>';
    $('#brand').onclick = () => AD.go('#/');
    $('#themeBtn').onclick = () => { const order = ['auto', 'light', 'dark']; const t = AD.store.get('theme', 'auto'); AD.store.set('theme', order[(order.indexOf(t) + 1) % 3]); applySettings(); };
    $('#prepBtn').onclick = () => { AD.setPrep(!AD.prep()); applySettings(); AD.toast(AD.prep() ? 'Prep mode on: recap answers required' : 'Prep mode off: recap quizzes are optional'); };
    $('#motionBtn').onclick = () => { AD.store.set('motion', root.classList.contains('calm') ? 'full' : 'calm'); applySettings(); AD.toast(root.classList.contains('calm') ? 'Animations reduced' : 'Full animations on ✨'); };
    applySettings();
    addEventListener('keyup', e => { if (e.key === 'f' || e.key === 'F') suppressF = false; });
    addEventListener('keydown', e => {
      const m = $('#modal'); if (m.classList.contains('on')) { if (m._esc) m._esc(e); return; }
      const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
        e.preventDefault();
        suppressF = true; setTimeout(() => { suppressF = false; }, 120);
        if (drawerOn()) focusSearch(); else openDrawer(true);
        return;
      }
      if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); if (document.activeElement && document.activeElement.blur && !drawerOn()) document.activeElement.blur(); AD.toggleNav(); return; }
      if (drawerOn()) return; // keep arrow/number keys inside the menu while it is open
      if (current === 'player') AD.Player.key(e);
      else if (current === 'master' || current === 'final') AD.Master.key(e);
    });
    show(parse(location.hash));
  };
})(window.AD);
