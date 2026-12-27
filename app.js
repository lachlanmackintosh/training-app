/* Lockie Training — plain JS, no build step. Data in data.js. */
(() => {
'use strict';
const LS = {
  log: 'lockie.log.v1',
  draft: 'lockie.draft.v1',
  settings: 'lockie.settings.v1',
  timer: 'lockie.timer.v1',
  day: 'lockie.day.v1',
  rotation: 'lockie.rotation.v1',
  nightly: 'lockie.nightly.v1',
  blocks: 'lockie.blocks.v1'
};
try { ['lockie.gemini.key', 'lockie.ai.chat.v1', 'lockie.ai.speak.v1', 'lockie.ai.undo.v1', 'lockie.openai.key', 'lockie.openai.model'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage blocked */ }

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let settings = Object.assign({ swaps: {}, serves: 1 }, load(LS.settings, {}));
if (![1, 2, 3, 4].includes(Number(settings.serves))) settings.serves = 1;
let log = load(LS.log, []);
let draft = load(LS.draft, {});
if (!Array.isArray(log)) log = [];

const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
function today() {
  const q = new URLSearchParams(location.search).get('today');
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return parseYmd(q);
  return parseYmd(brisbaneYmd());
}
const todayStr = () => ymd(today());
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmt = (s, opt = {}) => { const d = parseYmd(s); return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}${opt.year === 'numeric' ? ' ' + d.getFullYear() : ''}`; };
const fmtLong = d => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

function dayState(ds = todayStr()) {
  const all = load(LS.day, {});
  const cur = all[ds] || {};
  return {
    mode: cur.mode === 'shift' ? 'shift' : 'off',
    shift: ['day', 'arvo', 'night'].includes(cur.shift) ? cur.shift : 'day',
    surf: !!cur.surf,
    meals: Object.assign({ m1: false, m2: false, m3: false, snack: false }, cur.meals || {}),
    posture: !!cur.posture,
    mobility: !!cur.mobility,
    basics: Object.assign({ water: false, electrolytes: false, creatine: false, magnesium: false }, cur.basics || {}),
    holland: Object.assign({}, cur.holland || {}),
    intention: typeof cur.intention === 'string' ? cur.intention : ''
  };
}
const nightlyDone = ds => !!load(LS.nightly, {})[ds];
function setNightly(ds, on) {
  const all = load(LS.nightly, {}); if (on) all[ds] = Date.now(); else delete all[ds];
  const keys = Object.keys(all).sort(); while (keys.length > 120) delete all[keys.shift()];
  save(LS.nightly, all);
}
function saveDay(patch, ds = todayStr()) {
  const all = load(LS.day, {});
  all[ds] = Object.assign(dayState(ds), patch);
  const keys = Object.keys(all).sort();
  while (keys.length > 400) delete all[keys.shift()];
  save(LS.day, all);
}
function rotation() {
  const r = load(LS.rotation, { next: 1 });
  const next = [1, 2, 3].includes(r.next) ? r.next : 1;
  return Object.assign({ next }, r, { next });
}
function saveRotation(r) { save(LS.rotation, r); }
function nextAfter(n) { return n === 3 ? 1 : n + 1; }

function blockState() {
  const prev = load(LS.blocks, {});
  const st = migrateBlockState(prev);
  if (!prev || prev.start !== st.start) save(LS.blocks, st);
  return st;
}
function workoutInProgress(ds = todayStr()) {
  if (log.some(e => e.d === ds)) return true;
  return Object.keys(draft).some(k => k.startsWith(ds + '|'));
}
function liveBlock() {
  const st = blockState();
  return blockProgress(st.start, todayStr(), BLOCKS.length);
}
function activeBlockIdx() {
  const live = liveBlock();
  const st = blockState();
  if (workoutInProgress() && st.lockDate === todayStr() && Number.isInteger(st.lockIdx) && st.lockIdx >= 0 && st.lockIdx < BLOCKS.length) return st.lockIdx;
  return live.idx;
}
function lockBlockForWorkout() {
  const st = blockState();
  if (st.lockDate === todayStr() && Number.isInteger(st.lockIdx)) return;
  st.lockDate = todayStr();
  st.lockIdx = liveBlock().idx;
  save(LS.blocks, st);
}
function blockLabel() {
  if (gymPending(todayStr())) return 'Starts 22 Feb 2027';
  const live = liveBlock();
  const idx = activeBlockIdx();
  if (idx !== live.idx) return BLOCKS[idx].name + ' · Week 6 of 6';
  return live.label;
}
function sessionsFor(idx = activeBlockIdx()) {
  return (BLOCKS[idx] || BLOCKS[0]).sessions;
}
const sessionOf = (n, idx) => {
  const S = sessionsFor(idx == null ? activeBlockIdx() : idx);
  return S[n] || S[1];
};
function blockChip() {
  return `<div class="chip blockchip">${esc(blockLabel())}</div>`;
}
const metricOf = m => (MOV[m] && MOV[m].metric) || 'reps';
const unitLabel = m => ({ reps: 'reps', sec: 'sec', m: 'm' }[metricOf(m)]);
function namesFor(m) {
  const mv = MOV[m] || {};
  return [m].concat(mv.aliases || []);
}
function target(ex) {
  const metric = metricOf(ex.parts[0]);
  const reps = metric === 'm' ? `${ex.min}–${ex.max} m` : (ex.min === ex.max ? `${ex.min}` : `${ex.min}–${ex.max}`);
  return { sets: ex.sets, min: ex.min, max: ex.max, reps, text: `${ex.sets} × ${reps}` };
}

const keyOf = (d, m, s) => `${d}|${m}|${s}`;
const saveLog = () => save(LS.log, log);
const findEntry = (d, m, s) => log.find(e => e.d === d && e.m === m && e.s === s);
function lastTime(m, before) {
  const names = namesFor(m);
  const prev = log.filter(e => names.includes(e.m) && e.d < before);
  if (!prev.length) return null;
  const d = prev.reduce((a, e) => e.d > a ? e.d : a, '');
  return { d, sets: prev.filter(e => e.d === d).sort((a, b) => a.s - b.s) };
}
const kgLabel = (kg, m) => kg == null || kg === '' ? (MOV[m] && MOV[m].bw ? 'BW' : '–') : `${kg} kg`;
const repLabel = (r, m) => `${r ?? '–'}${metricOf(m) === 'm' ? ' m' : ''}`;
function lastSummary(m, sets) {
  const same = sets.every(e => (e.kg ?? null) === (sets[0].kg ?? null));
  if (same) return `${kgLabel(sets[0].kg, m)} × ${sets.map(e => repLabel(e.r, m)).join(', ')}`;
  return sets.map(e => `${kgLabel(e.kg, m)} × ${repLabel(e.r, m)}`).join(', ');
}
function hintFor(m, ex, last) {
  if (!last) return 'First time: find a load you can control, then push close to failure.';
  const allTop = last.sets.length > 0 && last.sets.every(e => Number(e.r) >= ex.max);
  if (allTop) return MOV[m] && MOV[m].lower ? 'Go up: try +2.5–5 kg' : 'Go up: try +1–2.5 kg';
  return 'Same load, beat your reps';
}
function countDoneSets(ex, ds) {
  let c = 0;
  for (let s = 0; s < ex.sets; s++) if (ex.parts.every(m => findEntry(ds, m, s))) c++;
  return c;
}
function sessionProgress(n, ds) {
  const p = sessionOf(n);
  const total = p.exercises.reduce((a, ex) => a + ex.sets, 0);
  const done = p.exercises.reduce((a, ex) => a + countDoneSets(ex, ds), 0);
  return { done, total };
}

let actx = null;
function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0);
  } catch (e) { /* no audio */ }
}
function beep(freq = 880, dur = 0.18, delay = 0, vol = 0.4) {
  if (!actx) return;
  try {
    const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'square'; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) {}
}
const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
function alarm() { beep(988, .2, 0); beep(988, .2, .3); beep(1319, .45, .6); buzz([400, 150, 400, 150, 400]); }

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2200); }

let timer = load(LS.timer, null), timerIv = null, restWake = null;
async function restWakeLock(on) {
  try { if (on && !restWake && 'wakeLock' in navigator) { restWake = await navigator.wakeLock.request('screen'); restWake.addEventListener('release', () => { restWake = null; }); } else if (!on && restWake) { await restWake.release(); restWake = null; } } catch (e) {}
}
function startRest(secs, label) {
  if (!secs) return;
  timer = { end: Date.now() + secs * 1000, total: secs, label }; save(LS.timer, timer); runTimer(); restWakeLock(true);
}
function stopRest() { restWakeLock(false); timer = null; localStorage.removeItem(LS.timer); clearInterval(timerIv); timerIv = null; $('#timer').classList.add('hidden'); $('#timer').classList.remove('zero'); document.body.classList.remove('timer-on'); }
function runTimer() {
  clearInterval(timerIv); if (!timer) return;
  const el = $('#timer'); el.classList.remove('hidden', 'zero'); document.body.classList.add('timer-on');
  $('#timer-label').textContent = 'Rest · ' + timer.label; $('#timer-skip').textContent = 'Skip';
  const tick = () => {
    const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
    $('#timer-time').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $('#timer-fill').style.width = `${Math.min(100, left / timer.total * 100)}%`;
    if (left <= 3 && left > 0 && timer.lastBeep !== left) { timer.lastBeep = left; beep(660, .08); }
    if (left === 0) {
      clearInterval(timerIv); timerIv = null; alarm();
      el.classList.add('zero'); $('#timer-label').textContent = 'Rest done. Go!'; $('#timer-skip').textContent = 'Close';
      localStorage.removeItem(LS.timer);
      setTimeout(() => { if (el.classList.contains('zero')) stopRest(); }, 6000);
    }
  };
  tick(); timerIv = setInterval(tick, 250);
}

const view = () => $('#view');
function inInduction(ds = todayStr()) { return ds >= INDUCTION.start && ds <= INDUCTION.end; }
function inductionNote() {
  if (!gymPending(todayStr())) return '';
  if (todayStr() < INDUCTION.start) return `<div class="note">${esc(INDUCTION.label)}. The gym programme starts on Monday 22 February 2027 after induction.</div>`;
  if (inInduction()) return `<div class="note">${esc(INDUCTION.label)}. The gym programme starts on Monday 22 February 2027 after induction.</div>`;
  return `<div class="note">The gym programme starts on Monday 22 February 2027 after induction.</div>`;
}
function gymStartCard(rot) {
  const sess = sessionOf(rot.next);
  return `<div class="card hero"><div class="muted small">After QAS induction</div>
    <h2 style="margin:4px 0 8px">Gym programme starts Monday 22 February 2027</h2>
    <div class="muted small">Induction runs from Monday 11 January to Sunday 21 February 2027. Block 1, Week 1 begins the following Monday. Morning routines, mobility and food stay as usual.</div>
    <a class="btn" style="margin-top:14px" href="#/train">Preview gym sessions</a>
    <a class="btn ghost" style="margin-top:10px" href="#/workout/${rot.next}">Log an early ${esc(sess.title)}</a>
    <div class="muted small" style="margin-top:8px">An early session is optional and does not start the block clock.</div></div>`;
}

function modeToggle(st) {
  return `<div class="seg" role="tablist" aria-label="Today's mode">
    <button type="button" data-act="mode" data-v="shift" class="${st.mode === 'shift' ? 'on' : ''}">Shift Day</button>
    <button type="button" data-act="mode" data-v="off" class="${st.mode === 'off' ? 'on' : ''}">Day Off</button>
  </div>
  ${st.mode === 'shift' ? `<div class="seg three" role="tablist" aria-label="Shift type">
    <button type="button" data-act="shift" data-v="day" class="${st.shift === 'day' ? 'on' : ''}">Day</button>
    <button type="button" data-act="shift" data-v="arvo" class="${st.shift === 'arvo' ? 'on' : ''}">Arvo</button>
    <button type="button" data-act="shift" data-v="night" class="${st.shift === 'night' ? 'on' : ''}">Night</button>
  </div>` : ''}`;
}

function mealChecks(st, withLink) {
  const row = (id, slot) => `<label class="check${st.meals[id] ? ' on' : ''}"><input type="checkbox" data-act="meal" data-v="${id}" ${st.meals[id] ? 'checked' : ''}><span><b>${esc(slot.label)}</b><div class="muted small">${esc(slot.ideas[0].name)}</div></span></label>`;
  return `<div class="card"><b class="kicker">Today’s meals</b>
    ${row('m1', MEAL_IDEAS.m1)}${row('m2', MEAL_IDEAS.m2)}${row('m3', MEAL_IDEAS.m3)}${row('snack', MEAL_IDEAS.snack)}
    ${withLink ? '<a class="textlink" href="#/food">Meal ideas</a>' : ''}</div>`;
}

const PLAY_ICON = '<svg class="di" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7.2v9.6L17.2 12 9 7.2Z" fill="currentColor"/></svg>';
function demoBtn(name, label) {
  if (!VIDEO[name]) return '';
  return `<button type="button" class="demobtn" data-act="demo" data-v="${esc(name)}" aria-label="Demo: ${esc(name)}">${PLAY_ICON}${esc(label || 'Demo')}</button>`;
}
function demoRow(names, labelled) {
  const btns = names.map(n => demoBtn(n, labelled ? n : 'Demo')).filter(Boolean);
  return btns.length ? `<div class="demorow">${btns.join('')}</div>` : '';
}

let demoPick = null;
function ytWatch(v) {
  return 'https://www.youtube.com/watch?v=' + v.id + (v.start != null ? '&t=' + v.start + 's' : '');
}
function ytEmbed(v) {
  return 'https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0&playsinline=1' + (v.start != null ? '&start=' + v.start : '');
}
function closeDemo() {
  const sheet = $('#demo');
  if (!sheet) return;
  $('#demo-player').innerHTML = '';
  sheet.classList.add('hidden');
  sheet.classList.remove('open');
  document.body.classList.remove('sheet-on');
  demoPick = null;
}
function renderDemo() {
  const root = VIDEO[demoPick];
  if (!root) return closeDemo();
  const names = [demoPick].concat(root.alts || []);
  const current = names.includes(renderDemo.pick) ? renderDemo.pick : demoPick;
  renderDemo.pick = current;
  const v = VIDEO[current];
  $('#demo-title').textContent = current;
  const alts = $('#demo-alts');
  if (names.length > 1) {
    alts.classList.remove('hidden');
    alts.innerHTML = names.map(n => {
      const label = n === demoPick && / or /.test(n) ? n.split(' or ')[0] : n;
      return `<button type="button" data-act="demo-alt" data-v="${esc(n)}" class="${n === current ? 'on' : ''}">${esc(label)}</button>`;
    }).join('');
  } else {
    alts.classList.add('hidden');
    alts.innerHTML = '';
  }
  $('#demo-player').innerHTML = `<iframe src="${esc(ytEmbed(v))}" title="${esc(current)}: ${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  $('#demo-meta').textContent = v.title + ' · ' + v.ch;
  const link = $('#demo-yt');
  link.href = ytWatch(v);
}
function openDemo(name) {
  if (!VIDEO[name]) return;
  demoPick = name;
  renderDemo.pick = name;
  renderDemo();
  const sheet = $('#demo');
  sheet.classList.remove('hidden');
  sheet.classList.add('open');
  document.body.classList.add('sheet-on');
}

function postureTick(st, withLink) {
  return `<div class="card nightcard${st.posture ? ' done' : ''}"><div class="row between"><div><b class="kicker">Optional · ${esc(POSTURE.mins)}</b>
    <div class="cardtitle" style="margin-top:4px">${esc(POSTURE.title)}</div>
    <div class="muted small">Prone cobra + thoracic foam roll.</div></div>
    <button class="tick nighttick" data-act="posture" aria-pressed="${st.posture}" aria-label="${st.posture ? 'Done. Tap to undo' : 'Mark posture reset done'}">✓︎</button></div>
    ${demoRow(['Prone cobra hold', 'Foam roller T-spine extension'], true)}
    ${withLink ? '<a class="textlink" href="#/mobility">Open Mobility</a>' : ''}</div>`;
}
function mobilityTick(st) {
  return `<div class="card nightcard${st.mobility ? ' done' : ''}"><div class="row between"><div><b class="kicker">Daily · ${esc(MOBILITY.surf.mins)}</b>
    <div class="cardtitle" style="margin-top:4px">${esc(MOBILITY.surf.name)}</div>
    <div class="muted small">World’s greatest stretch, open book, squat, slow pop-ups.</div></div>
    <button class="tick nighttick" data-act="mobility" aria-pressed="${st.mobility}" aria-label="${st.mobility ? 'Done. Tap to undo' : 'Mark surf mobility done'}">✓︎</button></div>
    <a class="textlink" href="#/mobility/surf">Start surf mobility</a></div>`;
}
function hollandTick() {
  const mo = MOBILITY.holland;
  return `<div class="card hero"><b class="kicker">When you wake · ${esc(mo.mins)}</b>
    <div class="cardtitle" style="margin-top:4px">${esc(mo.name)}</div>
    <div class="muted small">${esc(mo.sub)}</div>
    <a class="btn" style="margin-top:14px" href="#/mobility/holland">Start Morning Slaps</a>
    <div class="demorow">${demoBtn(mo.follow, 'Full Follow-Along Video')}${demoBtn('Body Slaps / Tapping', 'Body Slaps')}</div>
    <a class="textlink" href="#/mobility/morning">Other morning routines</a></div>`;
}
function morningFinish(st) {
  return `<details class="card fold"><summary>Optional · 3-minute finish</summary>
    <ol class="bul small">${MORNING_FINISH.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <label class="fld" style="display:block;margin-top:10px"><span class="muted small">Intention note, optional</span>
      <textarea class="intent" data-act="intention" rows="2" placeholder="One intention for the day">${esc(st.intention || '')}</textarea></label>
  </details>`;
}
function morningChoices() {
  return `<div class="card"><b class="kicker">When you wake</b>
    <div class="muted small" style="margin:4px 0 8px">Pick one morning routine. Morning Slaps stays the default.</div>
    <ul class="list">${MORNING.map(r => `<li><a class="item" href="#/mobility/${r.id === 'holland' ? 'holland' : r.id}"><span><b>${esc(r.name)}</b>${r.def ? ' <span class="badge" style="margin-left:6px">Default</span>' : ''}<br><span class="muted small">${esc(r.who)} · ${esc(r.mins)}</span></span><span class="muted small">›</span></a></li>`).join('')}</ul></div>`;
}
function nightlyTick(ds) {
  const on = nightlyDone(ds);
  return `<div class="card nightcard${on ? ' done' : ''}"><div class="row between"><div><b class="kicker">Tonight · ${esc(NIGHTLY.mins)}</b>
    <div class="cardtitle" style="margin-top:4px">${esc(NIGHTLY.title)}</div>
    <div class="muted small">Long foam roller, chest open, slow breaths.</div></div>
    <button class="tick nighttick" data-act="nightly" aria-pressed="${on}" aria-label="${on ? 'Done tonight. Tap to undo' : 'Mark foam roll done tonight'}">✓︎</button></div>
    ${demoRow(['Long foam roller chest opener'])}
    <a class="textlink" href="#/mobility">How to</a></div>`;
}
function basicsChecks(st) {
  return `<div class="card"><b class="kicker">Daily basics</b>
    ${BASICS.map(b => `<label class="check${st.basics[b.id] ? ' on' : ''}"><input type="checkbox" data-act="basic" data-v="${b.id}" ${st.basics[b.id] ? 'checked' : ''}><span><b>${esc(b.label)}</b><div class="muted small">${esc(b.hint)}</div></span></label>`).join('')}
  </div>`;
}

function renderToday() {
  const d = today(), ds = ymd(d), st = dayState(ds), rot = rotation(), sess = sessionOf(rot.next);
  const prog = sessionProgress(rot.next, ds);
  const doneToday = rot.lastDate === ds;
  let body = '';
  if (gymPending(ds)) {
    body = gymStartCard(rot);
  } else if (st.mode === 'shift') {
    const g = SHIFT_GUIDE[st.shift];
    body = `<div class="card hero"><div class="muted small">${esc(g.hours)}</div><h2 style="margin:4px 0 8px">${esc(g.title)}</h2>
      <ul class="bul">${g.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="muted small" style="margin-top:10px">No gym on a shift day. Next session stays ${esc(sess.title)}.</div></div>`;
  } else if (st.surf) {
    body = `<div class="card hero"><div class="muted small">Day off</div><h2 style="margin:4px 0 8px">Surf / Recovery Day</h2>
      <div class="muted small">Good after a night shift. Surf if you can, eat the meals, sleep. Next gym session stays ${esc(sess.title)}.</div>
      <button class="btn ghost" style="margin-top:14px" data-act="surf" data-v="0">Back to gym day</button></div>`;
  } else {
    body = `<div class="card hero"><div class="muted small">Day off · next up</div><h2 style="margin:4px 0 2px">${esc(sess.title)}</h2>
      <div class="subt">${esc(sess.focus)}</div>
      <div class="muted small" style="margin-top:6px">${sess.exercises.length} exercises · ${esc(sess.mins || 'about 45–55 min')} · ${prog.done}/${prog.total} sets done</div>
      ${doneToday ? `<div class="note" style="margin-top:12px">Session logged today. Next up is ${esc(sessionOf(rot.next).title)}.</div>` : ''}
      <a class="btn" style="margin-top:14px" href="#/workout/${rot.next}">${prog.done ? 'Continue ' + sess.title : 'Log ' + sess.title}</a>
      <button class="btn ghost" style="margin-top:10px" data-act="surf" data-v="1">Mark as Surf / Recovery Day</button></div>`;
  }
  view().innerHTML = `<div class="muted small">${esc(fmtLong(d))}</div><h1 class="apph">${esc(APP_HEADING)}</h1>
    ${blockChip()}
    ${inductionNote()}
    ${modeToggle(st)}
    ${body}
    ${mealChecks(st, true)}
    ${hollandTick()}
    ${mobilityTick(st)}
    ${postureTick(st, true)}
    ${nightlyTick(ds)}`;
}

function bonusCards() {
  return `<h2>Optional · Saturday / Day-Off Bonus</h2>
    <div class="subt">Saturday or any Day Off. These never move Session 1 → 2 → 3.</div>
    ${BONUS.map(w => `<details class="card fold bonus" id="bonus-${esc(w.id)}"><summary><span><b>${esc(w.title)}</b><div class="muted small">${esc(w.meta)}</div></span></summary>
      ${w.blocks.map(b => `<div class="bonusblock"><b>${esc(b.h)}</b>${b.note ? `<div class="muted small">${esc(b.note)}</div>` : ''}<ul class="bul small">${b.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
    </details>`).join('')}`;
}

function previewLinks() {
  const cur = activeBlockIdx();
  return `<div class="card"><b class="kicker">Preview blocks</b>
    <div class="muted small" style="margin:4px 0 8px">Look ahead without changing this week’s training.</div>
    <div class="seg three">${BLOCKS.map((b, i) => `<a class="${i === cur ? 'on' : ''}" href="#/train/preview/${b.n}">${esc(b.name)}</a>`).join('')}</div></div>`;
}
function renderTrain(preview) {
  const rot = rotation(), ds = todayStr(), st = dayState(ds);
  const previewN = Number(preview);
  const previewing = [1, 2, 3].includes(previewN);
  const idx = previewing ? previewN - 1 : activeBlockIdx();
  const pending = gymPending(ds);
  const cards = [1, 2, 3].map(n => {
    const p = sessionOf(n, idx), prog = sessionProgress(n, ds);
    const previewOnly = previewing || pending;
    const open = previewing ? `#/preview/${previewN}/${n}` : (pending ? `#/preview/1/${n}` : `#/workout/${n}`);
    return `<div class="card${!previewing && !pending && n === rot.next ? ' hero' : ''}"><div class="row between"><div><h3>${esc(p.title)}</h3><div class="subt">${esc(p.focus)}</div></div>${!previewing && !pending && n === rot.next ? '<span class="badge" style="margin:0">Next</span>' : ''}</div>
      <ol class="bul small">${p.exercises.map(ex => `<li>${esc(ex.parts.join(' + '))} · ${esc(target(ex).text)}</li>`).join('')}</ol>
      ${previewOnly ? '' : `<div class="muted small">${prog.done}/${prog.total} sets today · ${esc(p.mins || '')}</div>`}
      <a class="btn" style="margin-top:12px" href="${open}">${previewOnly ? 'View ' : 'Open '}${esc(p.title)}</a>
      ${pending && !previewing ? `<a class="btn ghost" style="margin-top:10px" href="#/workout/${n}">Log an early ${esc(p.title)}</a>` : ''}</div>`;
  }).join('');
  view().innerHTML = `<h1>Train</h1>
    ${blockChip()}
    <div class="subt">Rotating full-body programme. Machine- and cable-heavy. About 45–60 min max. Blocks change every 6 weeks.</div>
    ${pending ? '<div class="note">The gym programme starts on 22 February 2027 after induction. Preview sessions and demos now. An early session is optional and does not start the block clock.</div>' : ''}
    ${previewing ? `<div class="note">Previewing ${esc(BLOCKS[idx].name)}. Logging stays on ${esc(BLOCKS[activeBlockIdx()].name)}.</div>` : ''}
    ${st.mode === 'shift' && !previewing && !pending ? '<div class="note">You’re on a shift today. Log a session only if you actually trained.</div>' : ''}
    ${cards}
    ${previewLinks()}
    ${previewing ? '' : bonusCards()}`;
}

