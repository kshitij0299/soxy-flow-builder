// V2 of the prototype. It starts from V1's components and screens and adds twelve ideas.
// Nothing here changes V1: blocks.js and screens.js stay as they were.
const SETS = { 1: { B, SCREENS, TABS, FLOWS, PRESETS, START, answer } };
{
// ---------- one training plan that every V2 component reads ----------
// Days count from Monday 28 December 2026 (day 0). Day 111 is race day, Sunday 18 April 2027.
const RACE = 111, MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = i => new Date(2026, 11, 28 + i), dn = i => DAYS[(i % 7 + 7) % 7], FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], full = i => FULL[i % 7];
const dm = i => `${date(i).getDate()} ${MON[date(i).getMonth()].slice(0, 3)}`, span = (a, b) => date(a).getMonth() === date(b).getMonth() ? `${date(a).getDate()} to ${date(b).getDate()} ${MON[date(b).getMonth()]}` : `${dm(a)} to ${dm(b)}`;
const S2 = { ...SESSIONS, easy: { ...SESSIONS.easy, why: 'Adds distance while your legs settle after a hard day.' }, race: { n: 'Race day', d: '42.2 km', p: 'Goal 5:20 /km', l: 'R', c: 'hard', i: 'flag', why: 'What the 16 weeks were for.' } };
const LONG = [19, 20.5, 22, 17, 23, 25, 27, 20, 28, 30, 31, 22, 32, 24, 16, 0], GROW = [1, 1.02, 1.05, 1, 1.05, 1.08, 1.1, 1, 1.1, 1.14, 1.16, 1.05, 1.16, 1, .85, .7], KM = { easy: 7.5, intervals: 9.5, tempo: 8.5 };
const LIGHT = [3, 7, 11], WEEK = ['rest', 'intervals', 'easy', 'tempo', 'strength', 'easy', 'long'], LAST = ['rest', 'easy', 'easy', 'rest', 'easy', 'rest', 'race'];
const base = i => { const w = Math.floor(i / 7), d = i % 7; return w > 14 ? LAST[d] : LIGHT.includes(w) && d === 3 ? 'easy' : WEEK[d]; };
const at = (P, i, dr) => dr?.[i] ?? P.ov[i] ?? base(i), HARD = ['intervals', 'tempo', 'long', 'race'], RUNS = ['easy', 'intervals', 'tempo', 'long'];
const half = n => Math.round(n * 2) / 2;
// Kilometres for all 112 days. No long run goes more than 10% past the longest of the 30 days before it.
const kms = (P, dr) => { const out = []; for (let i = 0; i <= RACE; i++) { const s = at(P, i, dr), w = Math.floor(i / 7); let k = 0; if (P.skip[i]) k = 0; else if (s === 'race') k = 42.2; else if (s === 'long') { let best = i < 30 ? 18.2 : 0; for (let j = Math.max(0, i - 30); j < i; j++) best = Math.max(best, out[j]); k = Math.min(LONG[w], Math.max(12, Math.floor(best * 1.1 * 2) / 2)); } else if (KM[s]) k = half(KM[s] * GROW[w]); out.push(k); } return out; };
const sum = a => a.reduce((x, y) => x + y, 0), wk = (k, w) => Math.round(sum(k.slice(w * 7, w * 7 + 7)) * 10) / 10;
const NONE = () => ({ ov: {}, skip: {} }), PLAN = kms(NONE()), TOTAL = sum(PLAN);
const finish = (P, dr) => 229 + Math.max(0, Math.round((TOTAL - sum(kms(P, dr))) / 25));
const fmt = n => String(Math.round(n * 10) / 10);
const info = (s, k) => s === 'rest' ? 'No training' : s === 'strength' ? '35 min · Legs and core' : s === 'race' ? '42.2 km · Goal 5:20 /km' : `${fmt(k)} km · ${s === 'intervals' ? '5 × 4 min at 4:45' : s === 'tempo' ? '25 min at 5:05' : S2[s].p}`;
const dot2 = s => `<span class="sdot s-${S2[s].c}">${S2[s].l}</span>`;
const today = P => P.legs === 'Sore' ? 'rest' : at(P, P.day), sel = P => P.at ?? P.day, ses = P => P.at == null ? today(P) : at(P, P.at), runSes = P => RUNS.includes(ses(P)) ? ses(P) : 'easy';
const ready = P => P.day > 30 && !P.legs ? [84, 'Rested, so start easy', 'Sixteen days off. Your legs are fresh but not used to hard work.', 'Easy'] : P.day === 2 ? READY[P.legs] : { ...READY, '': [79, 'Ready to train', 'Your legs have had two calmer days.', ''] }[P.legs];

// Hard days back to back are the one thing Soxy argues about.
const clash = (P, dr, w) => { for (let i = Math.max(P.day - 1, w * 7 - 1); i < w * 7 + 7 && i < RACE; i++) { if (i < 0) continue; const a = at(P, i, dr), b = at(P, i + 1, dr); if (HARD.includes(a) && HARD.includes(b)) return [i, i + 1]; } return null; };
const swapIn = (P, i, j) => { const d = { ...P.draft }, a = at(P, i, d), b = at(P, j, d); d[i] = b; d[j] = a; return d; };
const fixFor = (P, w) => { const c = clash(P, P.draft, w); if (!c) return null; const m = at(P, c[1], P.draft) === 'long' ? c[0] : c[1], tries = []; for (let j = Math.max(P.day, w * 7); j < w * 7 + 7; j++) if (j !== m && m >= P.day && !['long', 'race'].includes(at(P, j, P.draft))) tries.push(j); const j = tries.sort((x, y) => Math.abs(x - m) - Math.abs(y - m)).find(j => !clash(P, swapIn(P, m, j), w)); return { c, m, j }; };
const trim = (P, d) => { const o = Object.fromEntries(Object.entries(d || {}).filter(([i, s]) => at(P, +i) !== s)); return Object.keys(o).length ? o : null; };

// The three changes Soxy can offer, each worked out from the plan as it stands.
const suggest = P => ({ 3: 'strength', 4: 'tempo' });
const offDraft = P => { const d = {}, { a, b, run } = P.off, e = b ?? a; if (run !== 'full') for (let i = a; i <= e; i++) { const s = at(P, i); d[i] = run === 'none' || !RUNS.includes(s) ? 'rest' : 'easy'; } if (run === 'none' && (P.offWhy === 'Ill' || e - a > 2)) for (let i = e + 1; i < e + 4; i++) if (HARD.includes(at(P, i)) && i < RACE) d[i] = 'easy'; return trim(P, d); };
const BACK = P => { if (P.day >= 31) return P; return { ...P, day: 31, pw: 5, skip: Object.fromEntries(Array.from({ length: 16 }, (_, i) => [15 + i, 1])) }; };
const easeDraft = P => { const d = {}; for (let i = 31; i < 41; i++) if (HARD.includes(at(P, i))) d[i] = 'easy'; return trim(P, d); };

