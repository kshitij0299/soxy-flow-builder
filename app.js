{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = n => 'soxy-flow-v' + n, root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
let uid = 0;
// V1 and V2 each have their own components, screens and saved layout. Switching never mixes them.
let ver = 2; try { ver = localStorage.getItem('soxy-flow-ver') === '1' ? 1 : 2; } catch {}
let V, B, SCREENS, TABS, FLOWS, PRESETS, START;
const useVer = n => { ver = n; V = SETS[n]; ({ B, SCREENS, TABS, FLOWS, PRESETS, START } = V); };
useVer(ver);
const nu = () => 'b' + (++uid) + Math.random().toString(36).slice(2, 5);
const mk = a => ({ u: nu(), t: a[0], v: a[1] || 0, ...structuredClone(a[2] || {}) });
const fresh = () => ({ v: ver, order: SCREENS.map(s => s[0]), screens: Object.fromEntries(SCREENS.map(([id, name, kind, o, bl]) => [id, { id, name, kind, ...o, blocks: bl.map(mk) }])), tabs: structuredClone(TABS), run: { on: true, to: 'setup' }, flows: structuredClone(FLOWS) });
const valid = d => d && d.v === ver && d.screens && Array.isArray(d.order) && d.order.length && d.order.every(i => d.screens[i] && Array.isArray(d.screens[i].blocks)) && Array.isArray(d.tabs) && d.run && Array.isArray(d.flows);
// Text that was pasted or stored: keep only what the builder knows.
const clean = d => { for (const id of d.order) d.screens[id].blocks = d.screens[id].blocks.filter(b => b && B[b.t]).map(b => ({ ...b, u: nu(), v: Math.min(Math.max(0, b.v | 0), (B[b.t].v?.length || 1) - 1) })); d.tabs = d.tabs.filter(t => d.screens[t.to]).slice(0, 5); return d; };
let doc, undo = [], redo = [], mode = 'build', cur = 'today', sel = null, lib = 'parts', grp = 'All', q = '';
let P = START(), stack = [], trail = [], act = null, phoneDark = matchMedia('(prefers-color-scheme: dark)').matches;
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY(ver))); if (valid(s?.doc)) { phoneDark = !!s.dark; if (s.cur in s.doc.screens) cur = s.cur; return clean(s.doc); } } catch {} return fresh(); };
const save = () => { try { localStorage.setItem(KEY(ver), JSON.stringify({ doc, cur, dark: phoneDark })); } catch {} };
const commit = fn => { undo.push(JSON.stringify(doc)); if (undo.length > 80) undo.shift(); redo = []; fn(); save(); draw(); };
const step = (a, b) => { if (!a.length) return; b.push(JSON.stringify(doc)); doc = JSON.parse(a.pop()); if (!doc.screens[cur]) cur = doc.order[0]; sel = null; save(); draw(); };

const S = id => doc.screens[id], home = () => doc.tabs[0]?.to || doc.order[0], isTab = id => doc.tabs.some(t => t.to === id);
const goOf = (b, spot) => { const t = b.go && spot in b.go ? b.go[spot] : B[b.t].go?.[spot]; return !t ? '' : t[0] === '@' || S(t) ? t : ''; };
const scrOf = u => doc.order.find(id => S(id).blocks.some(b => b.u === u)), blk = u => { const id = scrOf(u); return id && S(id).blocks.find(b => b.u === u); };
const nameOf = t => t === '@back' ? 'Go back' : t === '@home' ? 'First tab' : S(t)?.name || 'Nothing yet';

// ---------- drawing the phone ----------
const inner = b => { const d = B[b.t]; return d.r({ P, v: b.v | 0, b, half: b.w === 'half' }); };
const blkHTML = b => `<div class="blk ${b.w === 'half' ? 'half' : ''} ${sel?.k === 'blk' && sel.u === b.u && mode === 'build' ? 'sel' : ''}" data-u="${b.u}">${inner(b)}</div>`;
const TRAIL = { none: '', person: 'person', gear: 'gear', plus: 'plus', bell: 'bell', chat: 'chat' };
const scrHTML = (id, back) => {
  const s = S(id), main = s.blocks.filter(b => !B[b.t].pin), pins = s.blocks.filter(b => B[b.t].pin), k = s.kind, tabs = k === 'page' && s.tabs !== false;
  const lead = k === 'page' ? (back ? `<button class="gb" data-nav="back" aria-label="Back">${I('back')}</button>` : `<span class="gb no"></span>`) : `<button class="gb" data-nav="close" aria-label="Close">${I('x')}</button>`;
  const tr = TRAIL[s.trail] && k !== 'lock' ? `<button class="gb" data-nav="trail" aria-label="${esc(nameOf(s.trailTo))}">${I(s.trail)}</button>` : '<span class="gb no"></span>';
  return `<div class="scr ${k} ${s.nav === 'inline' ? 'inline' : s.nav === 'none' ? 'nonav' : ''} ${tabs ? 'hastabs' : ''} ${pins.length ? '' : 'nopin'}" data-id="${id}">${k === 'lock' || s.nav === 'none' ? '' : `<div class="bar">${lead}<b>${esc(s.name)}</b>${tr}</div>`}<div class="bd">${k === 'lock' ? `<div class="lk">${s.when ? esc(s.when) : s.blocks.some(b => b.t === 'notif' && b.v === 1) ? 'Tuesday 29 December' : 'Wednesday 30 December'}<b>6:42</b></div>` : `<h1>${esc(s.name)}</h1>`}<div class="blocks">${main.map(blkHTML).join('')}<div class="empty">Drag a component here</div></div></div><div class="pins">${pins.map(blkHTML).join('')}</div></div>`;
};
const tabHTML = on => `<div class="tb">${doc.tabs.map((t, i) => `<button data-tab="${i}" aria-current="${on === t.to}" class="${mode === 'build' && sel?.k === 'tab' && sel.i === i ? 'sel' : ''}">${I(t.icon)}${esc(t.label)}</button>`).join('')}</div>${doc.run.on ? `<button class="ra ${mode === 'build' && sel?.k === 'run' ? 'sel' : ''}" data-run aria-label="Start a run">${I('play')}</button>` : ''}`;
const showTabs = id => S(id).kind === 'page' && S(id).tabs !== false && (doc.tabs.length || doc.run.on);
const paintTabs = (id, r) => { $('#tabbar').innerHTML = tabHTML(r); $('#tabbar').classList.toggle('off', !showTabs(id)); };
const wire = v => $$('.bd', v).forEach(b => { const f = () => b.parentElement.classList.contains('nonav') || $('.bar', b.parentElement)?.classList.toggle('on', b.scrollTop > 34); b.addEventListener('scroll', f, { passive: true }); f(); });
const statInk = id => { $('.stat').style.color = $('.homebar').style.background = S(id).kind === 'lock' ? '#fff' : ''; };