function stillHtml(m) {
  const mv = MOV[m];
  if (mv && mv.img) return `<div class="part"><div class="demo"><img src="img/${mv.img}/${mv.imgFile || '0.jpg'}" alt="${esc(m)}" loading="lazy"></div><p class="cue">${esc(mv.cue)}</p></div>`;
  return `<p class="cue">${esc((mv && mv.cue) || '')}</p>`;
}

function exerciseCard(ex, ds) {
  const t = target(ex), parts = ex.parts, two = parts.length > 1;
  const lasts = parts.map(m => ({ m, last: lastTime(m, ds) }));
  const lastHtml = lasts.map(({ m, last }) => `<div class="lb">${two ? `<div class="lbname">${esc(m)}</div>` : ''}
      <div class="lbline"><span class="lbk">Last time</span> ${last ? `<b>${esc(lastSummary(m, last.sets))}</b> <span class="muted">(${esc(fmt(last.d))})</span>` : '<span class="muted">No log yet</span>'}</div>
      <div class="hint beat">${esc(hintFor(m, ex, last))}</div></div>`).join('');
  let rows = '';
  for (let s = 0; s < t.sets; s++) {
    const done = parts.every(m => findEntry(ds, m, s));
    rows += `<div class="setrow${done ? ' done' : ''}" data-ex="${ex.id}" data-set="${s}"><div class="setno">Set ${s + 1}<small>${esc(t.reps)}</small></div><div class="setin">`;
    for (const m of parts) {
      const e = findEntry(ds, m, s), dr = draft[keyOf(ds, m, s)] || {}, lt = lasts.find(x => x.m === m).last;
      const ls = lt && (lt.sets.find(x => x.s === s) || lt.sets[lt.sets.length - 1]);
      const kgV = e ? (e.kg ?? '') : (dr.kg ?? ''), rV = e ? (e.r ?? '') : (dr.r ?? '');
      const kgPh = ls && ls.kg != null ? ls.kg : (MOV[m] && MOV[m].bw ? 'BW' : '–');
      const rPh = ls && ls.r != null ? ls.r : t.min;
      rows += `<div class="pline">${two ? `<div class="plabel">${esc(m)}</div>` : ''}
        <label class="fld"><input type="number" inputmode="decimal" step="any" min="0" data-m="${esc(m)}" data-f="kg" value="${esc(kgV)}" placeholder="${esc(kgPh)}" aria-label="${esc(m)} set ${s + 1} weight"><span>kg</span></label>
        <label class="fld"><input type="number" inputmode="numeric" step="1" min="0" data-m="${esc(m)}" data-f="r" value="${esc(rV)}" placeholder="${esc(rPh)}" aria-label="${esc(m)} set ${s + 1} ${unitLabel(m)}"><span>${unitLabel(m)}</span></label></div>`;
    }
    rows += `</div><button class="tick" data-act="tick" aria-label="Mark set ${s + 1} done">✓︎</button></div>`;
  }
  const doneAll = countDoneSets(ex, ds) === t.sets;
  return `<section class="ex${doneAll ? ' complete' : ''}" id="ex-${ex.id}">
    <h3>${esc(parts.join(' + '))}${two ? '<span class="badge ss">Superset</span>' : ''}</h3>
    <div class="target big">${esc(t.text)}</div>
    <div class="muted small">Rest ${ex.rest} s${two ? ' after both' : ''}</div>
    ${demoRow(parts, two)}
    ${ex.note ? `<div class="note small">${esc(ex.note)}</div>` : ''}
    <p class="cue">${esc(MOV[parts[0]].cue)}</p>
    <div class="last">${lastHtml}</div>
    <div class="sets">${rows}</div>
    <details class="fold"><summary>Form</summary><div class="parts${two ? ' two' : ''}">${parts.map(stillHtml).join('')}</div>
      ${parts.map(m => `<a class="hist-link" href="#/more/history/${encodeURIComponent(m)}">History: ${esc(m)}</a>`).join('')}
    </details>
  </section>`;
}