const later = (P, i) => i >= P.day;
const acts = {
  at: (P, i) => { P.at = i === '' ? null : +i; P.ex = {}; },
  week: (P, w) => { P.pw = +w; P.pick = null; if (P.draft) { P.draft = null; return 'The move you had not saved was dropped.'; } },
  pick: (P, i) => { P.pick = P.pick === +i ? null : +i; },
  swap: (P, v) => { const [i, j] = v.split(':').map(Number); P.pick = null; if (later(P, i) && later(P, j) && i !== j) P.draft = trim(P, swapIn(P, i, j)); },
  save: P => { Object.assign(P.ov, P.draft); P.draft = null; P.pick = null; return 'Week saved'; },
  drop: P => { P.draft = null; P.pick = null; },
  apply: (P, k) => { const d = k === '0' ? trim(P, suggest(P)) : k === '1' ? offDraft(P) : easeDraft(P); if (k === '1' && d) P.offs = [...P.offs, { a: P.off.a, b: P.off.b ?? P.off.a, why: P.offWhy, was: { ...P.ov } }]; if (d) { P.pw = Math.floor(Math.min(...Object.keys(d).map(Number)) / 7) + 1; Object.assign(P.ov, d); } P.draft = null; return d ? 'Your plan is updated' : ''; },
  why: (P, w) => { P.offWhy = w; P.off = w === 'Ill' ? { a: P.day, b: P.day + 2, run: 'none' } : { a: P.day + 9, b: P.day + 13, run: 'easy' }; },
  cal: (P, i) => { i = +i; const o = P.off; if (o.b != null || i < o.a) P.off = { ...o, a: i, b: null }; else P.off = { ...o, b: i }; },
  offRun: (P, r) => { P.off = { ...P.off, run: r }; },
  unoff: P => { const o = P.offs.at(-1); P.ov = o.was; P.offs = P.offs.slice(0, -1); return 'Time off removed. Your plan is back as it was.'; },
  miss: (P, k) => { P.missPick = k; },
  fixMiss: P => { const i = P.missDay ?? 3; if (P.missPick === 'today') P.ov[P.day] = at(P, i); if (P.missPick === 'tomorrow') P.ov[P.day + 1] = at(P, i); P.pw = 1; return P.missPick === 'drop' ? 'Left out. The rest of your week stays the same.' : 'Your week is updated'; },
  back: (P, k) => { P.backPick = k; },
  skipStep: P => { const n = stepNow(P); if (n) P.t = Math.min(runLen(P), n.end); },
  ex: (P, i) => { P.ex = { ...P.ex, [i]: !P.ex[i] }; },
  sesDone: P => { P.exDone = { ...P.exDone, [sel(P)]: 1 }; return 'Strength done'; },
  habit: (P, v) => { P.hab = [...P.hab, v]; },
  page: (P, n) => { P.rv = Math.min(3, Math.max(0, P.rv + +n)); },
  toPlan: P => { P.pw = 1; P.rv = 0; },
};

// ---------- the steps inside each run ----------
const REP = Array.from({ length: 5 }, (_, i) => [['Fast', 240, 285, '4:45 /km', `${i + 1} of 5`], ...(i < 4 ? [['Jog', 180, 400, 'As slow as you like', '']] : [])]).flat();
const SEQ = {
  easy: [['Start gently', 300, 366, 'Slower than 6:20 /km', ''], ['Easy, you can talk', 2100, 366, '6:00 to 6:20 /km', ''], ['Ease off', 300, 366, 'No target', '']],
  intervals: [['Warm up', 720, 370, 'Easy, no target', ''], ...REP, ['Cool down', 600, 380, 'Easy, no target', '']],
  tempo: [['Warm up', 720, 370, 'Easy, no target', ''], ['Comfortably hard', 1500, 305, '5:05 /km', ''], ['Cool down', 600, 380, 'Easy, no target', '']],
  long: [['Easy', 6080, 380, '6:10 to 6:30 /km', ''], ['Race pace', 960, 320, '5:20 /km', '']],
};
const runLen = P => sum(SEQ[runSes(P)].map(s => s[1])) + 45;
const stepNow = P => { let t = 0; const q = SEQ[runSes(P)]; for (let i = 0; i < q.length; i++) { if (P.t < t + q[i][1]) return { i, s: q[i], next: q[i + 1], left: t + q[i][1] - P.t, end: t + q[i][1], n: q.length }; t += q[i][1]; } return null; };
const dist = P => { let t = P.t, d = 0; for (const s of SEQ[runSes(P)]) { const x = Math.min(t, s[1]); d += x / s[2]; t -= x; if (t <= 0) break; } return d + Math.max(0, t) / 380; };
const ran = P => { const q = { ...P, t: runLen(P) }; return P.t && P.run === '' && P.t < runLen(P) ? { km: dist(P), t: P.t } : { km: dist(q), t: q.t }; };
const LIST = {
  easy: [[0, ['Start gently', '5 min', 'Slower than 6:20 /km']], [0, ['Easy, you can talk', '35 min', '6:00 to 6:20 /km']], [0, ['Ease off', '5 min', 'No target']]],
  intervals: [[0, ['Warm up', '12 min', 'Easy, no target']], [5, ['Fast', '4 min', '4:45 /km'], ['Jog', '3 min', 'As slow as you like']], [0, ['Cool down', '10 min', 'Easy, no target']]],
  tempo: [[0, ['Warm up', '12 min', 'Easy, no target']], [0, ['Comfortably hard', '25 min', '5:05 /km']], [0, ['Cool down', '10 min', 'Easy, no target']]],
  long: k => [[0, ['Easy', `${fmt(k - 3)} km`, '6:10 to 6:30 /km']], [0, ['Race pace', '3 km', '5:20 /km']]],
  race: () => [[0, ['The whole thing', '42.2 km', '5:20 /km']]],
};
const EX = [['Calf raises', '3 × 12', 'For a softer landing'], ['Split squats', '3 × 8 each leg', 'For your knees and hips'], ['Single-leg bridge', '3 × 10 each leg', 'For your drive forward'], ['Side plank', '3 × 30 seconds', 'Keeps your hips level late in a run']];
const FEELS = { easy: 'You can hold a conversation the whole way', intervals: 'A few words at a time by the last one', tempo: 'Short sentences only', long: 'Easy enough to talk until the last 3 km', strength: 'Two more reps left in you each time', rest: 'Boring. That is the point.', race: 'Easier than you want for the first half' };

// ---------- small parts ----------
const was = (a, b) => `<span class="z-was"><s>${a}</s>${I('next')}<b>${b}</b></span>`;
const pickRow = (doo, val, cur, t, s, tag) => `<button class="row z-opt" data-do="${doo}:${val}" aria-pressed="${cur === val}"><span class="rt"><b>${t}</b><em>${s}</em>${tag ? `<span class="tag good">${tag}</span>` : ''}</span><span class="z-rad"></span></button>`;
const says = (t, more = '') => `<div class="card"><div class="z-say">${soxy}<p>${t}</p></div>${more}</div>`;
const doBtn = (t, d, c = '') => `<button class="btn ${c}" data-do="${d}">${t}</button>`;
const eff = (k, n) => `<span class="z-eff ${k}">${k === 'up' ? I('up') : k === 'dn' ? I('down') : ''}${n}</span>`;

// What a change does, before anything is saved.
const effect = (P, d, title, why, k) => {
  if (!d) return card(`<h2>${title}</h2><p>Nothing in your plan would change.</p>`) ;
  const k0 = kms(P), k1 = kms(P, d), ids = Object.keys(d).map(Number).sort((a, b) => a - b), extra = []; for (let i = P.day; i < RACE; i++) if (!(i in d) && k0[i] !== k1[i]) extra.push(i);
  const weeks = [...new Set([...ids, ...extra.slice(0, 1)].map(i => Math.floor(i / 7)))], lastX = extra.at(-1);
  const r = i => `<div class="row"><span class="dy">${dn(i)}<em>${date(i).getDate()}</em></span><span class="rt">${at(P, i) === at(P, i, d) ? `<b>${S2[at(P, i)].n}</b>` : was(S2[at(P, i)].n, S2[at(P, i, d)].n)}</span><span class="rv">${k0[i] === k1[i] || !k1[i] ? '' : `${fmt(k1[i])} km`}</span></div>`;
  return weeks.map(w => { const a = wk(k0, w), b = wk(k1, w); return `<h3 class="sec z-sec"><span>Week ${w + 1}</span>${a === b ? `<em>${fmt(a)} km, no change</em>` : `<em>${was(fmt(a), fmt(b) + ' km')}</em>`}</h3><div class="list">${[...ids, ...extra.slice(0, 1)].filter(i => Math.floor(i / 7) === w).map(r).join('')}</div>`; }).join('')
    + `<div class="z-gap"></div>` + list([row({ i: 'flag', col: 'or', t: 'Likely finish', s: finish(P, d) === finish(P) ? 'No real difference to your race' : 'You still have time to win it back', v: finish(P, d) === finish(P) ? `About ${hms(finish(P))}` : was(hms(finish(P)), hms(finish(P, d))) }), extra.length ? row({ i: 'shield', col: 'str', t: 'Long runs stay inside your limit', s: `No jump over 10%. Back on plan by week ${Math.min(16, Math.floor(lastX / 7) + 2)}` }) : row({ i: 'shield', col: 'str', t: 'Long runs stay as planned', s: 'Still inside your limit' })])
    + `<div class="z-gap"></div>` + says(why);
};
const LEG = { '': ['Not answered yet', 'no', 'Tell me'], Fresh: ['You said fresh', 'up', 'Lifts it'], Fine: ['You said fine', 'no', 'No change'], Heavy: ['You said heavy', 'dn', 'Lowers it a lot'], Sore: ['You said sore', 'dn', 'Lowers it a lot'] };