function paintBuild() {
  const y = $(`#views .scr[data-id="${cur}"] .bd`)?.scrollTop || 0, s = S(cur);
  $('#views').innerHTML = `<div class="view">${s.kind === 'sheet' ? '<div class="dim"></div>' : ''}${scrHTML(cur, !isTab(cur))}</div>`;
  $$('#views .blk').forEach(b => { b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', B[blk(b.dataset.u).t].n); [...b.children].forEach(c => { c.inert = true; }); });
  $('#views .bd').scrollTop = y; wire($('#views')); paintTabs(cur, isTab(cur) ? cur : home()); statInk(cur);
}
const top = () => stack[stack.length - 1];
function paintPlay(anim = 'none') {
  const vs = $('#views'), old = vs.lastElementChild; let from = stack.length - 1;
  while (from > 0 && S(stack[from].id).kind === 'sheet') from--;
  const v = document.createElement('div'); v.className = 'view';
  v.innerHTML = stack.slice(from).map((e, i) => (i ? '<div class="dim"></div>' : '') + scrHTML(e.id, from + i > 0)).join('');
  const t = still.matches || !old ? 'none' : anim;
  if (t === 'down' || t === 'pop') vs.prepend(v); else vs.append(v);
  $$('.bd', v).forEach((b, i) => { b.scrollTop = stack[from + i].y || 0; }); wire(v); $$('.blk', v).forEach(x => { x._h = inner(blk(x.dataset.u)); });
  const E = 'cubic-bezier(.2,.8,.2,1)', D = 380, bye = () => old?.remove(), run = (el, k, d = D) => el.animate(k, { duration: d, easing: E, fill: 'both' });
  if (t === 'push') { run(old, [{ transform: 'none' }, { transform: 'translateX(-28%)' }]); run(v, [{ transform: 'translateX(100%)' }, { transform: 'none' }]).onfinish = bye; }
  else if (t === 'pop') { run(v, [{ transform: 'translateX(-28%)' }, { transform: 'none' }]); run(old, [{ transform: 'none' }, { transform: 'translateX(100%)' }]).onfinish = bye; }
  else if (t === 'up') { const s = $$('.scr', v).pop(), d = $$('.dim', v).pop(); run(s, [{ transform: 'translateY(100%)' }, { transform: 'none' }]).onfinish = bye; if (d) run(d, [{ opacity: 0 }, { opacity: 1 }]); }
  else if (t === 'down') { const a = $$('.scr', old); a.slice(0, -1).forEach(x => x.remove()); $$('.dim', old).forEach(x => run(x, [{ opacity: 1 }, { opacity: 0 }])); run(a.at(-1), [{ transform: 'none' }, { transform: 'translateY(100%)' }]).onfinish = bye; }
  else if (t === 'fade') run(v, [{ opacity: 0 }, { opacity: 1 }], 240).onfinish = bye;
  else bye();
  const base = stack.find(e => isTab(e.id)); paintTabs(top().id, base?.id || home()); statInk(stack[from].id); hint();
}
// Redraw blocks in place after a tap, keeping scroll and focus.
function refresh(only) {
  const f = document.activeElement, fk = f?.closest?.('.blk') && [f.closest('.blk').dataset.u, [...f.attributes].filter(a => /^data-(set|toggle|inc|hist|go|do|grip)/.test(a.name)).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('')];
  $$('#views .view:last-child .blk').forEach(el => { const b = blk(el.dataset.u); if (!b || (only && !B[b.t].live)) return; const h = inner(b); if (el._h !== h) { const x = $('.hs', el)?.scrollLeft; el.innerHTML = el._h = h; if (x) $('.hs', el).scrollLeft = x; } });
  if (fk && !document.contains(f) && fk[1]) $(`.blk[data-u="${fk[0]}"] ${fk[1]}`)?.focus({ preventScroll: true });
  hint();
}

// ---------- moving between screens in Play ----------
function go(to) {
  if (!to) return toast('This tap has no destination yet. Link it in Build.');
  $$('#views .view:last-child .bd').forEach((b, i, a) => { const e = stack[stack.length - a.length + i]; if (e) e.y = b.scrollTop; });
  let anim;
  const from = S(top().id).kind;
  if (to === '@back') { if (stack.length < 2) return go('@home'); stack.pop(); anim = from === 'page' || (from === 'full' && S(top().id).kind === 'full') ? 'pop' : 'down'; }
  else {
    if (to === '@home') to = home();
    const k = S(to).kind;
    if (k === 'lock') { stack = [{ id: to }]; anim = 'fade'; }
    else if (isTab(to)) { anim = from === 'page' ? 'fade' : from === 'lock' ? 'fade' : 'down'; const same = stack[0].id === to && stack.length === 1; if (same) { stack[0].y = 0; } else stack = [{ id: to }]; }
    else {
      if (from === 'lock') stack = [{ id: home() }];
      if (k === 'page' && from !== 'page') stack = stack.filter(e => S(e.id).kind === 'page');
      if (!stack.length) stack = [{ id: home() }];
      if (top().id === to) anim = 'down';
      else { stack.push({ id: to }); anim = from === 'lock' ? 'fade' : k === 'page' || (k === 'full' && from === 'full') ? 'push' : 'up'; }
    }
  }
  arrive(); paintPlay(anim); side();
}
function arrive() {
  const id = top().id; trail.push(id); if (trail.length > 40) trail.shift();
  if (S(id).blocks.some(b => B[b.t].live)) { if (P.run !== 'paused' && P.run !== 'on') { P.run = 'on'; P.t = 0; P.muted = false; } }
  else if (S(id).kind !== 'sheet') P.run = '';
  if (S(id).blocks.some(b => b.t === 'advice')) P.swap = 'yes';
  if (act) { const st = act.f.s[act.i + 1]; if (sid(st) === id) { act.i++; if (st.P) Object.assign(P, structuredClone(st.P)); } }
  V.arrive?.(P, S(id).blocks, isTab(id));
}
// A step that is a change on the same screen counts as done once the runner has made that change.
const caught = () => { const n = act?.f.s[act.i + 1]; if (n?.P && sid(n) === top().id && Object.entries(n.P).every(([k, v]) => JSON.stringify(P[k]) === JSON.stringify(v))) { act.i++; trail.push(sid(n)); side(); } };
const sid = s => typeof s === 'string' ? s : s?.s;
setInterval(() => { if (mode !== 'play' || P.run !== 'on' || document.hidden) return; const len = V.runLen?.(P) || RUN_LEN; P.t = Math.min(len, P.t + 30); if (P.t >= len) P.run = 'paused'; refresh(P.run === 'on'); }, 1000);
function hint() {
  $$('.hint').forEach(e => e.classList.remove('hint'));
  if (mode !== 'play' || !act) return;
  const n = act.f.s[act.i + 1], id = sid(n); if (!id || n.via) return;
  const v = $('#views .view:last-child'), scr = $$('.scr', v).pop(); if (!scr) return;
  const hits = $$('[data-go]', scr).filter(e => { const b = blk(e.closest('.blk').dataset.u), t = goOf(b, e.dataset.go); return t === id || (t === '@home' && id === home()); });
  let el = (n.P && hits.find(e => e.dataset.do === 'at:' + n.P.at)) || hits.find(e => !V.arrive || !e.matches('.past')) || hits[0];
  if (!el) el = $('[data-next]', scr);
  if (!el && P.run === 'on') el = $('[data-set="run=paused"]', scr);
  if (!el && S(scr.dataset.id).trailTo === id) el = $('[data-nav=trail]', scr);
  if (!el && showTabs(scr.dataset.id)) el = $$('#tabbar [data-tab]').find(e => doc.tabs[e.dataset.tab].to === id) || (doc.run.to === id && $('#tabbar [data-run]'));
  el?.classList.add('hint');
}
function start(f) {
  act = f ? { f, i: 0 } : null; P = START(); trail = [];
  const id = f ? sid(f.s[0]) : home(), k = S(id).kind;
  if (f?.s[0].P) Object.assign(P, structuredClone(f.s[0].P));
  stack = isTab(id) || k === 'lock' ? [{ id }] : [{ id: home() }, { id }];
  if (f?.s[0] === 'run') { P.t = 2000; P.run = 'on'; }
  arrive();
}

$('#phone').addEventListener('click', e => {
  if (mode !== 'play') return;
  const el = e.target.closest('[data-grip],[data-do],[data-set],[data-toggle],[data-inc],[data-hist],[data-say],[data-to],[data-go],[data-nav],[data-tab],[data-run]'); if (!el) return;
  const d = el.dataset, bu = el.closest('.blk')?.dataset.u;
  if (d.grip) { if (!e.detail) { V.acts.pick(P, d.grip); refresh(); } return; }
  if ('hold' in d && e.detail) return;
  if (d.tab) return go(doc.tabs[d.tab].to);
  if ('run' in d) return go(S(doc.run.to) ? doc.run.to : '');
  if (d.nav) return d.nav === 'trail' ? go(S(S(top().id).trailTo) ? S(top().id).trailTo : '') : go('@back');
  if (d.to) return go(S(d.to) ? d.to : '');
  if (d.say) { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(d.say)); } catch {} return; }
  if (d.set) { const [k, v] = d.set.split('='); P[k] = k === 'km' ? +v : v; }
  if (d.toggle) P[d.toggle] = !P[d.toggle];
  if (d.hist) P.hist[d.hist] = !P.hist[d.hist];
  if (d.inc) { const [k, n, lo, hi] = d.inc.split(':'); P[k] = Math.min(+hi, Math.max(+lo, P[k] + +n)); }
  if (d.do) { const i = d.do.indexOf(':'), m = V.acts[i < 0 ? d.do : d.do.slice(0, i)](P, d.do.slice(i + 1)); if (m) toast(m); }
  if (d.ask) say(d.ask);
  caught(); refresh();
  if (d.go) { const t = goOf(blk(bu), d.go); if (!(d.ask && t === top().id)) go(t); if (d.ask) down(); }
});
const down = () => { const b = $('#views .view:last-child .scr:last-child .bd'); if (b && $('.chat', b)) b.scrollTop = $('.chat', b).offsetTop + $('.chat', b).offsetHeight - 420; };
const say = t => { P.msgs.push({ me: 1, t }); P.msgs.push(V.answer(t, P)); };
$('#phone').addEventListener('submit', e => { e.preventDefault(); const i = $('input', e.target), t = i.value.trim(); if (mode !== 'play' || !t) return; i.value = ''; say(t); refresh(); down(); $('#msg-in')?.focus(); });
$('#phone').addEventListener('input', e => { const k = e.target.dataset.range; if (!k) return; P[k] = +e.target.value; const c = e.target.closest('.card'), b = c && $('.big', c); if (b) b.firstChild.data = P[k]; });
$('#phone').addEventListener('change', e => e.target.dataset.range && refresh());
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button]') && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (mode === 'build' && e.target.dataset.u) return pick({ k: 'blk', u: e.target.dataset.u }); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  if (typing || $('#dlg').open) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? step(redo, undo) : step(undo, redo); }
  if (e.key === 'Escape') { if (drag) stopDrag(); else if (mode === 'play') go('@back'); else pick(null); }
  if (mode === 'build' && sel?.k === 'blk' && !e.target.closest('aside,header')) {
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); removeBlk(sel.u); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); shiftBlk(sel.u, e.key === 'ArrowUp' ? -1 : 1); }
  }
});

