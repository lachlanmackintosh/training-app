/* node test/app.test.js — simplified programme, cache bump, forbidden UI terms */
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, JSON, Date, Number, String, Object, Array };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), ctx);
const g = n => vm.runInContext(n, ctx);

let fail = 0;
const t = (n, f) => { try { f(); console.log('ok', n); } catch (e) { fail = 1; console.error('FAIL', n, e.message); } };

t('Brisbane day boundary is 14:00 UTC', () => {
  const bris = g('brisbaneYmd');
  assert.strictEqual(bris(Date.UTC(2026, 9, 13, 13, 59)), '2026-10-13');
  assert.strictEqual(bris(Date.UTC(2026, 9, 13, 14, 0)), '2026-10-14');
  assert.strictEqual(bris(Date.UTC(2026, 11, 31, 14, 30)), '2027-01-01');
});

t('three rotating sessions with arm and ab finishers', () => {
  const S = g('SESSIONS');
  assert.deepStrictEqual(Object.keys(S), ['1', '2', '3']);
  assert.strictEqual(S[1].exercises.length, 7);
  assert.strictEqual(S[2].exercises.length, 6);
  assert.strictEqual(S[3].exercises.length, 7);
  for (const n of [1, 2, 3]) {
    for (const ex of S[n].exercises) {
      assert.ok((ex.sets === 2 || ex.sets === 3) && ex.min && ex.max && ex.rest, ex.id);
      for (const m of ex.parts) assert.ok(g('MOV')[m], m);
    }
  }
  assert.strictEqual(S[1].exercises[0].parts[0], 'Leg Press or Hack Squat');
  assert.strictEqual(S[1].exercises[5].parts[0], 'Cable Lateral Raise');
  const arms = S[1].exercises[6];
  assert.strictEqual(arms.id, 'S1E7');
  assert.strictEqual(arms.parts.join('+'), 'Cable Curl+Rope Pushdown');
  assert.strictEqual(arms.sets, 2);
  assert.strictEqual(arms.min, 10);
  assert.strictEqual(arms.max, 12);
  assert.strictEqual(arms.rest, 60);
  assert.strictEqual(arms.superset, true);
  assert.strictEqual(arms.note, 'Same cable stack as lateral raises — quick 2-set arm finisher.');
  assert.strictEqual(g('MOV')['Cable Curl'].img, 'Cable_Hammer_Curls_-_Rope_Attachment');
  assert.strictEqual(g('MOV')['Rope Pushdown'].img, 'Triceps_Pushdown_-_Rope_Attachment');
  assert.strictEqual(g('VIDEO')['Cable Curl'].id, 'AsAVbj7puKo');
  assert.strictEqual(g('VIDEO')['Rope Pushdown'].id, 'vB5OHsJ3EME');
  assert.strictEqual(S[3].exercises[4].parts.join('+'), 'Cable Curl+Rope Pushdown');
  assert.strictEqual(S[3].exercises[5].parts[0], 'Farmer Carry');
  const abs = S[3].exercises[6];
  assert.strictEqual(abs.id, 'S3E7');
  assert.strictEqual(abs.parts[0], 'Hanging Knee Raise');
  assert.strictEqual(abs.sets, 3);
  assert.strictEqual(abs.min, 8);
  assert.strictEqual(abs.max, 12);
  assert.strictEqual(abs.rest, 60);
  assert.strictEqual(abs.note, 'Curl the pelvis up at the top; slow lowering, no swinging.');
  assert.strictEqual(g('MOV')['Hanging Knee Raise'].img, 'Hanging_Leg_Raise');
  assert.strictEqual(g('MOV')['Hanging Knee Raise'].imgFile, '1.jpg');
  assert.ok(g('MOV')['Hanging Knee Raise'].bw);
  assert.strictEqual(g('VIDEO')['Hanging Knee Raise'].id, 'dPwg1E_ygjc');
  assert.ok(/HANGING KNEE RAISES/.test(g('VIDEO')['Hanging Knee Raise'].title));
  assert.strictEqual(g('MOV')['Leg Extension'].img, 'Leg_Extension');
  assert.ok(/drive the lift strongly/.test(g('MOV')['Leg Extension'].cue));
  assert.ok(/no phone scrolling/.test(g('MOV')['Leg Press or Hack Squat'].cue));
  assert.ok(g('RULES').some(r => /Never miss 2 gym sessions in a row/.test(r)));
  assert.ok(fs.existsSync(path.join(root, 'img/Hanging_Leg_Raise/1.jpg')));
});