const NEW = {
  // 1. Move a run
  weekEdit: { n: 'Week you can rearrange', g: 'Training plan', idea: 'Drag a session by its handle to another day, or tap the handle and pick a day. Soxy speaks up when two hard days touch. Nothing changes until you save.', go: { row: 'session' }, spots: { row: 'Tap a day' },
    r: ({ P }) => { const w = P.pw - 1, k = kms(P, P.draft), D = P.draft, f = D && fixFor(P, w), lo = w * 7, changed = D && Object.keys(D).map(Number).find(i => HARD.includes(D[i])) ;
      const rows = Array.from({ length: 7 }, (_, n) => { const i = lo + n, s = at(P, i, D), gone = i < P.day, off = P.offs.find(o => i >= o.a && i <= o.b), can = !gone && s !== 'race', pick = P.pick != null;
        return `<div class="row ${gone ? 'past' : ''} ${D && i in D ? 'z-new' : ''}" data-day="${i}" data-do="at:${i}" data-go="row" role="button" tabindex="0"><span class="dy">${dn(i)}<em>${date(i).getDate()}</em></span><span class="rt"><b>${S2[s].n}</b><em>${P.skip[i] ? 'Missed' : P.exDone[i] ? 'Done' : off ? (off.why === 'Ill' ? 'Ill' : 'Away') + (k[i] ? ` · ${fmt(k[i])} km` : '') : (i === P.day ? "Today · " : "") + info(s, k[i]).replace(" /km", "")}</em></span>${pick && can && P.pick !== i ? `<button class="z-here" data-do="swap:${P.pick}:${i}">Swap here</button>` : `${dot2(s)}${can ? `<button class="z-grip" data-grip="${i}" aria-pressed="${P.pick === i}" aria-label="Move ${S2[s].n}, ${full(i)}"><i></i></button>` : '<span class="z-grip"></span>'}`}</div>`; });
      const say = !D ? '' : f ? says(`${S2[at(P, f.c[0], D)].n} on ${full(f.c[0])} sits right before ${full(f.c[1])}’s ${S2[at(P, f.c[1], D)].n.toLowerCase()}. ${f.j != null ? `${full(f.j)} is safer.` : 'I would keep a calmer day between them.'}`, `${f.j != null ? doBtn(`Use ${full(f.j)}`, `swap:${f.m}:${f.j}`) : ''}<div class="two">${doBtn('Undo', 'drop', 'soft')}${doBtn(f.j != null ? 'Save anyway' : 'Save week', 'save', 'soft')}</div>`) : says(changed != null ? `Good. ${S2[D[changed]].n} on ${full(changed)} still leaves a calm day on each side.` : 'Good. Your hard days still have calm days around them.', `<div class="two">${doBtn('Undo', 'drop', 'soft')}${doBtn('Save week', 'save')}</div>`);
      return `<h3 class="sec z-sec"><span>Week ${P.pw}</span><em>${span(lo, lo + 6)} · ${fmt(wk(k, w))} km</em></h3><div class="list z-week">${rows.join('')}</div>${P.pick != null ? '<p class="foot">Pick the day to swap with, or tap the handle again to stop.</p>' : D ? '' : '<p class="foot">Hold a handle and drag to move a session.</p>'}${say ? `<div class="z-gap"></div>${say}` : ''}`; } },
  missed: { n: 'Missed a session', g: 'Training plan', idea: 'A missed session gets three choices and no guilt: do it today, do it tomorrow or let it go.', go: { ok: 'plan' }, spots: { ok: 'Tap Update my week' },
    r: ({ P }) => `<p class="body z-in">Thursday’s tempo did not happen. That is fine. What would you like to do with it?</p><div class="list">${pickRow('miss', 'today', P.missPick, 'Do it today', 'Instead of strength. Saturday stays easy.', 'Soxy suggests this')}${pickRow('miss', 'tomorrow', P.missPick, 'Do it tomorrow', 'Right before Sunday’s long run, so expect heavy legs')}${pickRow('miss', 'drop', P.missPick, 'Let it go', 'One missed run will not change your race')}</div><div class="z-gap"></div><button class="btn" data-do="fixMiss" data-go="ok">Update my week</button>` },
  // 2. Time off
  adjust: { n: 'Adjust your plan', g: 'Training plan', idea: 'One place for real life: away, ill, or a new goal. Time off you have set can be removed again.', go: { off: 'away', goal: 'goal' }, spots: { off: 'Tap Away or Ill', goal: 'Tap Change my goal' },
    r: ({ P }) => { const o = P.offs.at(-1); return list([...(o ? [`<div class="row"><span class="ri" style="background:var(--str)">${I('check')}</span><span class="rt"><b>${o.why === 'Ill' ? 'Ill' : 'Away'} ${span(o.a, o.b)}</b><em>Your plan is built around it</em></span><button class="z-txt" data-do="unoff">Remove</button></div>`] : []), ...[['calendar', 'easy', 'Away or busy', 'Pick the dates and how much to run', 'Away'], ['bandage', 'or', 'Ill or injured', 'Stop now, and come back slowly', 'Ill']].map(x => `<div class="row" data-do="why:${x[4]}" data-go="off" role="button" tabindex="0"><span class="ri" style="background:var(--${x[1]})">${I(x[0])}</span><span class="rt"><b>${x[2]}</b><em>${x[3]}</em></span>${chev}</div>`), row({ i: 'flag', col: 'gray', t: 'Change my goal', go: 'goal' })], 'Life gets in the way?'); } },
  awayForm: { n: 'Dates and how much to run', g: 'Training plan', idea: 'Two taps on a calendar, then how much she wants to run while away. Being ill offers different choices.',
    r: ({ P }) => { const o = P.off, e = o.b ?? o.a, ill = P.offWhy === 'Ill', st = Math.floor(P.day / 7) * 7; return seg2('why', [['Away', 'Away'], ['Ill', 'Ill or injured']], P.offWhy) + '<div class="z-gap"></div>' + card(`<div class="hd">${lab(o.b == null ? `From ${full(o.a)} ${dm(o.a)}` : `${full(o.a)} to ${full(e)}`, 'calendar')}<span class="sub">${o.b == null ? 'Tap the last day' : `${e - o.a + 1} ${e === o.a ? 'day' : 'days'}`}</span></div><div class="z-cal">${DAYS.map(d => `<b>${d[0]}</b>`).join('')}${Array.from({ length: 35 }, (_, n) => { const i = st + n; return `<button data-do="cal:${i}" aria-label="${full(i)} ${dm(i)}" aria-pressed="${i >= o.a && i <= e}" class="${i === o.a ? 'a' : ''} ${i === e ? 'z' : ''}" ${i < P.day ? 'disabled' : ''}>${date(i).getDate() === 1 ? `<em>${MON[date(i).getMonth()].slice(0, 3)}</em>` : ''}${date(i).getDate()}</button>`; }).join('')}</div>`) + `<h3 class="sec">How much do you want to run?</h3><div class="list">${ill ? pickRow('offRun', 'none', o.run, 'Nothing until I am better', 'Two or three easy days first when you return', 'Soxy suggests this') + pickRow('offRun', 'easy', o.run, 'Easy runs if I feel up to it', 'Never with a fever or a chesty cough') : pickRow('offRun', 'full', o.run, 'My full plan', 'You can still move days around') + pickRow('offRun', 'easy', o.run, 'Easy runs only', 'Keeps your legs moving, no targets', 'Soxy suggests this') + pickRow('offRun', 'none', o.run, 'No running', 'I will ease you back in after')}</div>`; } },
  // 3. What a change does
  preview: { n: 'What a change does', g: 'Training plan', v: ['Soxy’s suggestion', 'Time off', 'Coming back'], idea: 'Before and after for every day that moves, the week’s distance and the likely finish. Shown before anything is saved.', go: { yes: 'plan', no: '@back' }, spots: { yes: 'Tap Make the change', no: 'Tap Keep my plan' },
    r: ({ P, v }) => { const Q = v === 2 ? BACK(P) : P, d = [trim(P, suggest(P)), offDraft(P), easeDraft(Q)][v]; return effect(Q, d, ['Already done', 'Your full plan stays', 'Nothing to ease'][v], [`Strength on Thursday gives your legs two calmer days. Saturday stays easy, so you reach Sunday’s long run fresh.`, P.offWhy === 'Ill' ? 'Rest comes first. Fitness hardly moves in a few days, and rushing back is what costs weeks.' : P.off.run === 'none' ? 'Enjoy it. The first days back are easy on purpose.' : 'Easy runs hold your fitness. You will not lose anything you can feel.', 'Ten easy days, then you rejoin the plan. The long run grows from what you have really run lately, not from the calendar.'][v]) + `<div class="z-gap"></div>` + (d ? `<button class="btn" data-do="apply:${v}" data-go="yes">Make the change</button><button class="btn plain" data-go="no">${v === 1 ? 'Go back' : 'Keep my plan'}</button>` : `<button class="btn" data-go="yes">See my plan</button>`); } },
  // 4. The current step
  liveStep: { n: 'Current step', g: 'During a run', live: 1, v: ['Follows the run', 'Intervals, fast 2 of 5'], idea: 'The step you are on, time left and what is next, big enough to read while moving. Soxy also says each change in the headphones.',
    r: c => { const P = c.v ? { ...c.P, at: 1, t: 1284 } : c.P, n = stepNow(P), q = SEQ[runSes(P)]; if (!n) return card(`<div class="hd">${lab('Session complete', 'check', 'good')}</div><h2>All steps done</h2><p class="sub">Keep going if you like. Soxy is still recording.</p>`); const pct = (1 - n.left / n.s[1]) * 100;
      return card(`<div class="hd"><b>${n.s[0]}${n.s[4] ? `, ${n.s[4]}` : ''}</b><span class="sub">Step ${n.i + 1} of ${n.n}</span></div><div class="z-step"><strong>${mmss(n.left)}</strong><span><b>${n.s[3]}</b><em>${n.next ? `Next: ${n.next[0].toLowerCase()}, ${n.next[1] % 60 ? mmss(n.next[1]) : n.next[1] / 60 + ' min'}` : 'Last step'}</em></span></div><div class="z-segs">${q.map((s, i) => `<i style="flex:${Math.max(120, s[1])}"><u style="width:${i < n.i ? 100 : i === n.i ? pct : 0}%"></u></i>`).join('')}</div>${n.next ? '<button class="z-skip" data-do="skipStep">Skip this step</button>' : ''}`, { c: 'z-live' }); } },
  // 5. The first two weeks
  learning: { n: 'Learning your stride', g: 'Form report', v: ['On the home screen', 'After a run', 'Your normal is ready'], idea: 'An honest empty state. Soxy needs six runs before it can say what is normal, so it shows what works now and what opens when.', go: { tap: 'earlyReport' }, spots: { tap: 'Tap the card' },
    r: ({ v }) => { const n = v ? 4 : 3; if (v === 2) return `<div class="done"><span>${I('check')}</span><h2>I know your stride now</h2><p>Six runs in. From here I compare you with you, and nobody else.</p></div>` + list([mrow('Cadence', 'Your normal on easy runs', '168–174', 'spm'), mrow('Ground contact', 'Your normal on easy runs', '240–250', 'ms'), mrow('Landing', 'Mostly heel, steady', '14', '°')], 'Your normal') + '<div class="z-gap"></div>' + says('If any of these drift for a few runs in a row, I will tell you before it hurts.');
      const li = (ok, t, s) => `<div class="z-li ${ok ? 'ok' : ''}">${I(ok ? 'check' : 'lock')}<span>${t}</span><em>${s}</em></div>`;
      return card(`<div class="hd">${lab(v ? 'Run 4 saved' : 'Learning your stride', 'foot')}${v ? '' : chev}</div><h2>${6 - n} more runs until I know your normal</h2><div class="z-six" role="img" aria-label="${n} of 6 runs">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>${li(1, 'Pace, distance and cadence', 'Ready')}${li(0, 'Your normal form', 'Run 6')}${li(0, 'Alerts when form shifts', 'Run 10')}`, v ? {} : { go: 'tap' }); } },
  // 6. Behind the score
  behind: { n: 'What is behind the score', g: 'Recovery', idea: 'The four things that made the score, each against what is usual for her, and which way it pushed.', go: { form: 'formShift' }, spots: { form: 'Tap Form' },
    r: ({ P }) => { const L = LEG[P.legs], calm = P.day !== 2; const x = (t, val, usual, k, n, go) => `<div class="row" ${go ? 'data-go="form" role="button" tabindex="0"' : ''}><span class="rt"><b>${t}</b><em>${val}${usual ? ` · usual ${usual}` : ''}</em></span>${eff(k, n)}${go ? chev : ''}</div>`;
      return list([x('Your legs', L[0], '', L[1], L[2]), x('Since your last hard run', P.day > 30 ? '16 days' : calm ? '3 days' : '1 day', '2 days', calm ? 'up' : 'dn', calm ? 'Lifts it' : 'Lowers it'), x('Training load', '312', '260 to 340', 'no', 'No change'), x('Form on your last run', '258 ms contact', '240 to 250', 'dn', 'Lowers it a little', 1)], `What is behind ${ready(P)[0]}`, 'Your own answer counts for more than any number here.'); } },
  // 7. The whole plan
  planChart: { n: 'Whole plan chart', g: 'Training plan', idea: 'All 16 weeks at once, so the climb, the lighter weeks and the taper make sense. Tap a week to open it below.',
    r: ({ P }) => { const k = kms(P), t = Array.from({ length: 16 }, (_, w) => wk(k, w)), w = P.pw - 1, m = Math.max(...t), lg = Math.max(...k.slice(w * 7, w * 7 + 7)), off = P.offs.find(o => o.a <= w * 7 + 6 && o.b >= w * 7);
      return card(`<div class="hd">${lab('16 weeks', 'chart')}<span class="tag ${off ? 'warn' : ''}">${off ? 'Time off' : w === 15 ? 'Race week' : w > 12 ? 'Winding down' : LIGHT.includes(w) ? 'Lighter week' : 'Building'}</span></div><div class="two"><div>${big(fmt(t[w]), 'km', 's')}<p class="sub">Week ${w + 1}</p></div><div>${big(fmt(lg), 'km', 's')}<p class="sub">${w === 15 ? 'Race' : 'Longest run'}</p></div></div><div class="z-bars">${t.map((x, i) => `<button data-do="week:${i + 1}" aria-pressed="${i === w}" aria-label="Week ${i + 1}, ${fmt(x)} kilometres"><i style="height:${x / m * 100}%"></i></button>`).join('')}</div><div class="ax"><span>28 Dec</span><span>Race, 18 Apr</span></div>`); } },
  // 8. A page for each session
  sesHead: { n: 'Session header', g: 'Training plan', v: ['For the day', 'Before a run'], idea: 'Every day opens its own page: easy, intervals, tempo, long, strength or rest.',
    r: ({ P, v }) => { const i = sel(P), s = v ? runSes(P) : ses(P); if (v) return `<div class="z-head"><div><h2>${S2[s].n}</h2><p>${info(s, s === ses(P) ? kms(P)[i] : KM[s])}</p></div>${dot2(s)}</div>`; return `<div class="z-head"><div><p class="sub">${i === P.day ? 'Today' : full(i)}, ${dm(i)}</p><h2>${S2[s].n}</h2><p>${P.at == null && P.legs === 'Heavy' && s === 'easy' ? '30 min · slower than 6:20 /km' : info(s, kms(P)[i] || 0)}</p></div>${dot2(s)}</div>`; } },
  stepList: { n: 'Steps, in order', g: 'Training plan', idea: 'Numbered steps with repeats grouped. Strength days list the exercises, ready to tick off.',
    r: ({ P }) => { const s = ses(P); if (s === 'rest') return says('No training today. A short walk is fine. The work you did this week sinks in now.'); if (s === 'strength') return list(EX.map((x, i) => `<div class="row"><span class="z-n">${i + 1}</span><span class="rt"><b>${x[0]}</b><em>${x[1]} · ${x[2]}</em></span><button class="ck" role="checkbox" aria-checked="${!!P.ex[i]}" aria-label="${x[0]}" data-do="ex:${i}">${P.ex[i] ? I('check') : ''}</button></div>`), 'Four exercises');
      const g = LIST[s], L = typeof g === 'function' ? g(kms(P)[sel(P)] || 19) : g; return `<h3 class="sec">Steps</h3><div class="list">${L.map((x, i) => `<div class="z-grp ${x[0] ? 'rep' : ''}">${x[0] ? `<p class="z-rep">Repeat ${x[0]} times</p>` : ''}<div class="z-gi"><span class="z-n">${i + 1}</span><div>${x.slice(1).map(y => `<div class="z-s"><span class="rt"><b>${y[0]}</b><em>${y[2]}</em></span><span class="rv">${y[1]}</span></div>`).join('')}</div></div></div>`).join('')}</div>`; } },
  warm: { n: 'Warm-up moves', g: 'Training plan', idea: 'Three moves chosen from her form report and past injuries, before the first step.',
    r: ({ P }) => RUNS.includes(ses(P)) ? list([['Calf raises', '15 slow ones', 'Your feet are staying down longer lately'], ['Leg swings', '10 each side', 'Loosens the hips'], ['Shin lifts', '15, heels down', 'Because of last spring’s shin splints']].map(x => row({ t: x[0], s: x[2], v: x[1] })), 'Before you start, 3 minutes') : '' },
  whereRun: { n: 'Outdoors or treadmill', g: 'During a run', idea: 'Soxy measures from the foot, so treadmill pace is right too. Worth saying out loud.',
    r: ({ P }) => RUNS.includes(ses(P)) ? `<h3 class="sec">Where are you running?</h3>${seg('place', ['Outdoors', 'Treadmill'], P.place)}<p class="foot">${P.place === 'Treadmill' ? 'Pace comes from your foot, not the belt, so it stays right indoors.' : 'Pace comes from your foot. GPS only draws the route.'}</p>` : '' },
  startSes: { n: 'Session button', g: 'Training plan', pin: 1, idea: 'Changes with the day: start a run, finish strength, or see a run you have done.', go: { start: 'setup', report: 'report', done: '@back' }, spots: { start: 'Tap Start this run', report: 'Tap See your form report', done: 'Tap Done' },
    r: ({ P }) => { const s = ses(P), i = sel(P); return i < P.day && RUNS.includes(s) && !P.skip[i] ? btn('See your form report', 'report') : RUNS.includes(s) ? btn(i === P.day ? 'Start this run' : 'Run it today instead', 'start', '', 'play') : s === 'strength' && !P.exDone[i] ? `<button class="btn" data-do="sesDone" data-go="done">Mark as done</button>` : btn('Done', 'done', 'soft'); } },
  // 9. Soxy on every detail screen
  soxyBar: { n: 'Soxy on this screen', g: 'Soxy agent', pin: 1, txt: 1, v: ['Readiness', 'Form report', 'One metric', 'Fitness', 'Habits'], idea: 'Soxy opens with a line about what is on this screen. Tapping it asks the matching question, so nobody faces an empty chat.', go: { tap: 'soxy', mic: 'voice' }, spots: { tap: 'Tap the line', mic: 'Tap the microphone' },
    r: c => { const x = BAR[c.v], t = c.v === 0 ? (/Heavy|Sore/.test(c.P.legs) ? 'Your legs decided this one, not the numbers' : 'Yesterday’s intervals are the main reason') : x[0]; return `<div class="z-sox"><button data-ask="${x[1]}" data-go="tap">${soxy}<span>${esc(c.b.text) || (c.P.day !== 2 && c.v === 0 && !/Heavy|Sore/.test(c.P.legs) ? 'Two calmer days did their job' : t)}</span></button><button class="mic" data-go="mic" aria-label="Talk to Soxy">${I('mic')}</button></div>`; } },
  // 10. Week in review
  reviewCard: { n: 'Week in review card', g: 'Form report', idea: 'An invitation to look back at last week, shown at the start of a new one.', go: { tap: 'review' }, spots: { tap: 'Tap the card' }, r: () => card(`<div class="hd">${lab('Your week in review', 'sparkle')}${chev}</div><div class="lr"><div><h2>5 runs, 51.1 km</h2><p class="sub">21 to 27 December</p></div><div style="width:110px">${bars([0, 9.4, 7.4, 9, 0, 7.1, 18.2], { h: 48, hi: 6 })}</div></div>`, { go: 'tap' }) },
  review: { n: 'Week in review', g: 'Form report', idea: 'Four short pages: what you did, what got better, one thing to watch and what comes next.', go: { done: 'plan' }, spots: { done: 'Tap See this week' },
    r: ({ P }) => { const n = P.rv, k = kms(P), pg = [
      ['You did all five.', `${big('51.1', 'km', 'xl')}${bars([.3, 9.4, 7.4, 9, .3, 7.1, 18.2], { h: 150, hi: 6 })}<div class="z-d7">${DAYS.map(d => `<span>${d[0]}</span>`).join('')}</div>`, 'Sunday’s 18.2 km was your longest run in a month.'],
      ['The same pace is getting easier.', `${big(148, 'bpm', 'xl')}${line([156, 155, 153, 154, 151, 150, 148], { w: 330, h: 150, col: 'str' })}<div class="ax"><span>October</span><span>Now</span></div>`, 'At 6:00 /km your heart beats 8 times less per minute than in October.'],
      ['One thing to watch.', `${big(255, 'ms', 'xl')}${line([244, 247, 243, 246, 246, 249, 251, 254, 255], { w: 330, h: 150, lo: 234, hi: 262, band: [240, 250] })}<div class="ax"><span>4 weeks ago</span><span>Sunday</span></div>`, 'Your feet stay on the ground a little longer than your normal 240 to 250. Nothing hurts, so quicker feet on easy days should fix it.'],
      ['Here is this week.', `${big(fmt(wk(k, 0)), 'km', 'xl')}${list(Array.from({ length: 7 }, (_, i) => i).filter(i => HARD.includes(at(P, i))).map(i => `<div class="row">${dot2(at(P, i))}<span class="rt"><b>${S2[at(P, i)].n}</b><em>${full(i)}</em></span><span class="rv">${fmt(k[i])} km</span></div>`))}`, 'Three days that matter. Everything else is easy.']][n];
      return `<div class="z-rev"><div class="sp" role="img" aria-label="Page ${n + 1} of 4">${[0, 1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><h2>${pg[0]}</h2><div class="z-mid">${pg[1]}</div><p>${pg[2]}</p><div class="${n ? 'two' : ''}">${n ? doBtn('Back', 'page:-1', 'soft') : ''}${n < 3 ? '<button class="btn" data-do="page:1" data-next>Next</button>' : '<button class="btn" data-do="toPlan" data-go="done">See this week</button>'}</div></div>`; } },
  // 11. What helps and what hurts
  habitAsk: { n: 'Quick yes or no', g: 'Soxy agent', idea: 'Three taps after a run in place of a diary. The answers build the picture of what changes her form.',
    r: ({ P }) => { const q = ['Did you sleep over 7 hours?', 'Were there hills today?', 'Did you wear the newer shoes?'], n = P.hab.length; return n > 2 ? card(`<p class="ok">${I('check')}Thanks. That is one more run to learn from.</p>`) : card(`<div class="hd"><b>${q[n]}</b><span class="sub">${n + 1} of 3</span></div><div class="two">${doBtn('No', 'habit:No', 'soft')}${doBtn('Yes', 'habit:Yes', 'soft')}</div>`); } },
  impacts: { n: 'What changes your form', g: 'Form report', v: ['Card', 'Full list'], idea: 'Links her answers to ground contact. It needs five runs with and five without before it says anything, and calls it a pattern, not proof.', go: { tap: 'impact' }, spots: { tap: 'Tap the card' },
    r: ({ v }) => { const X = [['Over 7 hours of sleep', -5, 'On 14 of 26 runs'], ['An easy day before', -3, 'On 11 of 26 runs'], ['Hills', 4, 'On 8 of 26 runs']], b = x => `<div class="z-imp"><div class="hd"><b>${x[0]}</b><span class="${x[1] < 0 ? 'g' : 'w'}">${Math.abs(x[1])} ms ${x[1] < 0 ? 'shorter' : 'longer'}</span></div><div class="z-div"><i class="${x[1] < 0 ? 'g' : 'w'}" style="${x[1] < 0 ? 'right:50%' : 'left:50%'};width:${Math.abs(x[1]) * 9}%"></i></div>${v ? `<p class="sub">${x[2]}</p>` : ''}</div>`;
      return v ? card(`<h2>Ground contact</h2><div class="ax"><span>Shorter, better</span><span>Longer</span></div>${X.map(b).join('')}`) + '<div class="z-gap"></div>' + list([row({ i: 'lock', col: 'gray', t: 'Newer shoes', s: '2 of 5 runs so far' })], 'Not enough runs yet', 'These are patterns from your own runs, not proof. Each needs five runs with it and five without.') : card(`<div class="hd">${lab('What changes your form', 'sparkle')}${chev}</div><h2>Sleep helps you most</h2>${X.slice(0, 1).concat(X.slice(2)).map(b).join('')}`, { go: 'tap' }); } },
  // 12. Coming back
  comeback: { n: 'Welcome back', g: 'Training plan', idea: 'After a gap Soxy does not pretend nothing happened, and does not send her to the start either.', go: { ease: 'comePlan', join: 'plan', fresh: 'goal' }, spots: { ease: 'Tap Continue with Ease back in', join: 'Tap Continue with Rejoin', fresh: 'Tap Continue with A new plan' },
    r: ({ P }) => `<div class="z-hi">${soxy}<h2>Good to see you</h2><p>It has been 16 days since your last run. You have kept most of your fitness, but your legs need a few easy days first.</p></div><div class="list">${pickRow('back', 'ease', P.backPick, 'Ease back in', 'Ten easy days, then rejoin the plan', 'Soxy suggests this')}${pickRow('back', 'join', P.backPick, 'Rejoin where the plan is now', 'Tempo today. Long runs still stay inside your limit')}${pickRow('back', 'fresh', P.backPick, 'Start a new plan', 'If your race or your goal has changed')}</div><div class="z-gap"></div><button class="btn" data-go="${P.backPick}">Continue</button>` },
};
const seg2 = (k, o, cur) => `<div class="seg" role="group">${o.map(x => `<button aria-pressed="${x[0] === cur}" data-do="${k}:${x[0]}">${x[1]}</button>`).join('')}</div>`;
const BAR = [['', 'What is behind my score today?'], ['The last 2 km is where your form faded', 'Why did my form fade after 5 km?'], ['252 ms is just above your normal', 'How do I shorten my ground contact?'], ['Same pace, 8 beats less effort than October', 'Am I getting fitter?'], ['Sleep makes the biggest difference for you', 'How much does sleep matter for me?']];
PATHS.lock ||= PATHS.shield;