// Press and hold (Finish), and moving a run to another day by its handle. Only V2 components use these.
let held = null, lift = null;
$('#phone').addEventListener('pointerdown', e => {
  if (mode !== 'play' || e.button) return;
  const h = e.target.closest('[data-hold]'), g = e.target.closest('[data-grip]');
  if (h) { h.classList.add('holding'); held = { h, t: setTimeout(() => { const u = h.closest('.blk').dataset.u; held = null; go(goOf(blk(u), h.dataset.go)); }, 900) }; }
  if (g) { e.preventDefault(); const row = g.closest('[data-day]'); g.setPointerCapture(e.pointerId); lift = { g, row, y: e.clientY, i: g.dataset.grip, rows: $$('[data-day]', row.parentElement).filter(r => r !== row && $('[data-grip]', r)) }; }
});
$('#phone').addEventListener('pointermove', e => {
  if (!lift) return; const dy = e.clientY - lift.y; if (!lift.on && Math.abs(dy) < 6) return;
  lift.on = 1; lift.row.classList.add('lifted'); lift.row.style.transform = `translateY(${dy / scale}px)`;
  lift.to = lift.rows.find(r => { const b = r.getBoundingClientRect(); return e.clientY > b.top && e.clientY < b.bottom; }); lift.rows.forEach(r => r.classList.toggle('over', r === lift.to));
});
const letGo = e => {
  if (held) { clearTimeout(held.t); held.h.classList.remove('holding'); held = null; if (e.type === 'pointerup') toast('Keep holding to finish.'); }
  if (!lift) return; const l = lift; lift = null; l.row.classList.remove('lifted'); l.row.style.transform = ''; l.rows.forEach(r => r.classList.remove('over'));
  if (e.type !== 'pointerup') return;
  if (!l.on) V.acts.pick(P, l.i); else if (l.to) V.acts.swap(P, `${l.i}:${l.to.dataset.day}`);
  caught(); refresh();
};
document.addEventListener('pointerup', letGo); document.addEventListener('pointercancel', letGo);