t('optional Saturday / Day-Off Bonus stays off the gym rotation', () => {
  const B = g('BONUS');
  assert.strictEqual(B.length, 5);
  assert.strictEqual(B.map(w => w.id).join(), 'sprints,bike,sand,mma,mates');
  assert.strictEqual(B[0].title, 'Sprint-Maxxing — Field Sprints');
  assert.strictEqual(B[0].meta, '25–30 min · Grass or gentle hill');
  assert.ok(B[0].blocks.some(b => /Weeks 1–3: 4 × 40 m/.test(b.lines.join(' '))));
  assert.ok(B[0].blocks.some(b => /Week 7\+: 4–6 × 80 m/.test(b.lines.join(' '))));
  assert.strictEqual(B[1].title, 'Sprint-Maxxing — 10-Min Bike');
  assert.strictEqual(B[2].title, 'Beach / Sand Hill Sprints');
  assert.strictEqual(B[3].title, 'MMA Bag / Shadowbox Rounds');
  assert.strictEqual(B[4].title, 'Mates / Social Sweat');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(app.includes('Optional · Saturday / Day-Off Bonus'));
  assert.ok(app.includes('bonusCards()'));
  assert.ok(app.includes('These never move Session 1 → 2 → 3'));
  assert.ok(!/finishSession[\s\S]{0,200}BONUS/.test(app));
  const blob = JSON.stringify(B);
  assert.ok(!/\bwalks?\b/i.test(blob));
  assert.ok(!/\bHIIT\b/.test(blob));
});

t('mobility keeps surf, hips, shoulders and recovery without neck work', () => {
  const M = g('MOBILITY');
  assert.ok(M.surf && M.hips && M.shoulders && M.recover && M.holland);
  assert.strictEqual(M.holland.moves.length, 10);
  assert.strictEqual(M.holland.name, 'Morning Slaps');
  assert.ok(/Mike Holland's full 13-min routine/.test(M.holland.sub));
  assert.strictEqual(M.holland.moves[9][0], 'Body Slaps / Tapping');
  assert.strictEqual(M.holland.moves[9][1], 180);
  assert.ok(!M.thu);
  const names = Object.values(M).flatMap(s => s.moves.map(x => x[0])).join(' ');
  assert.ok(!/chin tuck|neck CAR|levator/i.test(names));
  assert.ok(g('BASICS').map(b => b.id).join() === 'water,electrolytes,creatine,magnesium');
});

t('food meals are Brekky, Lunch, Dinner with three options each', () => {
  const M = g('MEAL_IDEAS');
  assert.strictEqual(M.m1.label, 'Brekky');
  assert.strictEqual(M.m2.label, 'Lunch');
  assert.strictEqual(M.m3.label, 'Dinner');
  for (const id of ['m1', 'm2', 'm3']) assert.strictEqual(M[id].ideas.length, 3, id);
  assert.ok(M.snack.ideas.length >= 5 && M.snack.ideas.length <= 6);
  assert.ok(M.m1.ideas[0].name === 'Eggs, Sourdough & Fruit');
  assert.ok(M.m2.ideas[2].name === 'Salmon or Tuna Bowl');
  assert.ok(M.m3.ideas[0].name === 'Steak, Potatoes & Greens');
  assert.ok(/3 eggs/.test(M.m1.ideas[0].detail) && /250 g/.test(M.m1.ideas[1].detail));
  assert.ok(/200 g extra-lean beef mince/.test(M.m2.ideas[0].detail));
  assert.ok(/2 boiled eggs/.test(M.snack.ideas[1].detail));
  const blob = JSON.stringify(M);
  assert.ok(!/kcal|protein_g|macros?/i.test(blob));
});

t('portion multiplier scales kitchen quantities cleanly', () => {
  const scale = g('scaleKitchen');
  const M = g('MEAL_IDEAS');
  assert.strictEqual(scale('200 g extra-lean beef mince + 1 cup cooked rice', 2), '400 g extra-lean beef mince + 2 cups cooked rice');
  assert.strictEqual(scale(M.m1.ideas[0].detail, 2), '6 eggs + 4 slices sourdough + 2 big handfuls spinach/tomatoes + 2 kiwis or oranges.');
  assert.strictEqual(scale('cucumber, leafy greens and ¼ avocado.', 2), 'cucumber, leafy greens and ½ avocado.');
  assert.strictEqual(scale('cucumber, leafy greens and ¼ avocado.', 3), 'cucumber, leafy greens and ¾ avocado.');
  assert.strictEqual(scale('cucumber, leafy greens and ¼ avocado.', 4), 'cucumber, leafy greens and 1 avocado.');
  assert.strictEqual(scale('200–220 g lean rump or sirloin', 3), '600–660 g lean rump or sirloin');
  assert.ok(!/\d\.\d{3,}/.test(scale(M.m2.ideas[2].detail, 3)));
  assert.ok(/4 medium potatoes or sweet potatoes/.test(scale(M.m2.ideas[1].detail, 2)));
  assert.ok(/1 kg thick Greek yoghurt/.test(scale(M.m1.ideas[1].detail, 4)));
});

t('every Train and Mobility exercise has a YouTube demo id', () => {
  const V = g('VIDEO');
  const idOk = id => typeof id === 'string' && /^[\w-]{11}$/.test(id);
  const seen = [];
  const check = (name) => {
    const v = V[name];
    assert.ok(v, 'missing demo for ' + name);
    assert.ok(idOk(v.id), name + ' id ' + (v && v.id));
    assert.ok(v.title && v.ch, name + ' needs title and channel');
    seen.push(name);
    for (const alt of v.alts || []) check(alt);
  };
  for (const m of Object.keys(g('MOV'))) check(m);
  for (const n of [1, 2, 3]) {
    for (const ex of g('SESSIONS')[n].exercises) {
      for (const m of ex.parts) assert.ok(V[m] && idOk(V[m].id), ex.id + ' ' + m);
    }
  }
  for (const m of Object.keys(g('MOB'))) check(m);
  for (const mo of Object.values(g('MOBILITY'))) {
    for (const mv of mo.moves) assert.ok(V[mv[0]] && idOk(V[mv[0]].id), mv[0]);
  }
  check('Prone cobra hold');
  check('Foam roller T-spine extension');
  check('Long foam roller chest opener');
  check('Morning Slaps follow-along');
  check('Body Slaps / Tapping');
  check('Hanging Knee Raise');
  assert.strictEqual(V['Morning Slaps follow-along'].id, '2cGkDnj7b6g');
  assert.strictEqual(V['Morning Slaps follow-along'].start, 0);
  assert.strictEqual(V['Lymphatic Hops'].start, 27);
  assert.strictEqual(V['Body Slaps / Tapping'].id, '2cGkDnj7b6g');
  assert.strictEqual(V['Body Slaps / Tapping'].start, 609);
  assert.ok(V['Leg Press or Hack Squat'].alts.includes('Hack Squat'));
  assert.ok(V['Leg Press or Split Squat'].alts.includes('Split Squat'));
  assert.ok(V['Trap Bar Deadlift'].alts.includes('45° Back Extension'));
  assert.ok(V['Trap Bar Deadlift'].alts.includes('Machine RDL'));
  assert.ok(seen.length >= 50, 'expected full demo coverage, got ' + seen.length);
});

t('demo player stays lazy and uses nocookie embeds', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(app.includes('youtube-nocookie.com/embed/'));
  assert.ok(app.includes('rel=0&playsinline=1'));
  assert.ok(app.includes("'&start=' + v.start") || app.includes('&start='));
  assert.ok(app.includes("'&t=' + v.start + 's'") || app.includes('&t='));
  assert.ok(app.includes('v.start != null'));
  assert.ok(app.includes('Open in YouTube') || html.includes('Open in YouTube'));
  assert.ok(html.includes('id="demo"'));
  assert.ok(html.includes('target="_blank"'));
  assert.ok(!/<iframe[\s\S]*youtube/i.test(html));
  assert.ok(!/exerciseCard[\s\S]*<iframe/.test(app));
  assert.ok(app.includes('data-act="demo"') || app.includes("data-act=\"demo\"") || app.includes("act === 'demo'"));
});