// ---------- V1 components that must read V2's plan ----------
const over = {
  today: { r: c => { const P = c.P, k = c.v ? ['', 'intervals', 'tempo', 'long', 'strength', 'rest'][c.v] : today(P), i = P.day, heavy = P.legs === 'Heavy' && k === 'easy'; return card(`<div class="hd">${lab('Today', 'calendar')}${chev}</div><div class="ses"><div><h2>${S2[k].n}</h2><p>${heavy ? '30 min · slower than 6:20 /km' : k === 'rest' ? 'Recovery' : info(k, k === at(P, i) ? kms(P)[i] : k === 'long' ? 19 : KM[k])}</p></div>${dot2(k)}</div>${RUNS.includes(k) ? '<button class="btn" data-do="at:" data-go="start">' + I('play') + 'Start</button>' : ''}`, { go: 'tap' }).replace('data-go="tap"', 'data-do="at:" data-go="tap"'); } },
  weekStrip: { r: ({ P }) => { const w = Math.floor(P.day / 7) * 7; return card(`<div class="hd">${lab('This week', 'calendar')}<span class="sub">${w / 7 + 1} of 16</span></div><div class="wk">${Array.from({ length: 7 }, (_, n) => { const i = w + n, s = at(P, i); return `<div class="${i === P.day ? 'now' : ''}"><em>${dn(i)[0]}</em>${i < P.day && !P.skip[i] && s !== 'rest' ? `<span class="sdot s-${S2[s].c}">${I('check')}</span>` : P.skip[i] ? '<span class="sdot s-rest">–</span>' : dot2(s)}</div>`; }).join('')}</div>`, { go: 'tap' }); } },
  weekList: { r: ({ P }) => { const k = kms(P), w = (P.pw - 1) * 7; return list(Array.from({ length: 7 }, (_, n) => { const i = w + n, s = at(P, i); return `<div class="row ${i < P.day ? 'past' : ''}" data-do="at:${i}" data-go="row" role="button" tabindex="0"><span class="dy">${dn(i)}<em>${date(i).getDate()}</em></span><span class="rt"><b>${S2[s].n}</b><em>${info(s, k[i])}</em></span>${dot2(s)}</div>`; }), `Week ${P.pw}`); } },
  month: { r: ({ P }) => { const st = Math.floor(P.day / 7) > 3 ? 35 : 0; return card(`<div class="hd">${lab(st ? 'February' : 'January', 'calendar')}<span class="sub">Week ${st ? 8 : 4} is lighter</span></div><div class="mon">${DAYS.map(d => `<b>${d[0]}</b>`).join('')}${Array.from({ length: 35 }, (_, n) => { const i = st + n, s = at(P, i), off = P.offs.some(o => i >= o.a && i <= o.b); return `<div data-do="at:${i}" data-go="tap" class="${i === P.day ? 'now' : ''} ${off ? 'z-off' : ''}"><em>${date(i).getDate()}</em><i class="s-${S2[s].c}">${P.skip[i] ? '–' : S2[s].l}</i></div>`; }).join('')}</div><p class="key">E easy · I intervals · T tempo · L long · S strength${P.offs.length ? '. Shaded days are your time off.' : ''}</p>`); } },
  guard: { r: ({ P }) => { const w = Math.floor(P.day / 7) * 7, k = kms(P), i = Array.from({ length: 7 }, (_, n) => w + n).find(i => at(P, i) === 'long'); if (i == null) return card(`<div class="hd">${lab('Long run', 'shield')}</div><h2>None this week</h2><p>Your next one will start from what you have really run in the last 30 days.</p>`, { go: 'tap' }); const best = Math.max(i < 30 ? 18.2 : 0, ...k.slice(Math.max(0, i - 30), i)), lim = best * 1.1; return card(`<div class="hd">${lab(`${full(i)}’s long run`, 'shield')}<span class="tag good">Inside your limit</span></div>${big(fmt(k[i]), 'km')}<div class="cap"><i style="width:${k[i] / lim * 91}%"></i><b style="left:${best / lim * 91}%"></b><u style="left:91%"></u></div><div class="capl"><span>Longest in 30 days ${fmt(best)}</span><span>Limit ${fmt(lim)}</span></div>`, { go: 'tap' }); } },
  readiness: { r: c => { const was = READY[c.P.legs], now = ready(c.P); READY[c.P.legs] = now; const h = B.readiness.r(c); READY[c.P.legs] = was; return h; } },
  dayType: { r: c => { const t = today(c.P), s = t === 'rest' ? 0 : t === 'easy' || c.P.legs === 'Heavy' ? 1 : t === 'strength' ? 2 : 3; return card(`${lab('Suggested today', 'calendar')}<div class="lvl">${['Rest', 'Easy', 'Moderate', 'Hard'].map((x, i) => `<span class="${i === s ? 'on' : ''}">${x}</span>`).join('')}</div>`, { go: 'tap' }).replace('data-go', 'data-do="at:" data-go'); } },
  why: { r: ({ P }) => { const s = ses(P); return list([row({ i: S2[s].i, col: S2[s].c, t: 'What it is for', s: S2[s].why }), row({ i: 'chat', col: 'or', t: 'How it should feel', s: FEELS[s] })]); } },
  coachNote: { r: c => { const h = B.coachNote.r(c); if (c.b.text) return h; const P = c.P, s = today(P); if (c.v === 0 && s !== 'easy' && P.legs !== 'Sore') return card(`${soxy}<p>${{ tempo: 'Tempo today. Start slower than you want to, and settle in after the first five minutes.', strength: 'Strength today. Thirty-five minutes now saves weeks later.', rest: 'Rest today. You have earned it.', long: 'Long run today. The first half should feel too easy.', intervals: 'Intervals today. Aim for five even ones, not one fast one.' }[s] || 'Race day. You are ready.'}</p>${chev}`, { go: 'tap', c: 'note' }); if (c.v === 2 && ses(P) !== 'easy') return ''; return h.replace('to Saturday', 'to Friday'); } },
  recover: { r: c => { const P = c.P; let i = P.day + 1; while (i < RACE && !HARD.includes(at(P, i))) i++; return B.recover.r(c).replace(/Next hard session in 26 hours/, i === P.day + 1 ? 'Next hard session tomorrow' : `Next hard session in ${i - P.day} days`).replace('Thursday, tempo', `${full(i)}, ${S2[at(P, i)].n.toLowerCase()}`); } },
  liveBig: { r: c => { const P = c.P, l = live(P), n = stepNow(P), f = n ? n.s[2] : 380; return `<div class="lv z-lv"><span class="sub">Pace</span><strong>${P.t ? mmss(f + [-2, 1, 3, 0, 2][Math.floor(P.t / 30) % 5]) : '0:00'}</strong><div class="three"><div>${big(dist(P).toFixed(2), '')}<span>km</span></div><div>${big(mmss(P.t), '')}<span>time</span></div><div>${big(P.t ? l.cad : '–', '')}<span>cadence</span></div></div></div>`; } },
  controls: { idea: 'Finish now needs a one-second hold, so a wet thumb cannot end the run.', spots: { finish: 'Hold Finish', talk: 'Tap the microphone' }, r: c => B.controls.r(c).replace('<button class="btn green" data-go="finish">Finish</button>', '<button class="btn green z-hold" data-go="finish" data-hold aria-label="Hold to finish"><span>Hold to finish</span></button>').replace('<button class="btn soft" data-set="run=on">' + I('play'), '<button class="btn soft z-res" data-set="run=on">') },
  runHead: { r: c => { if (c.v || runSes(c.P) === 'easy') return B.runHead.r(c); const r = ran(c.P), s = runSes(c.P); return card(`<div class="lr"><div>${lab(`${S2[s].n} · Today`, 'route')}${big(r.km.toFixed(1), 'km')}<p class="sub">${r.t >= 3600 ? `${Math.floor(r.t / 3600)}:${mmss(r.t % 3600).padStart(5, '0')}` : mmss(r.t)} · ${mmss(r.t / r.km)} /km</p></div>${loop}</div>`); } },
  race: { r: c => B.race.r(c).replace('>16<', `>${16 - Math.floor(c.P.day / 7)}<`).replace('width:3%', `width:${Math.max(3, Math.round(c.P.day / RACE * 100))}%`).replace('3:49', hms(finish(c.P))) },
  cues: { r: c => { const s = runSes(c.P), h = B.cues.r(c); return s === 'easy' ? h : h.replace('Easy-pace limit</b><em>When you go faster than 6:00', `Target pace</b><em>When you drift from ${{ intervals: '4:45 on the fast parts', tempo: '5:05', long: '6:10 to 6:30' }[s]}`); } },
  liveCue: { r: c => { const n = stepNow(c.P); return B.liveCue.r(n && /Jog|Warm|Cool/.test(n.s[0]) ? { ...c, P: { ...c.P, cCad: false, cSoft: false, cGct: false } } : c); } },
  history: { r: () => list([['intervals', '9.5 km', 'Tue 29 Dec'], ['long', '18.2 km', 'Sun 27 Dec'], ['easy', '7.1 km', 'Sat 26 Dec'], ['tempo', '9 km', 'Thu 24 Dec']].map(x => `<div class="row" data-go="row" role="button" tabindex="0">${dot2(x[0])}<span class="rt"><b>${S2[x[0]].n}</b><em>${x[2]}</em></span><span class="rv">${x[1]}</span>${chev}</div>`), 'Runs') },
  notif: { v: ['Easy day nudge', 'Pain follow-up', 'Missed session', 'After a break'], r: c => c.v < 2 ? B.notif.r(c) : B.notif.r({ ...c, v: 2, b: { ...c.b, text: c.b.text || ['Fit it in or let it go. One tap.', 'No pressure. Three ways to pick it back up.'][c.v - 2] } }).replace('No strength session yet', ['Yesterday’s tempo is still open', 'Fancy a run?'][c.v - 2]) },
};
const B2 = {}; for (const [k, d] of Object.entries(B)) B2[k] = over[k] ? { ...d, ...over[k] } : d; delete B2.change; delete B2.steps; Object.assign(B2, NEW);