// ---------- editing ----------
const pick = s => { sel = s; draw(); };
const addBlk = (t, at) => { const s = S(cur), b = mk([t]), d = B[t]; if (d.half && t !== 'race') b.w = 'half'; commit(() => { s.blocks.splice(at ?? s.blocks.length, 0, b); sel = { k: 'blk', u: b.u }; }); $(`[data-u="${b.u}"]`)?.scrollIntoView({ block: 'nearest' }); };
const removeBlk = u => { commit(() => { const s = S(scrOf(u)); s.blocks = s.blocks.filter(b => b.u !== u); sel = null; }); toast('Component removed', 1); };
const shiftBlk = (u, n) => { const a = S(scrOf(u)).blocks, i = a.findIndex(b => b.u === u), j = i + n; if (j < 0 || j >= a.length) return; commit(() => { [a[i], a[j]] = [a[j], a[i]]; }); $(`[data-u="${u}"]`)?.scrollIntoView({ block: 'nearest' }); };
const ICON = { page: 'phone', sheet: 'sheet', full: 'full', lock: 'lock' };
const tabIcon = id => ({ fitness: 'chart', profile: 'person', report: 'foot', limits: 'bell', readiness: 'heart', plan: 'calendar', soxy: 'chat', body: 'heart', today: 'home', injuries: 'bandage' }[id] || 'sparkle');
const addTab = (id, at) => { if (S(id).kind !== 'page') return toast('Only full pages can be tabs.'); if (isTab(id)) return toast(`${S(id).name} is already a tab.`); if (doc.tabs.length >= 5) return toast('iOS tab bars hold five at most. Drag one off first.'); commit(() => { doc.tabs.splice(at ?? doc.tabs.length, 0, { label: S(id).name.split(' ')[0].slice(0, 10), icon: tabIcon(id), to: id }); sel = { k: 'tab', i: at ?? doc.tabs.length - 1 }; }); };
const newId = () => { let i = 1; while (S('screen' + i)) i++; return 'screen' + i; };