function findEx(id) {
  for (const block of BLOCKS) {
    for (const n of [1, 2, 3]) {
      const ex = block.sessions[n].exercises.find(x => x.id === id);
      if (ex) return ex;
    }
  }
  return null;
}

function renderWorkout(n, previewBlock) {
  const previewN = Number(previewBlock);
  const previewing = [1, 2, 3].includes(previewN);
  const idx = previewing ? previewN - 1 : activeBlockIdx();
  const sessions = sessionsFor(idx);
  const p = sessions[Number(n)]; if (!p) return go('#/train');
  const ds = todayStr();
  const back = previewing ? `#/train/preview/${previewN}` : '#/train';
  view().innerHTML = `<div class="topbar"><a class="back" href="${back}" aria-label="Back">‹</a><div style="flex:1"><div class="muted small">${esc(previewing ? BLOCKS[idx].name + ' preview' : blockLabel())} · ${esc(p.mins || 'About 45–55 min')}</div><h1 style="font-size:22px;margin:0">${esc(p.title)}</h1><div class="subt">${esc(p.focus)}</div></div></div>
    <div class="note">${p.exercises.length} exercises. Drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.</div>
    ${!previewing && gymPending(ds) ? '<div class="note">Early session. This does not start the block clock. Block 1, Week 1 still begins on 22 February 2027.</div>' : ''}
    ${previewing ? `<div class="note">Preview only. ${gymPending(ds) ? 'Use Log an early session from Train if you want to record sets. The block clock still starts on 22 February 2027.' : 'Open the current block from Train to log sets.'}</div>${p.exercises.map(ex => previewCard(ex)).join('')}` : `${p.exercises.map(ex => exerciseCard(ex, ds)).join('')}
    <button class="btn" style="margin-top:16px" data-act="finish" data-v="${p.n}">Finish ${esc(p.title)}</button>
    <p class="muted small" style="text-align:center">Every ticked set is saved on this phone straight away. Finishing moves the rotation on.</p>`}`;
  view().dataset.session = String(p.n);
}
function previewCard(ex) {
  const t = target(ex), parts = ex.parts, two = parts.length > 1;
  return `<section class="ex" id="ex-${ex.id}">
    <h3>${esc(parts.join(' + '))}${two ? '<span class="badge ss">Superset</span>' : ''}</h3>
    <div class="target big">${esc(t.text)}</div>
    <div class="muted small">Rest ${ex.rest} s${two ? ' after both' : ''}</div>
    ${demoRow(parts, two)}
    ${ex.note ? `<div class="note small">${esc(ex.note)}</div>` : ''}
    <p class="cue">${esc(MOV[parts[0]].cue)}</p>
    <details class="fold"><summary>Form</summary><div class="parts${two ? ' two' : ''}">${parts.map(stillHtml).join('')}</div></details>
  </section>`;
}