t('service worker cache is the simplified build', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.ok(sw.indexOf("baki-v48-arms-abs-bonus") !== -1);
  assert.ok(sw.indexOf('./img/Leg_Extension/0.svg') !== -1);
  assert.ok(sw.indexOf('./img/Hanging_Leg_Raise/1.jpg') !== -1);
  assert.ok(sw.indexOf('./data.js') !== -1);
  assert.ok(sw.indexOf('./food-plan.js') === -1);
  assert.ok(sw.indexOf('./food-log.js') === -1);
  assert.ok(sw.indexOf('./eatout.js') === -1);
});

t('UI files have no nutrition numbers or removed training modes', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(!/inp\.placeholder && !isNaN\(Number\(inp\.placeholder\)\)/.test(app));
  const files = ['index.html', 'app.js', 'data.js', 'manifest.webmanifest'];
  const banned = [
    /\bkcal\b/i, /\bcalories?\b/i, /\bmacros?\b/i, /micronutrient/i,
    /protein_g|carbs_g|fat_g/, /\b\d+\s*g protein\b/i,
    /zone\s*2/i, /\bHIIT\b/, /\b10k\b/i, /\brucks?\b/i,
    /\bwalks?\b/i, /10,?000 steps/i,
    /neck curl|neck extension|neck work/i, /\bshrugs?\b/i, /\bcalves\b|\bcalf raise/i, /\bdips\b/i,
    /mouth tap/i
  ];
  for (const f of files) {
    const txt = fs.readFileSync(path.join(root, f), 'utf8');
    for (const re of banned) assert.ok(!re.test(txt), f + ' matched ' + re);
  }
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('Today') && html.includes('Train') && html.includes('Mobility') && html.includes('Food') && html.includes('More'));
  assert.ok(!html.includes('HIIT'));
});

process.exitCode = fail;