const opts = (v, extra = '') => `<option value="">Nothing yet</option><option value="@back" ${v === '@back' ? 'selected' : ''}>Go back</option><option value="@home" ${v === '@home' ? 'selected' : ''}>First tab</option>${doc.order.map(id => `<option value="${esc(id)}" ${v === id ? 'selected' : ''}>${esc(S(id).name)}</option>`).join('')}`;
const sing = d => `<select class="f" ${d}>`;
function insp() {
  const el = $('#insp'), foc = document.activeElement?.id; let h = '';
  document.body.classList.toggle('picked', mode === 'build' && !!sel);
  if (sel?.k === 'blk' && !blk(sel.u)) sel = null;
  if (sel?.k === 'blk') {
    const b = blk(sel.u), d = B[b.t];
    h = `<h3>${d.n}</h3>${d.prd ? `<div class="prd"><b>From the PRD</b>${esc(d.prd)}</div>` : ''}${d.idea ? `<div class="prd"><b>New in V2</b>${esc(d.idea)}</div>` : ''}
    ${d.v ? `<h3>Version</h3><div class="opt">${d.v.map((n, i) => `<button data-a="ver:${i}" aria-pressed="${b.v === i}">${n}</button>`).join('')}</div>` : ''}
    ${d.txt ? `<label class="fl" for="i-text">Words</label><textarea class="f" id="i-text" placeholder="Leave empty for the sample text">${esc(b.text)}</textarea>` : ''}
    ${d.half ? `<h3>Width</h3><div class="tabs2"><button data-a="w:" aria-pressed="${b.w !== 'half'}">Full</button><button data-a="w:half" aria-pressed="${b.w === 'half'}">Half</button></div>` : ''}
    ${d.spots ? `<h3>Where taps go</h3>${Object.entries(d.spots).map(([s, n]) => `<label class="fl" for="l-${s}">${n}</label>${sing(`id="l-${s}" data-link="${s}"`)}${opts(goOf(b, s))}</select>${S(goOf(b, s)) ? `<button class="lnk" data-a="open:${esc(goOf(b, s))}">Open ${esc(nameOf(goOf(b, s)))}</button>` : ''}`).join('')}` : ''}
    <div class="g2" style="margin-top:16px"><button class="ub" data-a="up">${I('up')}Up</button><button class="ub" data-a="down">${I('down')}Down</button><button class="ub" data-a="dup">Duplicate</button><button class="ub bad" data-a="del">Remove</button></div>`;
  } else if (sel?.k === 'tab' && doc.tabs[sel.i]) {
    const t = doc.tabs[sel.i];
    h = `<h3>Tab</h3><label class="fl" for="t-name">Label</label><input class="f" id="t-name" maxlength="12" value="${esc(t.label)}"><label class="fl" for="t-to">Opens</label>${sing('id="t-to"')}${doc.order.filter(i => S(i).kind === 'page').map(i => `<option value="${esc(i)}" ${t.to === i ? 'selected' : ''}>${esc(S(i).name)}</option>`).join('')}</select><h3>Icon</h3><div class="icos">${['home', 'calendar', 'chat', 'heart', 'chart', 'person', 'sparkle', 'foot', 'bolt', 'route', 'flag', 'shield'].map(i => `<button data-a="ico:${i}" aria-label="${i}" aria-pressed="${t.icon === i}">${I(i)}</button>`).join('')}</div><button class="ub bad" data-a="tabdel">Remove tab</button>`;
  } else if (sel?.k === 'run') {
    h = `<h3>Run button</h3><p class="sub1">Sits apart from the tabs, because it starts something.</p><label class="fl" for="r-to">Opens</label>${sing('id="r-to"')}${doc.order.map(i => `<option value="${esc(i)}" ${doc.run.to === i ? 'selected' : ''}>${esc(S(i).name)}</option>`).join('')}</select><button class="ub bad" data-a="runoff">Remove button</button>`;
  } else {
    const s = S(cur), into = [...new Set(doc.order.filter(i => S(i).trailTo === cur || S(i).blocks.some(b => Object.keys(B[b.t].spots || {}).some(k => goOf(b, k) === cur))))];
    h = `<h3>Screen</h3><label class="fl" for="s-name">Name</label><input class="f" id="s-name" maxlength="40" value="${esc(s.name)}">
    <label class="fl" for="s-kind">Opens as</label>${sing('id="s-kind"')}${[['page', 'Page, slides in from the right'], ['sheet', 'Sheet, over the screen below'], ['full', 'Full screen, slides up'], ['lock', 'Lock screen']].map(([k, n]) => `<option value="${k}" ${s.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    ${s.kind === 'lock' ? '' : `<label class="fl" for="s-nav">Title</label>${sing('id="s-nav"')}${[['', 'Large'], ['inline', 'Small, centred'], ['none', 'Hidden']].map(([k, n]) => `<option value="${k}" ${(s.nav || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <label class="fl" for="s-tr">Top right button</label>${sing('id="s-tr"')}${Object.keys(TRAIL).map(k => `<option value="${k}" ${(s.trail || 'none') === k ? 'selected' : ''}>${{ none: 'None', person: 'Profile', gear: 'Settings', plus: 'Add', bell: 'Bell', chat: 'Chat' }[k]}</option>`).join('')}</select>${s.trail && s.trail !== 'none' ? `<label class="fl" for="s-trto">It opens</label>${sing('id="s-trto"')}${opts(s.trailTo)}</select>` : ''}`}
    ${s.kind === 'page' ? `<button class="ub" data-a="tabs">${s.tabs === false ? 'Show the tab bar here' : 'Hide the tab bar here'}</button>${isTab(cur) ? '' : '<button class="ub" data-a="totab">Add to the tab bar</button>'}` : ''}${doc.run.on ? '' : '<button class="ub" data-a="runon">Bring back the Run button</button>'}
    ${cur === 'today' ? `<h3>Try a starting layout</h3><div class="opt">${Object.keys(PRESETS).map(k => `<button data-a="pre:${k}">${k}</button>`).join('')}</div>` : ''}
    <h3>Reached from</h3>${into.length || isTab(cur) ? `${isTab(cur) ? '<div class="sub1">The tab bar</div>' : ''}${into.map(i => `<button class="lnk" data-a="open:${esc(i)}" style="display:block">${esc(S(i).name)}</button>`).join('')}` : '<p class="sub1">Nothing links here yet. Drag this screen onto a component to link it.</p>'}
    <div class="g2" style="margin-top:12px"><button class="ub" data-a="sdup">Duplicate</button><button class="ub bad" data-a="sdel" ${doc.order.length < 2 ? 'disabled' : ''}>Delete</button></div>`;
  }
  el.innerHTML = h + (sel ? '<button class="ub pri" data-a="done">Done</button>' : '');
  if (foc && el.querySelector('#' + CSS.escape(foc))) $('#' + CSS.escape(foc)).focus();
}
$('#insp').addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return; const i = el.dataset.a.indexOf(':'), a = i < 0 ? el.dataset.a : el.dataset.a.slice(0, i), v = el.dataset.a.slice(i + 1), b = sel?.k === 'blk' && blk(sel.u);
  if (mode === 'play') return playAct(a, v);
  ({ ver: () => commit(() => { b.v = +v; }), w: () => commit(() => { b.w = v; }), open: () => { cur = v; sel = null; save(); draw(); }, up: () => shiftBlk(sel.u, -1), down: () => shiftBlk(sel.u, 1), del: () => removeBlk(sel.u), done: () => pick(null),
    dup: () => commit(() => { const l = S(scrOf(b.u)).blocks, c = { ...structuredClone(b), u: nu() }; l.splice(l.indexOf(b) + 1, 0, c); sel = { k: 'blk', u: c.u }; }),
    ico: () => commit(() => { doc.tabs[sel.i].icon = v; }), tabdel: () => { commit(() => { doc.tabs.splice(sel.i, 1); sel = null; }); toast('Tab removed', 1); }, runoff: () => { commit(() => { doc.run.on = false; sel = null; }); toast('Run button removed', 1); }, runon: () => commit(() => { doc.run.on = true; }),
    tabs: () => commit(() => { S(cur).tabs = S(cur).tabs === false; }), totab: () => addTab(cur), pre: () => { commit(() => { S(cur).blocks = PRESETS[v].map(mk); sel = null; }); toast(`${v} layout applied`, 1); },
    sdup: () => commit(() => { const id = newId(), c = structuredClone(S(cur)); c.id = id; c.name = (c.name + ' copy').slice(0, 40); c.blocks.forEach(x => { x.u = nu(); }); doc.screens[id] = c; doc.order.splice(doc.order.indexOf(cur) + 1, 0, id); cur = id; }),
    sdel: () => { const n = S(cur).name; commit(() => { const k = cur; doc.order = doc.order.filter(x => x !== k); delete doc.screens[k]; doc.tabs = doc.tabs.filter(t => t.to !== k); cur = doc.order[0]; }); toast(`${n} deleted`, 1); } })[a]?.();
});
$('#insp').addEventListener('change', e => {
  const v = e.target.value, id = e.target.id, s = S(cur); if (mode === 'play') return;
  if (e.target.dataset.link) return commit(() => { const b = blk(sel.u); b.go = { ...b.go, [e.target.dataset.link]: v }; });
  const f = { 'i-text': () => { blk(sel.u).text = v; }, 't-name': () => { doc.tabs[sel.i].label = v || 'Tab'; }, 't-to': () => { doc.tabs[sel.i].to = v; }, 'r-to': () => { doc.run.to = v; }, 's-name': () => { s.name = v || 'Untitled'; }, 's-kind': () => { s.kind = v; if (v !== 'page') doc.tabs = doc.tabs.filter(t => t.to !== cur); }, 's-nav': () => { s.nav = v; }, 's-tr': () => { s.trail = v; }, 's-trto': () => { s.trailTo = v; } }[id];
  if (f) commit(f);
});
$('#insp').addEventListener('input', e => { if (e.target.id === 'i-text' && sel?.k === 'blk') { const b = blk(sel.u), was = b.text, el = $(`#views [data-u="${b.u}"]`); b.text = e.target.value; if (el) el.innerHTML = inner(b); b.text = was; } });

// ---------- left side ----------
const NEW = 'New in V2';
function side() {
  const el = $('#side'), y = el.scrollTop, foc = document.activeElement?.id;
  if (mode === 'play') {
    const at = top().id;
    el.innerHTML = `<h3 style="margin-top:4px">Follow a flow</h3><button class="fw ${act ? '' : 'on'}" data-flow="-1"><b>Explore freely</b><em>Start on the first tab and tap anything</em></button>${doc.flows.map((f, i) => `<button class="fw ${act?.f === f ? 'on' : ''}" data-flow="${i}"><b>${esc(f.n)}</b><em>${esc(f.d)}</em></button>${act?.f === f ? `<ol class="st">${f.s.map((s, j) => `<li class="${j < act.i ? 'past' : j === act.i ? 'cur' : ''}"><i></i>${esc(S(sid(s))?.name || 'Deleted screen')}</li>`).join('')}${act.i >= f.s.length - 1 ? '<li class="cur">Flow complete</li>' : f.s[act.i + 1].via ? `<li><button class="ub pri" data-skip>Skip to: ${esc(f.s[act.i + 1].via)}</button></li>` : ''}</ol>` : ''}`).join('')}`;
    $('#insp').innerHTML = `<h3>You are on</h3><p class="sub1">${esc(S(at).name)}</p><button class="ub" data-a="edit">Edit this screen</button><button class="ub" data-a="restart">Start again</button><h3>Your path</h3><ol class="st">${trail.slice(-12).map((t, i, a) => `<li class="${i === a.length - 1 ? 'cur' : 'past'}"><i></i>${esc(S(t)?.name || '')}</li>`).join('')}</ol><button class="ub" data-a="keep" ${trail.length < 2 ? 'disabled' : ''}>Save path as a flow</button>`;
    document.body.classList.remove('picked');
  } else {
    const ql = q.trim().toLowerCase(), hit = Object.entries(B).filter(([, d]) => (grp === 'All' || d.g === grp || (grp === NEW && d.idea) || ql) && (!ql || (d.n + ' ' + d.g + ' ' + (d.prd || '') + ' ' + (d.idea || '')).toLowerCase().includes(ql)));
    el.innerHTML = `<div class="tabs2"><button data-lib="parts" aria-pressed="${lib === 'parts'}">Components</button><button data-lib="screens" aria-pressed="${lib === 'screens'}">Screens</button></div>` + (lib === 'parts'
      ? `<input class="f" id="q" type="search" placeholder="Search components" aria-label="Search components" value="${esc(q)}"><div class="gchips">${['All', ...(ver === 2 ? [NEW] : []), ...GROUPS].map(g => `<button data-g="${g}" aria-pressed="${grp === g}">${g}</button>`).join('')}</div>${GROUPS.map(g => { const l = hit.filter(x => x[1].g === g); return l.length ? `<h3>${g}</h3>${l.map(([t, d]) => `<div class="lc" data-part="${t}"><div class="nm"><span>${d.n}${d.idea ? ' <i class="new">New</i>' : ''}</span><button data-add="${t}" aria-label="Add ${esc(d.n)}">${I('plus')}</button></div><div class="mini skin" inert><div>${d.r({ P, v: 0, b: {}, half: false })}</div></div></div>`).join('')}` : ''; }).join('') || '<p class="sub1">No component matches that.</p>'}`
      : `<p class="sub1">Click to open. Drag onto the tab bar to add a tab, or onto a component to link it.</p>${doc.order.map(id => `<button class="sl" data-scr="${esc(id)}" aria-current="${id === cur}">${I(ICON[S(id).kind])}<span>${esc(S(id).name)}</span>${isTab(id) ? '<em>Tab</em>' : ''}</button>`).join('')}<button class="ub" data-new>${I('plus')}New screen</button>`);
  }
  el.scrollTop = y; if (foc === 'q') { const i = $('#q'); i?.focus(); i?.setSelectionRange(q.length, q.length); }
}
$('#side').addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; side(); } });
$('#side').addEventListener('click', e => {
  if (justDragged) return; const c = s => e.target.closest(s); let x;
  if ((x = c('[data-add]'))) return addBlk(x.dataset.add);
  if ((x = c('[data-lib]'))) { lib = x.dataset.lib; $('#side').scrollTop = 0; return side(); }
  if ((x = c('[data-g]'))) { grp = x.dataset.g; q = ''; return side(); }
  if ((x = c('[data-scr]'))) { cur = x.dataset.scr; sel = null; save(); return draw(); }
  if (c('[data-new]')) return commit(() => { const id = newId(); doc.screens[id] = { id, name: 'New screen', kind: 'page', blocks: [] }; doc.order.push(id); cur = id; sel = null; });
  if ((x = c('[data-flow]'))) { const f = doc.flows[x.dataset.flow]; if (f && !f.s.every(s => S(sid(s)))) return toast('This flow uses a screen that was deleted.'); start(f); paintPlay('fade'); return side(); }
  if (c('[data-skip]')) go(sid(act.f.s[act.i + 1]));
});
function playAct(a) {
  if (a === 'edit') { cur = top().id; setMode('build'); }
  if (a === 'restart') { start(act?.f); paintPlay('fade'); side(); }
  if (a === 'keep') { const s = trail.filter((t, i) => t !== trail[i - 1]).map((t, i, l) => !i || linkOf(l[i - 1], t) ? t : { s: t, via: l.slice(0, i).includes(t) ? 'Goes back' : l[i - 1] === 'soxy' ? 'Tap Soxy’s reply' : 'Next' }); commit(() => doc.flows.push({ n: `${S(sid(s[0])).name} to ${S(sid(s.at(-1))).name}`, d: 'Saved from your own path', s, own: 1 })); toast('Saved. See it in Flows.'); }
}