function servesNow() { return [1, 2, 3, 4].includes(Number(settings.serves)) ? Number(settings.serves) : 1; }
function portionToggle() {
  const n = servesNow();
  return `<div class="card"><b class="kicker">Serves</b>
    <div class="muted small" style="margin:4px 0 8px">${n === 1 ? 'One serve for you.' : n + ' serves, handy for batch-cooking shifts.'}</div>
    <div class="seg four" role="tablist" aria-label="Portion multiplier">
      ${[1, 2, 3, 4].map(v => `<button type="button" data-act="serves" data-v="${v}" class="${n === v ? 'on' : ''}">${v}×</button>`).join('')}
    </div></div>`;
}
function mealIdeasHtml() {
  const n = servesNow();
  const meals = ['m1', 'm2', 'm3'].map(id => {
    const sl = MEAL_IDEAS[id];
    return `<div class="card"><b class="kicker">${esc(sl.label)}</b><div class="muted small">${esc(sl.note || 'Pick one.')}</div>
      ${sl.ideas.map(x => `<div class="mealopt"><b>${esc(x.name)}</b><div class="muted small">${esc(scaleKitchen(x.detail, n))}</div></div>`).join('')}</div>`;
  }).join('');
  const snacks = MEAL_IDEAS.snack;
  return meals + `<div class="card"><b class="kicker">Simple quality snacks</b><div class="muted small">Optional add-ins. Keep it to one if you are genuinely hungry.</div>
    <ul class="bul">${snacks.ideas.map(x => `<li><b>${esc(x.name)}</b> — ${esc(scaleKitchen(x.detail, n))}</li>`).join('')}</ul></div>`;
}