// ---------- Soxy's answers ----------
const CHAT2 = [
  [/behind my score/i, 'Mostly how hard your last few days were, then your form, then your training load. If you tell me how your legs feel, that counts for more than all three.', ['See what is behind it', 'readiness']],
  [/fade after/i, 'Your feet stayed on the ground longer from km 6, up 6% by the end. That usually means tired calves, not a bad stride. Two strength sessions a week tends to push that point back.', ['See ground contact', 'metric']],
  [/ground contact/i, 'Think quick, light steps rather than pushing harder. I can cue you on easy runs when it passes 260 ms.', ['Set the cues', 'setup']],
  [/fitter/i, 'Yes. At 6:00 /km your heart beats 148 times a minute. In October it was 156.', ['See your fitness', 'fitness']],
  [/sleep/i, 'On nights over 7 hours your ground contact is about 5 ms shorter the next day. It is a pattern from 26 runs, not proof.', ['See what else matters', 'impact']],
  [/away|holiday|vacation|travel|busy/i, 'Tell me the dates and how much you want to run. I will build the plan around it.', ['Add time off', 'away']],
  [/missed|skipped/i, 'It happens. You can do it today, move it, or let it go.', ['Sort it out', 'missed']],
  [/swap|tempo|move|tomorrow/i, 'Yes. I would do strength on Thursday and tempo on Friday. You get two calmer days first, and Saturday stays easy before the long run.', ['See what changes', 'planChange']],
  ...CHAT,
];
const answer2 = (q, P) => { if (P?.legs && /behind my score/i.test(q)) return { t: `You said your legs feel ${P.legs.toLowerCase()}, and that counts for more than the numbers. After that it is yesterday’s hard intervals and a slightly longer ground contact.`, go: CHAT2[0][2] }; const m = CHAT2.find(c => c[0].test(q)); return m ? { t: m[1], go: m[2] } : answer(q); };