// ---------- flows as storyboards ----------
function linkOf(a, b) {
  const A = S(a); if (!A || !S(b)) return null;
  for (const x of A.blocks) for (const [k, n] of Object.entries(B[x.t].spots || {})) { const t = goOf(x, k); if (t === b || (t === '@home' && b === home())) return { n, u: x.u }; }
  if (A.trailTo === b && A.trail && A.trail !== 'none' && A.kind !== 'lock' && A.nav !== 'none') return { n: 'Tap top right', trail: 1 };
  if (showTabs(a)) { const t = doc.tabs.findIndex(t => t.to === b); if (t >= 0) return { n: `Tap the ${doc.tabs[t].label} tab`, tab: t }; if (doc.run.on && doc.run.to === b) return { n: 'Tap Run', run: 1 }; }
  return null;
}
function flows() {
  const thumb = (id, l) => `<div class="th" role="button" tabindex="0" aria-label="Edit ${esc(S(id).name)}" data-open="${esc(id)}"><div class="skin" inert>${S(id).kind === 'sheet' ? '<div class="dim"></div>' : ''}${scrHTML(id, !isTab(id))}${showTabs(id) ? `<nav class="tabbar">${tabHTML(isTab(id) ? id : home())}</nav>` : ''}</div>${esc(S(id).name)}</div>`;
  const begin = () => { P = START(); P.t = 1100; P.run = 'on'; }, enter = (s, id) => { Object.assign(P, structuredClone(s.P || {})); if (S(id)) V.arrive?.(P, S(id).blocks, isTab(id)); Object.assign(P, structuredClone(s.show || {})); };
  begin();
  $('#flows').innerHTML = doc.flows.map((f, i) => (begin(), 0) || `<article class="fr" data-i="${i}"><div><h2>${esc(f.n)}</h2><p>${esc(f.d)}</p><button class="ub" data-play="${i}">${I('play')}Play</button>${f.own ? `<button class="ub bad" data-kill="${i}">Delete</button>` : ''}</div><div class="strip">${f.s.map((s, j) => { const id = sid(s), n = f.s[j + 1], l = n && !n.via && linkOf(id, sid(n)); enter(s, id); return (S(id) ? thumb(id) : '<div class="th">Deleted screen</div>') + (n ? n.via ? `<div class="arr via">${esc(n.via)}</div>` : l ? `<div class="arr">${esc(l.n)}</div>` : `<div class="arr no">No link yet${S(id) ? `<button data-fix="${esc(id)}">Link it</button>` : ''}</div>` : ''); }).join('')}</div></article>`).join('');
  doc.flows.forEach((f, i) => { const t = $$(`.fr[data-i="${i}"] .th`); f.s.forEach((s, j) => { const n = f.s[j + 1], l = n && !n.via && linkOf(sid(s), sid(n)), r = t[j]; if (s.at && S(sid(s))) { const k = S(sid(s)).blocks.find(b => b.t === s.at), el = k && $(`[data-u="${k.u}"]`, r); if (el) $('.bd', r).scrollTop = el.offsetTop - 110; } if (!l) return; const m = l.u ? $(`[data-u="${l.u}"]`, r) : l.trail ? $('[data-nav=trail]', r) : l.run ? $('.ra', r) : $(`[data-tab="${l.tab}"]`, r); if (!m) return; m.classList.add('mk'); const bd = m.closest('.bd'); if (bd && !s.at) { const y = m.offsetTop + m.offsetHeight; if (y > 700) bd.scrollTop = y - 560; } }); });
  wire($('#flows')); P = START();
}
$('#flows').addEventListener('click', e => {
  const c = s => e.target.closest(s); let x;
  if ((x = c('[data-play]'))) { const f = doc.flows[x.dataset.play]; if (!f.s.every(s => S(sid(s)))) return toast('This flow uses a screen that was deleted.'); setMode('play', f); }
  else if ((x = c('[data-kill]'))) { commit(() => doc.flows.splice(x.dataset.kill, 1)); toast('Flow deleted', 1); }
  else if ((x = c('[data-fix],[data-open]'))) { cur = x.dataset.fix || x.dataset.open; sel = null; setMode('build'); }
});

