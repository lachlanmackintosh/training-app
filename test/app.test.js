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

t('six-week blocks keep Block 1 and rotate later blocks', () => {
  const progress = g('blockProgress');
  assert.strictEqual(progress('2026-12-27', '2026-12-27', 3).label, 'Block 1 · Week 1 of 6');
  assert.strictEqual(progress('2026-12-27', '2027-01-03', 3).label, 'Block 1 · Week 2 of 6');
  assert.strictEqual(progress('2026-12-27', '2027-02-06', 3).label, 'Block 1 · Week 6 of 6');
  assert.strictEqual(progress('2026-12-27', '2027-02-07', 3).label, 'Block 2 · Week 1 of 6');
  assert.strictEqual(progress('2026-12-27', '2027-03-21', 3).label, 'Block 3 · Week 1 of 6');
  assert.strictEqual(progress('2026-12-27', '2027-05-02', 3).label, 'Block 1 · Week 1 of 6');
  const B = g('BLOCKS');
  assert.strictEqual(B.length, 3);
  assert.strictEqual(B[0].sessions, g('SESSIONS'));
  const names = block => [1, 2, 3].flatMap(n => block.sessions[n].exercises.flatMap(ex => ex.parts));
  const uniq = arr => [...new Set(arr)];
  const b1 = uniq(names(B[0])), b2 = uniq(names(B[1])), b3 = uniq(names(B[2]));
  const kept2 = b2.filter(x => b1.includes(x));
  const kept3 = b3.filter(x => b1.includes(x));
  assert.ok(kept2.length >= 8 && kept2.length <= 13, 'block 2 kept ' + kept2.length);
  assert.ok(kept3.length >= 8 && kept3.length <= 13, 'block 3 kept ' + kept3.length);
  assert.ok(b2.includes('Standing Calf Raise') || b3.includes('Standing Calf Raise') || b2.includes('Seated Calf Raise') || b3.includes('Seated Calf Raise'));
  assert.ok(b2.includes('Standing Calf Raise'));
  assert.ok(b3.includes('Seated Calf Raise'));
  const side = ['Cable Lateral Raise', 'Machine Lateral Raise', 'Leaning Cable Lateral Raise'];
  assert.ok(b1.some(x => side.includes(x)), 'block 1 needs a side-delt lift');
  assert.ok(b2.some(x => side.includes(x)), 'block 2 needs a side-delt lift');
  assert.ok(b3.some(x => side.includes(x)), 'block 3 needs a side-delt lift');
  assert.ok(!b2.includes('Reverse Pec Deck'));
  assert.ok(!b3.includes('Reverse Pec Deck'));
  for (const same of ['Machine High Row', 'Lying Leg Curl', 'Hammer Curl', 'Lat Pulldown', 'Cable Crunch']) {
    assert.ok(!(b2.includes(same) && b3.includes(same)), same + ' should not sit in both later blocks');
  }
  assert.ok(b3.includes('Machine Crunch'));
  assert.ok(b3.includes('Hack Squat'));
  for (const block of B) {
    assert.strictEqual(Object.keys(block.sessions).join(), '1,2,3');
    assert.strictEqual(block.sessions[1].exercises.length, 7);
    assert.strictEqual(block.sessions[2].exercises.length, 6);
    assert.strictEqual(block.sessions[3].exercises.length, 7);
    const sets = [1, 2, 3].reduce((a, n) => a + block.sessions[n].exercises.reduce((s, ex) => s + ex.sets, 0), 0);
    assert.ok(sets >= 55 && sets <= 62, block.name + ' sets ' + sets);
    for (const n of [1, 2, 3]) {
      for (const ex of block.sessions[n].exercises) {
        for (const m of ex.parts) {
          assert.ok(g('MOV')[m], m);
          assert.ok(g('MOV')[m].img, m + ' image');
          assert.ok(g('VIDEO')[m], m + ' video');
        }
      }
    }
  }
  const swapped = ['Machine High Row', 'Pec Deck', 'Lying Leg Curl', 'Reverse Pec Deck', 'Hammer Curl', 'Overhead Cable Extension', 'Standing Calf Raise', 'Hip Thrust', 'Incline Dumbbell Curl', 'Decline Machine Press', 'Single-Arm Cable Row', 'Seated Calf Raise', 'Cable Fly', 'Machine Lateral Raise', 'Leaning Cable Lateral Raise', 'Hack Squat', 'Straight-Arm Pulldown', 'Cable Preacher Curl', 'Machine Crunch'];
  for (const m of swapped) {
    assert.ok(/chest|back|hamstring|delt|brachialis|triceps|calf|glute|biceps|lats|abs|quad/i.test(g('MOV')[m].cue), m + ' cue names the target');
    const img = g('MOV')[m].img;
    const file = g('MOV')[m].imgFile || '0.jpg';
    assert.ok(fs.existsSync(path.join(root, 'img', img, file)), m + ' missing ' + img);
  }
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(app.includes('lockie.blocks.v1'));
  assert.ok(app.includes('lockie.log.v1'));
  assert.ok(app.includes('Preview blocks'));
  assert.ok(app.includes('workoutInProgress'));
  assert.ok(app.includes('lastTime(m, ds)'));
  assert.ok(!/lastTime\(ex\.id/.test(app));
  assert.ok(app.includes('migrateBlockState'));
  assert.ok(!/st\.start = todayStr\(\)/.test(app));
  assert.ok(app.includes('22 February 2027'));
  assert.ok(app.includes('does not start the block clock'));
  const pec = g('MOV')['Pec Deck'];
  assert.ok(!(pec.aliases || []).includes('Machine Chest Press'));
  assert.ok(!(g('MOV')['Lying Leg Curl'].aliases || []).includes('Seated Leg Curl'));
});

t('Block 1 starts 22 February 2027 and existing block dates migrate', () => {
  assert.strictEqual(g('GYM_START'), '2027-02-22');
  assert.strictEqual(g('INDUCTION').start, '2027-01-11');
  assert.strictEqual(g('INDUCTION').end, '2027-02-21');
  assert.strictEqual(g('INDUCTION').gymStart, '2027-02-22');
  const pending = g('gymPending');
  assert.strictEqual(pending('2026-12-27'), true);
  assert.strictEqual(pending('2027-01-11'), true);
  assert.strictEqual(pending('2027-02-21'), true);
  assert.strictEqual(pending('2027-02-22'), false);
  const progress = g('blockProgress');
  const start = g('GYM_START');
  assert.strictEqual(progress(start, '2027-02-22', 3).label, 'Block 1 · Week 1 of 6');
  assert.strictEqual(progress(start, '2027-02-28', 3).label, 'Block 1 · Week 1 of 6');
  assert.strictEqual(progress(start, '2027-03-01', 3).label, 'Block 1 · Week 2 of 6');
  assert.strictEqual(progress(start, '2027-04-04', 3).label, 'Block 1 · Week 6 of 6');
  assert.strictEqual(progress(start, '2027-04-05', 3).label, 'Block 2 · Week 1 of 6');
  assert.strictEqual(progress(start, '2027-05-17', 3).label, 'Block 3 · Week 1 of 6');
  assert.strictEqual(progress(start, '2027-06-28', 3).label, 'Block 1 · Week 1 of 6');
  const migrate = g('migrateBlockState');
  const fresh = migrate({});
  assert.strictEqual(fresh.start, '2027-02-22');
  const openedEarly = migrate({ start: '2026-12-27' });
  assert.strictEqual(openedEarly.start, '2027-02-22');
  const kept = migrate({ start: '2026-12-20', lockDate: '2026-12-21', lockIdx: 0 });
  assert.strictEqual(kept.start, '2027-02-22');
  assert.strictEqual(kept.lockDate, '2026-12-21');
  assert.strictEqual(kept.lockIdx, 0);
  const already = migrate({ start: '2027-02-22', lockIdx: 1 });
  assert.strictEqual(already.start, '2027-02-22');
  assert.strictEqual(already.lockIdx, 1);
  assert.strictEqual(migrate(null).start, '2027-02-22');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(app.includes('gymPending'));
  assert.ok(app.includes('Gym programme starts Monday 22 February 2027'));
  assert.ok(app.includes('Preview gym sessions'));
  assert.ok(app.includes('Log an early'));
  assert.ok(!/The rotating sessions still fit around those weekdays/.test(app));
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

t('morning routines keep Morning Slaps as the default choice', () => {
  const M = g('MORNING');
  assert.strictEqual(M.map(r => r.id).join(), 'holland,koa,brian');
  assert.strictEqual(M[0].name, 'Morning Slaps');
  assert.ok(M[0].def);
  assert.strictEqual(M[1].name, "Koa's Golden Stack");
  assert.strictEqual(M[1].follow, "Koa's Golden Stack");
  assert.ok(/never in or near water or right before surfing/.test(M[1].safety));
  assert.strictEqual(M[1].parts.map(p => p.h).join(), 'Move,Breath,Meditation');
  assert.strictEqual(M[2].name, "Brian's Morning Flow");
  assert.strictEqual(M[2].moves.length, 7);
  assert.ok(/invisible rope/.test(M[2].moves[0]));
  assert.strictEqual(g('MORNING_FINISH').length, 3);
  const V = g('VIDEO');
  assert.strictEqual(V["Koa's Golden Stack"].id, 'FYXzdbhfUEQ');
  assert.strictEqual(V["Brian's Morning Flow"].id, 'zLpUWvt-ev8');
  assert.ok(V["Koa's Golden Stack"].start == null);
  assert.ok(V["Brian's Morning Flow"].start == null);
  assert.strictEqual(V["Koa's Golden Stack"].title, 'The 15-Minute Practice That Saved My Life: The Golden Stack');
  assert.strictEqual(V["Brian's Morning Flow"].title, '7 minute mobility flow (do this every day)');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(app.includes('When you wake'));
  assert.ok(app.includes('Other morning routines'));
  assert.ok(app.includes('Optional · 3-minute finish'));
  assert.ok(app.includes('Start Morning Slaps'));
  assert.ok(!/getUserMedia|microphone/i.test(app));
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
  for (const block of g('BLOCKS')) {
    for (const n of [1, 2, 3]) {
      for (const ex of block.sessions[n].exercises) {
        for (const m of ex.parts) assert.ok(V[m] && idOk(V[m].id), ex.id + ' ' + m);
      }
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
  check("Koa's Golden Stack");
  check("Brian's Morning Flow");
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
  assert.ok(sw.indexOf("baki-v52-gym-after-induction") !== -1);
  assert.ok(sw.indexOf('./img/Hack_Squat/0.jpg') !== -1);
  assert.ok(sw.indexOf('./img/Ab_Crunch_Machine/0.jpg') !== -1);
  assert.ok(sw.indexOf('./img/Leg_Extension/0.svg') !== -1);
  assert.ok(sw.indexOf('./img/Hanging_Leg_Raise/1.jpg') !== -1);
  assert.ok(sw.indexOf('./img/Standing_Calf_Raises/0.jpg') !== -1);
  assert.ok(sw.indexOf('./img/Seated_Calf_Raise/0.jpg') !== -1);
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
    /neck curl|neck extension|neck work/i, /\bshrugs?\b/i, /\bdips\b/i,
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