// ---------- V2 screens ----------
const swapIn2 = (id, bl, o) => { const s = SC.find(x => x[0] === id); s[4] = bl; if (o) s[3] = { ...s[3], ...o }; };
const SC = structuredClone(SCREENS);
swapIn2('today', [['readiness'], ['today'], ['coachNote'], ['weekStrip'], ['shift'], ['reviewCard'], ['endurance', 0, { w: 'half' }], ['race', 1, { w: 'half' }], ['lastRun']]);
swapIn2('plan', [['race'], ['planChart'], ['weekEdit'], ['adjust'], ['guard'], ['month']]);
swapIn2('body', [['readiness', 2], ['risk'], ['impacts'], ['hrr', 0, { w: 'half' }], ['rhr', 0, { w: 'half' }], ['load'], ['aches'], ['recover']]);
swapIn2('session', [['sesHead'], ['coachNote', 2, { go: { tap: 'planChange' } }], ['stepList'], ['why'], ['warm'], ['whereRun'], ['startSes']], { nav: 'inline' }); SC.find(x => x[0] === 'session')[1] = 'Session';
swapIn2('run', [['liveStep'], ['liveCue'], ['liveBig'], ['liveForm'], ['stamLive'], ['controls']]);
swapIn2('feel', [['runHead'], ['feel', 1], ['habitAsk'], ['cta', 0, { text: 'See your form report', go: { tap: 'report' } }]]);
swapIn2('readiness', [['readiness', 0, { go: { tap: '' } }], ['legs'], ['behind'], ['dayType'], ['risk', 0, { go: { tap: '' } }], ['load'], ['recover'], ['soxyBar', 0]]);
swapIn2('metric', [['metric'], ['drift', 0, { go: { more: '' } }], ['soxyBar', 2]]);
swapIn2('planChange', [['preview', 0]]); SC.find(x => x[0] === 'setup')[4].unshift(['sesHead', 1]);
SC.find(x => x[0] === 'report')[4].push(['soxyBar', 1]); SC.find(x => x[0] === 'fitness')[4].push(['soxyBar', 3]);
SC.push(
  ['away', 'Time off', 'full', {}, [['awayForm'], ['cta', 0, { text: 'See what changes', go: { tap: 'offPlan' } }]]],
  ['offPlan', 'What changes', 'full', {}, [['preview', 1]]],
  ['missed', 'Missed a run', 'sheet', {}, [['missed']]],
  ['comeback', 'Welcome back', 'full', { nav: 'none' }, [['comeback']]],
  ['comePlan', 'Ease back in', 'full', {}, [['preview', 2]]],
  ['early', 'Today, first weeks', 'page', { trail: 'person', trailTo: 'profile' }, [['legs'], ['learning'], ['today'], ['coachNote', 0, { text: 'Run how you normally run. I am only watching for now, so there is nothing to get right.' }], ['race', 1], ['gearRow']]],
  ['earlyReport', 'Run 4', 'page', {}, [['runHead'], ['learning', 1], ['stride', 0, { go: { row: '' } }], ['verdict', 0, { text: 'A steady run. I will not judge your form until I know what is normal for you.' }]]],
  ['baseline', 'Your normal', 'full', { nav: 'none' }, [['learning', 2], ['cta', 0, { text: 'Go to Today', go: { tap: 'today' } }]]],
  ['review', 'Week in review', 'full', { nav: 'none' }, [['review']]],
  ['impact', 'What changes your form', 'page', { nav: 'inline' }, [['impacts', 1], ['soxyBar', 4]]],
  ['lockMissed', 'Lock screen, missed run', 'lock', { when: 'Friday 1 January' }, [['notif', 2, { go: { tap: 'missed' } }]]],
  ['lockBack', 'Lock screen, after a break', 'lock', { when: 'Thursday 28 January' }, [['notif', 3, { go: { tap: 'comeback' } }]]],
);