// ---------- drag and drop ----------
let drag = null, press = null, justDragged = false;
const ghost = document.createElement('div'); ghost.id = 'ghost';
const inside = (r, x, y, p = 0) => x > r.left - p && x < r.right + p && y > r.top - p && y < r.bottom + p;
document.addEventListener('pointerdown', e => {
  justDragged = false; if (mode !== 'build' || e.button) return;
  const t = e.target, part = !t.closest('[data-add]') && t.closest('[data-part]'), scr = t.closest('#side [data-scr]'), b = t.closest('#phone .blk'), tab = t.closest('#phone [data-tab]'), run = t.closest('#phone [data-run]');
  const src = part ? { k: 'part', t: part.dataset.part } : scr ? { k: 'scr', sid: scr.dataset.scr } : tab ? { k: 'tab', i: +tab.dataset.tab } : b ? { k: 'blk', u: b.dataset.u } : null;
  press = { src, x: e.clientX, y: e.clientY, id: e.pointerId, run: !!run, phone: !!t.closest('#phone'), touch: e.pointerType === 'touch' };
  if (src && press.touch) press.timer = setTimeout(() => { if (press?.src) begin(press.x, press.y); }, 260);
});
document.addEventListener('pointermove', e => {
  if (drag) return e.pointerId === drag.id && track(e.clientX, e.clientY);
  if (!press || e.pointerId !== press.id) return;
  if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > (press.touch ? 10 : 5)) { if (press.touch) { clearTimeout(press.timer); press = null; } else if (press.src) { begin(press.x, press.y); track(e.clientX, e.clientY); } }
});
document.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, { passive: false });
document.addEventListener('pointerup', e => {
  if (press) clearTimeout(press.timer);
  if (drag) { track(e.clientX, e.clientY); drop(); }
  else if (press?.phone && mode === 'build') { const s = press.src; press.run ? pick({ k: 'run' }) : pick(s ? s.k === 'tab' ? { k: 'tab', i: s.i } : { k: 'blk', u: s.u } : { k: 'scr' }); }
  press = null;
});
document.addEventListener('pointercancel', () => { if (press) clearTimeout(press.timer); press = null; if (drag) stopDrag(); });
document.addEventListener('contextmenu', e => { if (drag) e.preventDefault(); });
function begin(x, y) {
  const s = press.src; drag = { ...s, id: press.id }; document.body.classList.add('dragging');
  const b = s.k === 'blk' ? blk(s.u) : s.k === 'part' ? { t: s.t, v: 0, w: B[s.t].half && s.t !== 'race' ? 'half' : '' } : null;
  if (b) { drag.b = b; drag.pin = !!B[b.t].pin; const w = b.w === 'half' ? 179 : 370; ghost.innerHTML = `<div class="skin" style="width:${w}px;background:none;transform:scale(${scale});transform-origin:0 0"><div class="blk ${b.w || ''}">${inner(b)}</div></div>`; drag.ox = w * scale / 2; drag.oy = 28; }
  else { const n = s.k === 'scr' ? S(s.sid).name : doc.tabs[s.i].label; ghost.innerHTML = `<div class="pill">${I(s.k === 'scr' ? ICON[S(s.sid).kind] : doc.tabs[s.i].icon)}${esc(n)}</div>`; drag.ox = 40; drag.oy = 22; }
  document.body.append(ghost);
  if (s.k === 'blk') { const el = $(`#views [data-u="${s.u}"]`); drag.h = el.offsetHeight; el.classList.add('lift'); }
  if (s.k === 'tab') $(`#tabbar [data-tab="${s.i}"]`).classList.add('lift');
  track(x, y);
}
const ph = document.createElement('div');
const place = (box, items, before) => { const n = before || null; if (ph.parentElement !== box || ph.nextElementSibling !== n) box.insertBefore(ph, n); };
function track(x, y) {
  ghost.style.transform = `translate(${x - drag.ox}px,${y - drag.oy}px) rotate(-1.5deg)`;
  const pr = $('#phone').getBoundingClientRect(), over = inside(pr, x, y), tb = $('#tabbar .tb')?.getBoundingClientRect(); drag.to = null; $$('.tgt').forEach(t => t.classList.remove('tgt'));
  let say = '';
  if (drag.b) {
    if (over && drag.pin) { ph.className = 'ph'; ph.style.height = ''; const box = $('#views .pins'); if (ph.parentElement !== box) box.append(ph); drag.to = { pin: 1 }; }
    else if (over) {
      const box = $('#views .blocks'), items = $$(':scope>.blk:not(.lift)', box), half = drag.b.w === 'half';
      const bef = items.find(el => { const r = el.getBoundingClientRect(); return y < r.top || (el.classList.contains('half') ? y < r.bottom && x < r.left + r.width / 2 : y < r.top + r.height / 2); }) || $('.empty', box);
      ph.className = 'ph' + (half ? ' half' : ''); ph.style.height = Math.min(drag.h || 84, 150) + 'px'; place(box, items, bef); drag.to = { before: bef.dataset.u || null };
      const bd = $('#views .bd'); if (y < pr.top + 130 * scale) bd.scrollTop -= 9; if (y > pr.bottom - 130 * scale) bd.scrollTop += 9;
    } else { ph.remove(); say = drag.k === 'blk' ? 'Let go to remove it' : 'Drop it on the phone'; }
  } else {
    const live = !$('#tabbar').classList.contains('off'), run = $('#tabbar .ra'), rr = run?.getBoundingClientRect();
    if (live && tb && inside(tb, x, y, 14)) {
      const box = $('#tabbar .tb'), items = $$('[data-tab]:not(.lift)', box), bef = items.find(el => { const r = el.getBoundingClientRect(); return x < r.left + r.width / 2; });
      if (drag.k === 'tab' || (doc.tabs.length < 5 && !isTab(drag.sid))) { ph.className = 'ph'; ph.style.height = ''; place(box, items, bef); }
      drag.to = { tab: bef ? +bef.dataset.tab : doc.tabs.length };
      say = drag.k === 'scr' ? 'Add as a tab' : '';
    } else {
      ph.remove();
      if (drag.k === 'scr' && live && rr && inside(rr, x, y, 6)) { run.classList.add('tgt'); drag.to = { run: 1 }; say = 'Run opens this'; }
      else if (drag.k === 'scr' && over) { const el = $$('#views .blk').find(b => inside(b.getBoundingClientRect(), x, y)), b = el && blk(el.dataset.u); if (b && B[b.t].spots) { el.classList.add('tgt'); drag.to = { link: b.u }; say = `${Object.values(B[b.t].spots)[0]} opens ${S(drag.sid).name}`; } }
      else if (drag.k === 'tab') say = 'Let go to remove this tab';
    }
  }
  ghost.classList.toggle('out', !drag.to); $('#tip').textContent = say || TIP;
}
const TIP = 'Drag to rearrange. Drag off the phone to remove.';
function stopDrag() { drag = null; ghost.remove(); ph.remove(); document.body.classList.remove('dragging'); justDragged = true; setTimeout(() => { justDragged = false; }, 60); draw(); }
function drop() {
  const d = drag, t = d.to; stopDrag();
  if (d.k === 'part' && t) { const l = S(cur).blocks, i = t.before ? l.findIndex(b => b.u === t.before) : l.length; addBlk(d.t, i); }
  else if (d.k === 'blk' && !t) removeBlk(d.u);
  else if (d.k === 'blk' && !t.pin) commit(() => { const l = S(cur).blocks, b = l.splice(l.findIndex(x => x.u === d.u), 1)[0], i = t.before ? l.findIndex(x => x.u === t.before) : l.length; l.splice(i, 0, b); sel = { k: 'blk', u: d.u }; });
  else if (d.k === 'tab') { if (!t) { commit(() => { doc.tabs.splice(d.i, 1); sel = null; }); toast('Tab removed', 1); } else commit(() => { const [m] = doc.tabs.splice(d.i, 1), i = t.tab > d.i ? t.tab - 1 : t.tab; doc.tabs.splice(i, 0, m); sel = { k: 'tab', i }; }); }
  else if (d.k === 'scr' && t) {
    if ('tab' in t) addTab(d.sid, t.tab);
    else if (t.run) { commit(() => { doc.run.to = d.sid; sel = { k: 'run' }; }); toast(`Run now opens ${S(d.sid).name}`, 1); }
    else if (t.link) { const b = blk(t.link), k = Object.keys(B[b.t].spots)[0]; commit(() => { b.go = { ...b.go, [k]: d.sid }; sel = { k: 'blk', u: b.u }; }); toast(`${B[b.t].n} now opens ${S(d.sid).name}`, 1); }
  }
}