function renderFood() {
  const st = dayState();
  const hydro = HYDRATION[st.mode === 'shift' ? st.shift : 'off'];
  const timing = st.mode === 'shift' ? (() => {
    const g = SHIFT_GUIDE[st.shift];
    return `<div class="card hero"><div class="muted small">${esc(g.hours)}</div><h2 style="margin:4px 0 8px">${esc(g.title)} food</h2>
      <ul class="bul">${g.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  })() : `<div class="card hero"><h2 style="margin:0 0 8px">${esc(DAY_OFF_FOOD.title)}</h2>
      <ul class="bul">${DAY_OFF_FOOD.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  view().innerHTML = `<h1>Food</h1>
    <div class="subt">Plain meals. No tracking.</div>
    ${modeToggle(st)}
    ${portionToggle()}
    ${timing}
    <div class="card"><b class="kicker">Hydration and caffeine</b><ul class="bul">${hydro.map(x => `<li>${esc(x)}</li>`).join('')}<li>Pack meals before a shift.</li></ul></div>
    ${mealChecks(st)}
    ${basicsChecks(st)}
    <h2>Meal ideas and swaps</h2>
    ${mealIdeasHtml()}
    <div class="card"><b class="kicker">Keep it simple</b><ul class="bul">${FOOD_CUES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}

const moveTime = ([, s, sides]) => `${s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`}${sides ? ' · both sides' : ''}`;
function hollandMove(x, done) {
  const name = x[0], on = !!done[name];
  return `<li class="${on ? 'done' : ''}"><div class="hollandrow">
      <label class="check"><input type="checkbox" data-act="holland" data-v="${esc(name)}" ${on ? 'checked' : ''}><span><b>${esc(name)}</b><div class="muted small">${esc(moveTime(x))}</div><div class="small" style="margin-top:4px">${esc((MOB[name] && MOB[name].cue) || '')}</div></span></label>
      ${demoBtn(name)}
    </div></li>`;
}
function renderMobility(key) {
  if (key === 'morning') {
    view().innerHTML = `<div class="topbar"><a class="back" href="#/mobility" aria-label="Back">‹</a><div style="flex:1"><h1 style="font-size:22px;margin:0">Morning routines</h1><div class="subt">When you wake, including after a shift.</div></div></div>
      ${morningChoices()}`;
    return;
  }
  if (key === 'koa' || key === 'brian') {
    const r = MORNING.find(x => x.id === key);
    const st = dayState();
    const body = key === 'koa'
      ? `${r.parts.map(p => `<div class="card"><b>${esc(p.h)}</b><ul class="bul small">${p.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
         <div class="note">${esc(r.safety)}</div>`
      : `<div class="card"><ol class="bul">${r.moves.map(x => `<li>${esc(x)} <span class="muted small">1 min</span></li>`).join('')}</ol></div>`;
    view().innerHTML = `<div class="topbar"><a class="back" href="#/mobility/morning" aria-label="Back">‹</a><div style="flex:1"><h1 style="font-size:22px;margin:0">${esc(r.name)}</h1><div class="subt">${esc(r.who)} · ${esc(r.mins)}</div></div></div>
      <div class="note">When you wake. Follow the video.</div>
      <button type="button" class="btn" data-act="demo" data-v="${esc(r.follow)}">${PLAY_ICON}Full Follow-Along Video</button>
      ${body}
      ${morningFinish(st)}`;
    return;
  }
  if (key) {
    const mo = MOBILITY[key]; if (!mo) return go('#/mobility');
    if (key === 'holland') {
      const done = dayState().holland;
      view().innerHTML = `<div class="topbar"><a class="back" href="#/mobility" aria-label="Back">‹</a><div style="flex:1"><h1 style="font-size:22px;margin:0">${esc(mo.name)}</h1><div class="subt">${esc(mo.sub)}</div></div></div>
        <div class="note">One minute each, then 3 min body slaps and tapping. Stay loose, breathe, and follow Mike Holland’s video.</div>
        <button type="button" class="btn" data-act="demo" data-v="${esc(mo.follow)}">${PLAY_ICON}Full Follow-Along Video</button>
        <div class="card"><ol class="moblist hollandlist">${mo.moves.map(x => hollandMove(x, done)).join('')}</ol></div>
        ${morningFinish(dayState())}`;
      return;
    }
    view().innerHTML = `<div class="topbar"><a class="back" href="#/mobility" aria-label="Back">‹</a><div style="flex:1"><h1 style="font-size:22px;margin:0">${esc(mo.name)}</h1><div class="subt">${esc(mo.mins)} · follow the list</div></div></div>
      <div class="note">Breathe slowly. Mild tension is enough. Never force a stretch.</div>
      <div class="card"><ol class="moblist">${mo.moves.map(x => `<li><div class="row between wrap"><b>${esc(x[0])}</b>${demoBtn(x[0])}</div><div class="muted small">${esc(moveTime(x))}</div><div class="small" style="margin-top:4px">${esc((MOB[x[0]] && MOB[x[0]].cue) || '')}</div></li>`).join('')}</ol></div>
      ${key === 'surf' ? `<button class="btn" data-act="mobility-done">Mark surf mobility done</button>` : ''}`;
    return;
  }
  const st = dayState(), ds = todayStr();
  view().innerHTML = `<h1>Mobility</h1>
    <div class="subt">Short daily work, plus a routine when you want more.</div>
    ${hollandTick()}
    ${morningChoices()}
    ${mobilityTick(st)}
    ${postureTick(st, false)}
    ${nightlyTick(ds)}
    <div class="card"><b class="kicker">${esc(POSTURE.title)}</b><ol class="bul small">${POSTURE.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${demoRow(['Prone cobra hold', 'Foam roller T-spine extension'], true)}</div>
    <div class="card"><b class="kicker">${esc(NIGHTLY.title)}</b><div class="small" style="margin-top:6px">${esc(NIGHTLY.cue)}</div>
      ${demoRow(['Long foam roller chest opener'])}</div>
    <h2>Pick a routine</h2>
    <div class="card"><ul class="list">${MOB_ORDER.map(k => `<li><a class="item" href="#/mobility/${k}"><span><b>${esc(MOBILITY[k].name)}</b><br><span class="muted small">${esc(MOBILITY[k].mins)}</span></span><span class="muted small">›</span></a></li>`).join('')}</ul></div>`;
}

function historyDays() {
  const byD = {};
  for (const e of log) { (byD[e.d] || (byD[e.d] = [])).push(e); }
  return Object.keys(byD).sort().reverse().map(d => ({ d, sets: byD[d] }));
}

function renderHistory(m) {
  if (m) {
    const names = namesFor(m);
    const entries = log.filter(e => names.includes(e.m) || e.m === m);
    const days = [...new Set(entries.map(e => e.d))].sort().reverse();
    view().innerHTML = `<div class="topbar"><a class="back" href="#/more/history" aria-label="Back">‹</a><h1 style="font-size:22px;margin:0">${esc(m)}</h1></div>
      <div class="card">${days.length ? `<table class="hist"><tbody>${days.map(d => `<tr><td>${esc(fmt(d, { year: 'numeric' }))}</td><td>${entries.filter(e => e.d === d).sort((a, b) => a.s - b.s).map(e => `${esc(kgLabel(e.kg, e.m))} × ${esc(repLabel(e.r, e.m))}`).join('<br>')}</td></tr>`).join('')}</tbody></table>` : '<div class="muted">No sets logged yet.</div>'}</div>`;
    return;
  }
  const days = historyDays();
  const byM = {};
  for (const e of log) { if (!byM[e.m] || e.d > byM[e.m]) byM[e.m] = e.d; }
  const ms = Object.keys(byM).sort((a, b) => byM[b].localeCompare(byM[a]) || a.localeCompare(b));
  view().innerHTML = `<div class="topbar"><a class="back" href="#/more" aria-label="Back">‹</a><h1 style="font-size:22px;margin:0">History</h1></div>
    <div class="muted small">${log.length} sets logged · ${days.length} days</div>
    <h2>Sessions</h2>
    <div class="card">${days.length ? `<ul class="list">${days.map(({ d, sets }) => {
      const title = sets.find(x => x.session) ? sessionOf(sets.find(x => x.session).session).title : (sets[0].day ? 'Session ' + sets[0].day : 'Logged session');
      return `<li><div class="row between"><b>${esc(fmt(d, { year: 'numeric' }))}</b><span class="muted small">${sets.length} sets</span></div><div class="muted small">${esc(title)}</div></li>`;
    }).join('')}</ul>` : '<div class="muted">Nothing logged yet. Tick a set in a workout and it shows up here.</div>'}</div>
    <h2>Lifts</h2>
    <div class="card">${ms.length ? `<ul class="list">${ms.map(x => `<li><a class="item" href="#/more/history/${encodeURIComponent(x)}"><span>${esc(x)}</span><span class="muted small">${esc(fmt(byM[x]))} ›</span></a></li>`).join('')}</ul>` : '<div class="muted">No lifts yet.</div>'}</div>`;
}

function renderMore(page, arg) {
  if (page === 'history') return renderHistory(arg ? decodeURIComponent(arg) : null);
  if (page === 'rules') {
    view().innerHTML = `<div class="topbar"><a class="back" href="#/more" aria-label="Back">‹</a><h1 style="font-size:22px;margin:0">Simple Rules</h1></div>
      <div class="card"><ul class="bul">${RULES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return;
  }
  if (page === 'posture') {
    return go('#/mobility');
  }
  if (page === 'data') {
    view().innerHTML = `<div class="topbar"><a class="back" href="#/more" aria-label="Back">‹</a><h1 style="font-size:22px;margin:0">Data</h1></div>
      <div class="card"><b>Backup</b><div class="muted small" style="margin:4px 0 10px">Your log lives on this phone only. Export it now and then.</div>
      <div class="grid2"><button class="btn ghost" data-act="export">Export JSON</button><button class="btn ghost" data-act="import">Import JSON</button></div>
      <div class="muted small" style="margin-top:8px">${log.length} sets stored on this phone. Import merges with what’s here.</div></div>
      <div class="card"><b>Reset</b><div class="muted small" style="margin:4px 0 10px">Clears logs, ticks and rotation on this phone.</div>
      <button class="btn ghost" data-act="reset">Reset this phone</button></div>`;
    return;
  }
  view().innerHTML = `<h1>More</h1>
    <div class="card"><ul class="list">
      <li><a class="item" href="#/more/history"><span>History</span><span class="muted small">›</span></a></li>
      <li><a class="item" href="#/more/rules"><span>Simple Rules</span><span class="muted small">›</span></a></li>
      <li><a class="item" href="#/mobility"><span>Mobility and Posture Reset</span><span class="muted small">›</span></a></li>
      <li><a class="item" href="#/more/data"><span>Data Export / Reset</span><span class="muted small">›</span></a></li>
    </ul></div>
    <div class="card small muted">Works offline once installed: Safari → Share → Add to Home Screen. Exercise images from free-exercise-db.</div>`;
}

function exportLog() {
  const data = { app: 'lockie-training', version: 2, exported: new Date().toISOString(), settings, log, rotation: rotation(), days: load(LS.day, {}) };
  const name = `lockie-training-log-${todayStr()}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Log exported');
}
function importLog() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.onchange = async () => {
    try {
      const data = JSON.parse(await inp.files[0].text());
      const incoming = Array.isArray(data) ? data : data.log;
      if (!Array.isArray(incoming)) throw new Error('bad file');
      const map = new Map(log.map(e => [keyOf(e.d, e.m, e.s), e])); let added = 0;
      for (const e of incoming) { if (!e || !e.d || !e.m || typeof e.s !== 'number') continue; const k = keyOf(e.d, e.m, e.s); if (!map.has(k)) added++; map.set(k, e); }
      log = [...map.values()]; saveLog();
      if (data.rotation && [1, 2, 3].includes(data.rotation.next)) saveRotation(data.rotation);
      toast(`Imported: ${added} new set${added === 1 ? '' : 's'}`); route();
    } catch (err) { toast('Could not read that file'); }
  };
  inp.click();
}
function resetAll() {
  if (!confirm('Reset logs, ticks and rotation on this phone?')) return;
  log = []; draft = {}; saveLog(); save(LS.draft, draft);
  localStorage.removeItem(LS.day); localStorage.removeItem(LS.rotation); localStorage.removeItem(LS.timer); localStorage.removeItem(LS.blocks);
  toast('Reset done'); route();
}

function finishSession(n) {
  const ds = todayStr();
  const count = log.filter(x => x.d === ds).length;
  if (!count) { toast('Tick at least one set first'); return; }
  const r = rotation();
  if (!(r.lastDate === ds && r.lastSession === n)) {
    r.lastDate = ds; r.lastSession = n; r.next = nextAfter(n); saveRotation(r);
  }
  toast(`${sessionOf(n).title} saved. Next: ${sessionOf(rotation().next).title}`);
  go('#/today');
}

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'intention') { saveDay({ intention: t.value }); return; }
  if (!t.dataset || !t.dataset.f) return;
  const row = t.closest('.setrow'); const ds = todayStr(), s = Number(row.dataset.set), m = t.dataset.m;
  lockBlockForWorkout();
  const k = keyOf(ds, m, s); draft[k] = Object.assign({}, draft[k], { [t.dataset.f]: t.value }); save(LS.draft, draft);
  const ent = findEntry(ds, m, s);
  if (ent) { const v = t.value === '' ? null : Number(t.value); ent[t.dataset.f === 'kg' ? 'kg' : 'r'] = v; saveLog(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'meal') {
    const st = dayState(); st.meals[t.dataset.v] = t.checked; saveDay({ meals: st.meals }); routeKeep();
  }
  if (t.dataset && t.dataset.act === 'basic') {
    const st = dayState(); st.basics[t.dataset.v] = t.checked; saveDay({ basics: st.basics }); routeKeep();
  }
  if (t.dataset && t.dataset.act === 'holland') {
    const st = dayState(); st.holland[t.dataset.v] = t.checked; saveDay({ holland: st.holland }); routeKeep();
  }
  if (t.dataset && t.dataset.act === 'intention') {
    saveDay({ intention: t.value });
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'tick') {
    unlockAudio();
    const row = b.closest('.setrow'), ex = findEx(row.dataset.ex); if (!ex) return;
    const ds = todayStr(), s = Number(row.dataset.set), parts = ex.parts;
    lockBlockForWorkout();
    if (row.classList.contains('done')) {
      log = log.filter(x => !(x.d === ds && x.s === s && parts.includes(x.m))); saveLog(); row.classList.remove('done');
      $('#ex-' + ex.id).classList.remove('complete'); return;
    }
    for (const m of parts) {
      const kgI = row.querySelector(`input[data-m="${CSS.escape(m)}"][data-f="kg"]`), rI = row.querySelector(`input[data-m="${CSS.escape(m)}"][data-f="r"]`);
      const entry = { d: ds, m, s, kg: kgI.value === '' ? null : Number(kgI.value), r: rI.value === '' ? null : Number(rI.value), session: Number(view().dataset.session) || null, t: Date.now() };
      log = log.filter(x => !(x.d === ds && x.m === m && x.s === s)); log.push(entry);
    }
    saveLog(); row.classList.add('done');
    if (countDoneSets(ex, ds) === ex.sets) $('#ex-' + ex.id).classList.add('complete');
    startRest(ex.rest, parts.join(' + '));
  } else if (act === 'serves') { settings.serves = Number(b.dataset.v); save(LS.settings, settings); routeKeep(); }
  else if (act === 'mode') { saveDay({ mode: b.dataset.v, surf: b.dataset.v === 'shift' ? false : dayState().surf }); routeKeep(); }
  else if (act === 'shift') { saveDay({ mode: 'shift', shift: b.dataset.v, surf: false }); routeKeep(); }
  else if (act === 'surf') { saveDay({ mode: 'off', surf: b.dataset.v === '1' }); routeKeep(); }
  else if (act === 'posture') { saveDay({ posture: !dayState().posture }); routeKeep(); }
  else if (act === 'mobility' || act === 'mobility-done') { saveDay({ mobility: act === 'mobility-done' ? true : !dayState().mobility }); if (act === 'mobility-done') toast('Surf mobility done'); routeKeep(); }
  else if (act === 'nightly') { const ds = todayStr(); setNightly(ds, !nightlyDone(ds)); routeKeep(); }
  else if (act === 'timer-skip') stopRest();
  else if (act === 'timer-add') { if (timer) { timer.end += Number(b.dataset.v) * 1000; timer.total = Math.max(timer.total, (timer.end - Date.now()) / 1000); save(LS.timer, timer); runTimer(); } }
  else if (act === 'export') exportLog();
  else if (act === 'import') importLog();
  else if (act === 'reset') resetAll();
  else if (act === 'finish') finishSession(Number(b.dataset.v));
  else if (act === 'demo') openDemo(b.dataset.v);
  else if (act === 'demo-alt') { renderDemo.pick = b.dataset.v; renderDemo(); }
  else if (act === 'demo-close') closeDemo();
});
document.addEventListener('click', e => { if (e.target.id === 'demo') closeDemo(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDemo(); });

function go(h) { location.hash = h; }
function routeKeep() { const y = scrollY; route.keep = true; route(); scrollTo(0, y); route.keep = false; }
function route() {
  closeDemo();
  const h = location.hash.replace(/^#\/?/, '') || 'today';
  const [p, a, b] = h.split('/');
  const tab = { today: 'today', home: 'today', train: 'train', program: 'train', workout: 'train', preview: 'train', mobility: 'mobility', food: 'food', more: 'more', history: 'more', rules: 'more' }[p] || 'today';
  document.querySelectorAll('.tabs a').forEach(el => el.classList.toggle('on', el.dataset.tab === tab));
  if (p === 'workout') renderWorkout(a);
  else if (p === 'preview') renderWorkout(b, a);
  else if (p === 'train' || p === 'program') renderTrain(a === 'preview' ? b : null);
  else if (p === 'mobility') renderMobility(a);
  else if (p === 'food') renderFood();
  else if (p === 'more') renderMore(a, b);
  else if (p === 'history') renderHistory(a ? decodeURIComponent(a) : null);
  else if (p === 'rules') renderMore('rules');
  else renderToday();
  if (!route.keep) scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
let shownDay = todayStr();
function checkDayRollover() { const t = todayStr(); if (t !== shownDay) { shownDay = t; route(); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkDayRollover(); });
window.addEventListener('pageshow', checkDayRollover);
window.addEventListener('focus', checkDayRollover);
setInterval(checkDayRollover, 30000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && timer && timerIv) runTimer(); });
route();
if (timer && timer.end > Date.now()) runTimer(); else if (timer) { timer = null; localStorage.removeItem(LS.timer); }

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