const F = [
  { n: 'Move a run', d: 'Drag tempo to another day. Soxy speaks up before it hurts', s: ['today', { s: 'plan', at: 'weekEdit' }, { s: 'plan', at: 'weekEdit', via: 'Drag tempo to Saturday', P: { draft: { 3: 'easy', 5: 'tempo' } } }, { s: 'plan', at: 'weekEdit', via: 'Tap Use Friday, then Save', P: { draft: null, ov: { 3: 'easy', 4: 'tempo', 5: 'strength' } } }] },
  { n: 'Take time off', d: 'Dates, how much to run, then what changes', s: [{ s: 'plan', at: 'adjust' }, 'away', 'offPlan', { s: 'plan', at: 'weekEdit', show: { pw: 2, ov: { 11: 'rest', 13: 'easy', 15: 'easy' }, offs: [{ a: 11, b: 15, why: 'Away' }] } }] },
  { n: 'A missed run', d: 'Three choices and no guilt', s: ['lockMissed', 'missed', { s: 'plan', at: 'weekEdit', show: { ov: { 4: 'tempo' } } }] },
  { n: 'Run your intervals', d: 'The session page, then each step while running', s: [{ s: 'plan', at: 'weekEdit', P: { pw: 2 } }, { s: 'session', P: { at: 8 } }, 'setup', { s: 'run', P: { at: 8 } }, 'feel'] },
  { n: 'Your first two weeks', d: 'What Soxy can say before it knows her', s: ['early', 'earlyReport', { s: 'baseline', via: 'Two runs later' }, 'today'] },
  { n: 'Week in review', d: 'Four short pages, then the week ahead', s: ['today', 'review', { s: 'plan', at: 'planChart' }] },
  { n: 'What changes your form', d: 'Sleep, hills and shoes against ground contact', s: [{ s: 'body', at: 'impacts' }, 'impact', 'soxy'] },
  { n: 'Back after a break', d: 'Sixteen days off, then an easier way in', s: ['lockBack', 'comeback', 'comePlan', { s: 'plan', at: 'weekEdit', show: { ov: { 31: 'easy', 34: 'easy', 36: 'easy', 38: 'easy', 41: 'long' } } }] },
];
const START2 = () => ({ ...START(), ov: {}, skip: {}, day: 2, pw: 1, at: null, draft: null, pick: null, offWhy: 'Away', off: { a: 11, b: 15, run: 'easy' }, offs: [], missPick: 'today', backPick: 'ease', ex: {}, exDone: {}, hab: [], rv: 0, place: 'Outdoors' });
// What time and the system do when a screen opens.
const arrive = (P, bl, tab) => {
  const has = t => bl.some(b => b.t === t); if (tab) P.at = null;
  if (has('missed') || bl.some(b => b.t === 'notif' && b.v === 2)) { if (P.day < 4) { P.day = 4; P.skip = { 3: 1 }; } }
  if (has('comeback')) Object.assign(P, BACK(P));
  if (has('advice')) { const worse = P.pain >= 5; Object.assign(P.ov, worse ? { 2: 'rest', 3: 'rest', 4: 'rest' } : { 3: 'easy' }); }
  if (has('review')) P.rv = 0;
  if (!has('weekEdit')) P.pick = null;
};
SETS[2] = { B: B2, SCREENS: SC, TABS, FLOWS: [...F, ...structuredClone(FLOWS)], PRESETS: { ...PRESETS, 'Readiness first': SC[0][4], 'First two weeks': SC.find(x => x[0] === 'early')[4] }, START: START2, answer: answer2, acts, arrive, runLen, plan: { kms, at, wk, clash } };
}