// ---------- frame ----------
let scale = 1, tt;
const fit = () => { const r = $('#stage').getBoundingClientRect(); if (!r.width) return; scale = Math.min(1, (r.width - 44) / 402, (r.height - 74) / 874); $('#hold').style.cssText = `width:${402 * scale}px;height:${874 * scale}px`; $('#phone').style.transform = `scale(${scale})`; };
function toast(t, un) { const el = $('#toast'); el.innerHTML = `<span>${esc(t)}</span>${un ? '<button>Undo</button>' : ''}`; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, 4500); }
$('#toast').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { step(undo, redo); $('#toast').hidden = true; } });
function draw() {
  root.dataset.phone = phoneDark ? 'dark' : 'light'; document.body.classList.toggle('building', mode === 'build'); document.body.classList.toggle('playing', mode === 'play');
  $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode)); $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length;
  $$('[data-ver]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ver === ver));
  $('#theme').innerHTML = I(phoneDark ? 'moon' : 'sparkle') + (phoneDark ? 'Dark' : 'Light');
  const f = mode === 'flows'; $('#flows').hidden = !f; for (const i of ['side', 'stage', 'insp']) $('#' + i).hidden = f;
  $('#tip').textContent = mode === 'build' ? TIP : 'Tap through it like the real app.';
  if (f) flows(); else if (mode === 'build') { side(); insp(); fit(); paintBuild(); } else { side(); fit(); if (!$('#views .view')) paintPlay(); }
}
function setMode(m, f) { mode = m; $('#views').innerHTML = ''; if (m === 'play') start(f); if (m === 'build') { act = null; P = START(); } draw(); }
$$('[data-mode]').forEach(b => b.addEventListener('click', () => { sel = null; setMode(b.dataset.mode); }));
$('#undo').innerHTML = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/></svg>'; $('#redo').innerHTML = $('#undo').innerHTML.replace('<path', '<path transform="matrix(-1 0 0 1 24 0)"');
$('#undo').onclick = () => step(undo, redo); $('#redo').onclick = () => step(redo, undo);
$('#theme').onclick = () => { phoneDark = !phoneDark; save(); draw(); };
$('#share').onclick = () => { $('#dlg-t').value = JSON.stringify(doc); $('#dlg').showModal(); };
$('#dlg-copy').onclick = async () => { const t = $('#dlg-t'); t.select(); try { await navigator.clipboard.writeText(t.value); toast('Layout copied'); $('#dlg').close(); } catch { toast('Press Command-C to copy the selected text'); } };
$('#dlg-load').onclick = () => { let d; try { d = JSON.parse($('#dlg-t').value); } catch {} if (d && SETS[d.v] && d.v !== ver) return toast(`That layout was made in V${d.v}. Switch to V${d.v} first, then load it.`); if (!valid(d)) return toast('That text is not a layout. Paste the whole text you copied.'); commit(() => { doc = clean(d); cur = doc.order[0]; sel = null; }); if (mode === 'play') setMode('play'); $('#dlg').close(); toast('Layout loaded', 1); };
$('#dlg-reset').onclick = () => { commit(() => { doc = fresh(); cur = 'today'; sel = null; }); if (mode === 'play') setMode('play'); $('#dlg').close(); toast('Back to the starting layout', 1); };
$('#dlg-x').onclick = () => $('#dlg').close();
$('.stat').innerHTML = '<span>9:41</span><svg viewBox="0 0 70 14" fill="currentColor"><rect y="8" width="3.200" height="5" rx="1"/><rect x="5" y="5.500" width="3.200" height="7.500" rx="1"/><rect x="10" y="3" width="3.200" height="10" rx="1"/><rect x="15" y=".5" width="3.200" height="12.500" rx="1"/><path d="M32 2.500c2.500 0 4.800 1 6.500 2.600l-1.400 1.500a7.300 7.300 0 0 0-10.200 0l-1.400-1.500A9.400 9.400 0 0 1 32 2.500zm0 4c1.400 0 2.700.5 3.700 1.500L32 12l-3.700-4c1-1 2.300-1.500 3.700-1.500z"/><rect x="45.500" y="1" width="20" height="11" rx="3.500" fill="none" stroke="currentColor" opacity=".5"/><rect x="47.200" y="2.700" width="16.600" height="7.600" rx="2"/><path d="M67 4.800c1.200.4 1.200 3 0 3.400z" opacity=".5"/></svg>';
// ---------- V1 and V2 ----------
const past = { 1: [[], []], 2: [[], []] };
function swapVer(n) {
  if (n === ver) return; if (drag) stopDrag(); save(); past[ver] = [undo, redo];
  const dark = phoneDark, at = cur, m = mode; useVer(n); try { localStorage.setItem('soxy-flow-ver', n); } catch {}
  cur = 'today'; sel = null; act = null; q = ''; grp = 'All'; doc = load(); phoneDark = dark; if (S(at)) cur = at; if (!S(cur)) cur = doc.order[0]; [undo, redo] = past[n]; save();
  $('#toast').hidden = true; P = START(); setMode(m); toast(n === 1 ? 'V1: the first version, with your changes to it' : 'V2: the twelve ideas are in');
}
$$('[data-ver]').forEach(b => b.addEventListener('click', () => swapVer(+b.dataset.ver)));
addEventListener('resize', fit);
doc = load(); draw();
}
