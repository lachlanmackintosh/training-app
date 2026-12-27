/* Lockie Training — simple machine programme for a 4-on / 4-off roster.
   Still images: free-exercise-db (public domain). */

function brisbaneYmd(ms) {
  const d = new Date((ms == null ? Date.now() : Number(ms)) + 10 * 3600 * 1000);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

const APP_HEADING = 'Lockie';
const GYM_START = '2027-02-22';
const INDUCTION = { start: '2027-01-11', end: '2027-02-21', gymStart: GYM_START, label: 'QAS induction · Mon–Fri, 6 weeks from 11 Jan 2027' };

const MOV = {
  'Leg Press or Hack Squat': { img: 'Leg_Press', cue: 'Feet planted, lower until the knees are near 90° without the lower back lifting. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Chest-Supported Machine Row': { img: 'Leverage_Iso_Row', cue: 'Chest on the pad, pull the handles back and squeeze the shoulder blades. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Machine Incline Press': { img: 'Barbell_Incline_Bench_Press_-_Medium_Grip', cue: 'Shoulder blades pinned, lower to the upper chest, press up. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Seated Leg Curl': { img: 'Lying_Hamstring', cue: 'Pad just above the heels, curl all the way, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Lat Pulldown': { img: 'Wide-Grip_Lat_Pulldown', cue: 'Chest up, pull the bar to the upper chest by driving the elbows down. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Wide-grip lat pulldown'] },
  'Cable Lateral Raise': { img: 'Cable_Seated_Lateral_Raise', cue: 'Cable from the low pulley, raise out to shoulder height, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Cable lateral raise'] },
  'Trap Bar Deadlift': { img: 'Trap_Bar_Deadlift', cue: 'Stand centred, hips down, chest up. Push the floor away and stand tall. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true, aliases: ['Trap bar deadlift', '45° Back Extension', 'Machine RDL'] },
  'Machine Shoulder Press': { img: 'Dumbbell_Shoulder_Press', cue: 'Back on the pad, press up until the arms are straight, lower under control. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Seated Cable Row': { img: 'Seated_Cable_Rows', cue: 'Chest up, pull the handle to the stomach, squeeze, let it stretch forward under control. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Close-grip cable row'] },
  'Leg Extension': { img: 'Leg_Extension', imgFile: '0.svg', cue: 'Pad on the lower shin, straighten the knees, squeeze, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Machine Chest Press': { img: 'Dumbbell_Bench_Press', cue: 'Shoulder blades pinned, press the handles forward, lower to chest level. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Cable Crunch': { img: 'Cable_Crunch', cue: 'Kneel, rope by the head. Crunch the ribs down to the hips; hips stay still. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Cable crunch'] },
  'Pull-Ups': { img: 'Pullups', cue: 'Start from a hang, drive the elbows down until the chin clears the bar. Use the assisted machine if needed. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', bw: true, aliases: ['Weighted pull-up'] },
  'Leg Press or Split Squat': { img: 'Split_Squat_with_Dumbbells', cue: 'Leg press, or split squat with the back knee dropping close to the floor. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Face Pull': { img: 'Face_Pull', cue: 'Rope at face height, pull to the eyes with elbows high and thumbs back. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Face pull'] },
  'Cable Curl': { img: 'Cable_Hammer_Curls_-_Rope_Attachment', cue: 'Elbows by the sides, curl up, squeeze, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Rope Pushdown': { img: 'Triceps_Pushdown_-_Rope_Attachment', cue: 'Elbows pinned, push down and spread the rope at the bottom. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', aliases: ['Rope pushdown'] },
  'Farmer Carry': { img: 'Farmers_Walk', cue: 'Heavy bells, stand tall, shoulders down, short quick strides. Don’t let the weights swing. Breathe, sip water, no phone scrolling between sets.', lower: true, metric: 'm', aliases: ['Farmer carry'] },
  'Hanging Knee Raise': { img: 'Hanging_Leg_Raise', imgFile: '1.jpg', cue: 'Hang from a bar, knees together. Curl the pelvis up as the knees rise, then lower slowly with no swinging. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', bw: true },
  'Machine High Row': { img: 'Leverage_High_Row', cue: 'Upper back. Chest on the pad, pull the handles down and back with the elbows high. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Pec Deck': { img: 'Butterfly', cue: 'Mid chest. Sit tall, bring the handles together in front of the chest, then open under control. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Lying Leg Curl': { img: 'Lying_Leg_Curls', cue: 'Hamstrings, hips long. Lie face down, curl the pad toward the glutes, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Reverse Pec Deck': { img: 'Reverse_Machine_Flyes', cue: 'Rear delts. Chest on the pad, open the arms out to the sides, keep the shoulders down. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Hammer Curl': { img: 'Hammer_Curls', cue: 'Brachialis. Palms face each other, curl up, lower slowly. Cable rope is fine. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Overhead Cable Extension': { img: 'Cable_Rope_Overhead_Triceps_Extension', cue: 'Triceps long head. Rope behind the head, elbows point forward, extend up and apart. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Standing Calf Raise': { img: 'Standing_Calf_Raises', cue: 'Calf raise, upper calf. Stand tall, drop the heels for a stretch, rise onto the balls of the feet. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Hip Thrust': { img: 'Barbell_Hip_Thrust', cue: 'Glutes. Upper back on the bench or machine pad, drive the hips up and squeeze at the top. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Incline Dumbbell Curl': { img: 'Incline_Dumbbell_Curl', cue: 'Biceps long head. Sit back on an incline, arms hang, curl without swinging. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Decline Machine Press': { img: 'Leverage_Decline_Chest_Press', cue: 'Lower chest. Press the handles down and slightly together, lower under control. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Single-Arm Cable Row': { img: 'Seated_One-arm_Cable_Pulley_Rows', cue: 'Lats and mid-back, one side at a time. Sit tall, pull the handle to the hip, no twisting. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Seated Calf Raise': { img: 'Seated_Calf_Raise', cue: 'Calf raise, lower calf. Knees bent, drop the heels, then rise and squeeze. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Cable Fly': { img: 'Cable_Crossover', cue: 'Mid chest, long stretch. Soft elbows, bring the handles together in front of the chest. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Machine Lateral Raise': { img: 'Side_Lateral_Raise', cue: 'Side delts. Raise the arms out to shoulder height, lower slowly. Dumbbells are fine if the machine is taken. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Leaning Cable Lateral Raise': { img: 'Bent_Over_Low-Pulley_Side_Lateral', cue: 'Side delts. Lean away from the low cable, raise the handle out to the side, lower slowly. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Hack Squat': { img: 'Hack_Squat', cue: 'Quads. Back on the pad, lower until the thighs are near parallel, drive up without locking the knees hard. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.', lower: true },
  'Straight-Arm Pulldown': { img: 'Straight-Arm_Pulldown', cue: 'Lats, arms long. Soft elbows, pull the bar down to the thighs, let it rise under control. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Cable Preacher Curl': { img: 'Cable_Preacher_Curl', cue: 'Biceps short head. Upper arms on the pad, curl the bar up, lower to a full stretch. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' },
  'Machine Crunch': { img: 'Ab_Crunch_Machine', cue: 'Abs. Sit tall, crunch the ribs toward the hips, return slowly. Cable crunch is fine if the machine is taken. Push close to failure, drive the lift strongly, control the lowering. Breathe, sip water, no phone scrolling between sets.' }
};

const SESSIONS = {
  1: {
    n: 1, title: 'Session 1', focus: 'Legs, back, chest, shoulders, arms', mins: 'about 45–55 min',
    exercises: [
      { id: 'S1E1', parts: ['Leg Press or Hack Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E2', parts: ['Chest-Supported Machine Row'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E3', parts: ['Machine Incline Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E4', parts: ['Seated Leg Curl'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'S1E5', parts: ['Lat Pulldown'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E6', parts: ['Cable Lateral Raise'], sets: 3, min: 12, max: 15, rest: 60 },
      { id: 'S1E7', parts: ['Cable Curl', 'Rope Pushdown'], sets: 2, min: 10, max: 12, rest: 60, superset: true, note: 'Same cable stack as lateral raises — quick 2-set arm finisher.' }
    ]
  },
  2: {
    n: 2, title: 'Session 2', focus: 'Hinge, shoulders, back, legs, chest', mins: 'about 35–45 min',
    exercises: [
      { id: 'S2E1', parts: ['Trap Bar Deadlift'], sets: 3, min: 6, max: 8, rest: 120, note: 'No trap bar? 45° back extension or machine RDL.' },
      { id: 'S2E2', parts: ['Machine Shoulder Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S2E3', parts: ['Seated Cable Row'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'S2E4', parts: ['Leg Extension'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'S2E5', parts: ['Machine Chest Press'], sets: 3, min: 8, max: 10, rest: 90, note: 'Pec deck is fine if the chest press is taken.' },
      { id: 'S2E6', parts: ['Cable Crunch'], sets: 3, min: 12, max: 15, rest: 60 }
    ]
  },
  3: {
    n: 3, title: 'Session 3', focus: 'Pull, legs, chest, arms, carry, abs', mins: 'about 45–55 min',
    exercises: [
      { id: 'S3E1', parts: ['Pull-Ups'], sets: 3, min: 6, max: 10, rest: 90, note: 'Assisted pull-up machine is fine.' },
      { id: 'S3E2', parts: ['Leg Press or Split Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S3E3', parts: ['Machine Chest Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S3E4', parts: ['Face Pull'], sets: 3, min: 12, max: 15, rest: 60 },
      { id: 'S3E5', parts: ['Cable Curl', 'Rope Pushdown'], sets: 3, min: 10, max: 12, rest: 60, superset: true },
      { id: 'S3E6', parts: ['Farmer Carry'], sets: 3, min: 30, max: 40, rest: 75 },
      { id: 'S3E7', parts: ['Hanging Knee Raise'], sets: 3, min: 8, max: 12, rest: 60, note: 'Curl the pelvis up at the top; slow lowering, no swinging.' }
    ]
  }
};

const BLOCK2 = {
  1: {
    n: 1, title: 'Session 1', focus: 'Legs, upper back, mid chest, hams, side delts, arms', mins: 'about 45–55 min',
    exercises: [
      { id: 'B2S1E1', parts: ['Leg Press or Hack Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B2S1E2', parts: ['Machine High Row'], sets: 3, min: 8, max: 10, rest: 90, note: 'Upper back. Chest-supported high row is the same idea if this machine is taken.' },
      { id: 'B2S1E3', parts: ['Pec Deck'], sets: 3, min: 10, max: 12, rest: 75, note: 'Mid chest. Cable fly is fine if the pec deck is taken.' },
      { id: 'B2S1E4', parts: ['Lying Leg Curl'], sets: 3, min: 10, max: 12, rest: 75, note: 'Hamstrings with the hips long. Seated curl is the swap if this machine is taken.' },
      { id: 'B2S1E5', parts: ['Lat Pulldown'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B2S1E6', parts: ['Machine Lateral Raise'], sets: 3, min: 12, max: 15, rest: 60, note: 'Side delts. Dumbbell lateral raise is fine if the machine is taken.' },
      { id: 'B2S1E7', parts: ['Hammer Curl', 'Overhead Cable Extension'], sets: 2, min: 10, max: 12, rest: 60, superset: true, note: 'Brachialis and triceps long head — quick 2-set arm finisher.' }
    ]
  },
  2: {
    n: 2, title: 'Session 2', focus: 'Hinge, shoulders, back, calves, chest, abs', mins: 'about 35–45 min',
    exercises: [
      { id: 'B2S2E1', parts: ['Trap Bar Deadlift'], sets: 3, min: 6, max: 8, rest: 120, note: 'No trap bar? 45° back extension or machine RDL.' },
      { id: 'B2S2E2', parts: ['Machine Shoulder Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B2S2E3', parts: ['Seated Cable Row'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'B2S2E4', parts: ['Standing Calf Raise'], sets: 3, min: 10, max: 15, rest: 60, note: 'Calf raise for the upper calf. Leg press calf press is fine.' },
      { id: 'B2S2E5', parts: ['Machine Chest Press'], sets: 3, min: 8, max: 10, rest: 90, note: 'Pec deck is fine if the chest press is taken.' },
      { id: 'B2S2E6', parts: ['Cable Crunch'], sets: 3, min: 12, max: 15, rest: 60 }
    ]
  },
  3: {
    n: 3, title: 'Session 3', focus: 'Pull, glutes, upper chest, arms, carry, abs', mins: 'about 45–55 min',
    exercises: [
      { id: 'B2S3E1', parts: ['Pull-Ups'], sets: 3, min: 6, max: 10, rest: 90, note: 'Assisted pull-up machine is fine.' },
      { id: 'B2S3E2', parts: ['Hip Thrust'], sets: 3, min: 8, max: 10, rest: 90, note: 'Glutes. Hip-thrust machine or barbell both work.' },
      { id: 'B2S3E3', parts: ['Machine Incline Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B2S3E4', parts: ['Face Pull'], sets: 3, min: 12, max: 15, rest: 60 },
      { id: 'B2S3E5', parts: ['Incline Dumbbell Curl', 'Rope Pushdown'], sets: 3, min: 10, max: 12, rest: 60, superset: true, note: 'Biceps long head, then triceps with the elbows pinned.' },
      { id: 'B2S3E6', parts: ['Farmer Carry'], sets: 3, min: 30, max: 40, rest: 75 },
      { id: 'B2S3E7', parts: ['Hanging Knee Raise'], sets: 3, min: 8, max: 12, rest: 60, note: 'Curl the pelvis up at the top; slow lowering, no swinging.' }
    ]
  }
};

const BLOCK3 = {
  1: {
    n: 1, title: 'Session 1', focus: 'Hack squat, mid-back, lower chest, hams, side delts, arms', mins: 'about 45–55 min',
    exercises: [
      { id: 'B3S1E1', parts: ['Hack Squat'], sets: 3, min: 8, max: 10, rest: 90, note: 'Quads. Leg press is fine if the hack squat is taken.' },
      { id: 'B3S1E2', parts: ['Chest-Supported Machine Row'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B3S1E3', parts: ['Decline Machine Press'], sets: 3, min: 8, max: 10, rest: 90, note: 'Lower chest. Decline press machine, or a slight decline dumbbell press.' },
      { id: 'B3S1E4', parts: ['Seated Leg Curl'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'B3S1E5', parts: ['Straight-Arm Pulldown'], sets: 3, min: 10, max: 12, rest: 75, note: 'Lats with the arms long. Lat pulldown is fine if the cable is taken.' },
      { id: 'B3S1E6', parts: ['Leaning Cable Lateral Raise'], sets: 3, min: 12, max: 15, rest: 60, note: 'Side delts. Lean away from the stack. Behind-the-body cable raise is the same idea.' },
      { id: 'B3S1E7', parts: ['Cable Preacher Curl', 'Rope Pushdown'], sets: 2, min: 10, max: 12, rest: 60, superset: true, note: 'Biceps short head, then triceps — quick 2-set arm finisher.' }
    ]
  },
  2: {
    n: 2, title: 'Session 2', focus: 'Hinge, shoulders, one-arm back, calves, chest, abs', mins: 'about 35–45 min',
    exercises: [
      { id: 'B3S2E1', parts: ['Trap Bar Deadlift'], sets: 3, min: 6, max: 8, rest: 120, note: 'No trap bar? 45° back extension or machine RDL.' },
      { id: 'B3S2E2', parts: ['Machine Shoulder Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B3S2E3', parts: ['Single-Arm Cable Row'], sets: 3, min: 10, max: 12, rest: 75, note: 'Lats and mid-back, one side at a time. Match reps left and right.' },
      { id: 'B3S2E4', parts: ['Seated Calf Raise'], sets: 3, min: 12, max: 15, rest: 60, note: 'Calf raise for the lower calf. Knees stay bent.' },
      { id: 'B3S2E5', parts: ['Machine Chest Press'], sets: 3, min: 8, max: 10, rest: 90, note: 'Pec deck is fine if the chest press is taken.' },
      { id: 'B3S2E6', parts: ['Machine Crunch'], sets: 3, min: 12, max: 15, rest: 60, note: 'Abs. Cable crunch is fine if the machine is taken.' }
    ]
  },
  3: {
    n: 3, title: 'Session 3', focus: 'Pull, legs, chest fly, arms, carry, abs', mins: 'about 45–55 min',
    exercises: [
      { id: 'B3S3E1', parts: ['Pull-Ups'], sets: 3, min: 6, max: 10, rest: 90, note: 'Assisted pull-up machine is fine.' },
      { id: 'B3S3E2', parts: ['Leg Press or Split Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'B3S3E3', parts: ['Cable Fly'], sets: 3, min: 10, max: 12, rest: 75, note: 'Mid chest with a long stretch. Pec deck is fine if the cables are taken.' },
      { id: 'B3S3E4', parts: ['Face Pull'], sets: 3, min: 12, max: 15, rest: 60 },
      { id: 'B3S3E5', parts: ['Cable Curl', 'Overhead Cable Extension'], sets: 3, min: 10, max: 12, rest: 60, superset: true, note: 'Biceps, then triceps long head.' },
      { id: 'B3S3E6', parts: ['Farmer Carry'], sets: 3, min: 30, max: 40, rest: 75 },
      { id: 'B3S3E7', parts: ['Hanging Knee Raise'], sets: 3, min: 8, max: 12, rest: 60, note: 'Curl the pelvis up at the top; slow lowering, no swinging.' }
    ]
  }
};

const BLOCKS = [
  { n: 1, name: 'Block 1', sessions: SESSIONS },
  { n: 2, name: 'Block 2', sessions: BLOCK2 },
  { n: 3, name: 'Block 3', sessions: BLOCK3 }
];
const BLOCK_WEEKS = 6;

function ymdDiffDays(startYmd, todayYmd) {
  const a = String(startYmd).split('-').map(Number), b = String(todayYmd).split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
}
function blockProgress(startYmd, todayYmd, blockCount) {
  const count = blockCount || (typeof BLOCKS !== 'undefined' ? BLOCKS.length : 3);
  const days = Math.max(0, ymdDiffDays(startYmd, todayYmd));
  const span = BLOCK_WEEKS * 7;
  const idx = Math.floor(days / span) % count;
  const week = Math.floor((days % span) / 7) + 1;
  return { idx, block: idx + 1, week, days, label: 'Block ' + (idx + 1) + ' · Week ' + week + ' of 6' };
}
function gymPending(todayYmd) {
  return String(todayYmd || '') < GYM_START;
}
function migrateBlockState(st) {
  const next = Object.assign({}, st && typeof st === 'object' && !Array.isArray(st) ? st : {});
  next.start = GYM_START;
  return next;
}

const BONUS = [
  {
    id: 'sprints',
    title: 'Sprint-Maxxing — Field Sprints',
    meta: '25–30 min · Grass or gentle hill',
    blocks: [
      { h: 'Warm-up (10 min)', lines: ['2 easy jog laps, leg swings 10 e/s (front/back + side-to-side), high knees 2×20 m, skips 2×20 m, pogo hops 2×20, build-up runs at 60%, 70%, 80%.'] },
      { h: 'The Sprints', note: 'Full 3-min easy recovery — speed, not puffing.', lines: ['Weeks 1–3: 4 × 40 m @ 80% · 3 min rest', 'Weeks 4–6: 4–5 × 60 m @ 90% · 3 min rest', 'Week 7+: 4–6 × 80 m @ full send · 3 min rest'] },
      { h: 'Cool-down', lines: ['1 easy lap.'] },
      { h: 'Rules', lines: ['Sprint fresh on a Day Off (never after heavy legs). Start on grass or a gentle hill for Weeks 1–3. Stop immediately if a hamstring feels tight or grabby.'] }
    ]
  },
  {
    id: 'bike',
    title: 'Sprint-Maxxing — 10-Min Bike',
    meta: '10 min · Spin or air bike',
    blocks: [
      { h: 'The session', lines: ['3 min easy spin warm-up → 2–3 × 20 sec all-out (heavy resistance) with 2–3 min super-easy spin recovery between each → 2 min easy cool-down.'] },
      { h: 'Note', lines: ['Best joint-friendly swap for rain, tired post-shift weeks, or heavy legs.'] }
    ]
  },
  {
    id: 'sand',
    title: 'Beach / Sand Hill Sprints',
    meta: '20–25 min · Gold Coast beach',
    blocks: [
      { h: 'The session', lines: ['8–10 min dynamic warm-up → 6–8 × 15–20 sec soft-sand or dune sprints (easy recovery back to the start, 90–120 s rest) → optional ocean plunge/swim.'] }
    ]
  },
  {
    id: 'mma',
    title: 'MMA Bag / Shadowbox Rounds',
    meta: '20–25 min · Combat conditioning',
    blocks: [
      { h: 'The session', lines: ['5 min shadowbox & shoulder/hip warm-up → 5 × 3-min rounds (heavy bag, pads, or shadowboxing; 1 min rest between rounds) → 2-min core finisher.'] }
    ]
  },
  {
    id: 'mates',
    title: 'Mates / Social Sweat',
    meta: '30–45 min · Wildcard',
    blocks: [
      { h: 'Coach Kyle’s Saturday wildcard', lines: ['Jump into a group fitness class, boxing/BJJ session, touch footy, or a social 5 km run with mates. Keep it fun, no pressure.'] }
    ]
  }
];

const SHIFT_GUIDE = {
  day: {
    title: 'Day shift',
    hours: '12 hours',
    lines: [
      'Protein-rich breakfast before you leave.',
      'Pack a main meal and a simple protein snack for the shift.',
      'Normal dinner at home after.',
      'Keep coffee to the morning.'
    ]
  },
  arvo: {
    title: 'Arvo shift',
    hours: '12 hours',
    lines: [
      'Solid meal before the shift.',
      'Pack a main meal and a protein snack for the shift.',
      'Light protein meal after if you need it.',
      'Cut caffeine before mid-shift.'
    ]
  },
  night: {
    title: 'Night shift',
    hours: '12 hours',
    lines: [
      'Real dinner before the shift.',
      'Light protein snack mid-shift.',
      'No coffee in the second half of night shift.',
      'Light meal after, then straight to sleep.'
    ]
  }
};

const MEAL_IDEAS = {
  m1: {
    label: 'Brekky',
    ideas: [
      { name: 'Eggs, Sourdough & Fruit', detail: '3 eggs + 2 slices sourdough + 1 big handful spinach/tomatoes + 1 kiwi or orange.' },
      { name: 'Greek Yoghurt Bowl', detail: '250 g thick Greek yoghurt + 1 cup mixed berries + 1 tbsp pumpkin/chia seeds + cinnamon + light drizzle honey.' },
      { name: 'Lean Beef & Egg Scramble', detail: '150 g extra-lean beef mince + 2 eggs + spinach and herbs.' }
    ]
  },
  m2: {
    label: 'Lunch',
    note: 'Batch-cook and pack for a shift.',
    ideas: [
      { name: 'Lean Beef Mince & Rice Bowl', detail: '200 g extra-lean beef mince + 1 cup cooked rice + 2 cups broccoli/greens and capsicum + herbs/spices.' },
      { name: 'Chicken, Potato & Greens', detail: '200 g chicken breast or thigh + 2 medium potatoes or sweet potato + 2 cups greens + olive oil and lemon.' },
      { name: 'Salmon or Tuna Bowl', detail: '180 g salmon, or 1 large tin of salmon or tuna, + 1 cup cooked rice + cucumber, leafy greens and ¼ avocado.' }
    ]
  },
  m3: {
    label: 'Dinner',
    ideas: [
      { name: 'Steak, Potatoes & Greens', detail: '200–220 g lean rump or sirloin + 2 medium potatoes or sweet potato + 2 cups steamed greens.' },
      { name: 'Beef Mince & Veg Skillet', detail: '200 g extra-lean beef mince + zucchini, spinach, onion and garlic over 1 cup cooked rice or mash.' },
      { name: 'Chicken or Fish Traybake', detail: '200 g chicken or fish + sweet potato, carrots, zucchini and greens.' }
    ]
  },
  snack: {
    label: 'Optional snack',
    ideas: [
      { name: 'Fresh fruit', detail: '1–2 pieces: kiwi, orange, banana, or berries.' },
      { name: 'Boiled eggs', detail: '2 boiled eggs.' },
      { name: 'Greek yoghurt', detail: '150 g Greek yoghurt.' },
      { name: 'Beef biltong or jerky', detail: '30–40 g clean beef biltong.' },
      { name: 'Sardines or tuna', detail: '1 small tin.' },
      { name: 'Raw almonds or macadamias', detail: '1 small handful (20–25 g).' }
    ]
  }
};

function formatKitchenQty(n) {
  const q = Math.round(Number(n) * 4) / 4;
  const whole = Math.floor(q + 1e-9);
  const frac = Math.round((q - whole) * 4);
  const mark = ['', '¼', '½', '¾'][frac] || '';
  if (!mark) return String(whole);
  return (whole ? String(whole) : '') + mark;
}
function formatKitchenGrams(text) {
  return String(text).replace(/\b(\d{4,}) g\b/g, (_, g) => {
    const n = Number(g);
    return n % 1000 === 0 ? (n / 1000) + ' kg' : g + ' g';
  });
}
function scaleKitchen(text, mult) {
  const m = [1, 2, 3, 4].includes(Number(mult)) ? Number(mult) : 1;
  if (m === 1) return formatKitchenGrams(text);
  let out = String(text);
  out = out.replace(/(\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))?|[¼½¾]/g, (all, a, b) => {
    if (all === '¼' || all === '½' || all === '¾') return formatKitchenQty(({ '¼': 0.25, '½': 0.5, '¾': 0.75 }[all]) * m);
    if (b) return formatKitchenQty(Number(a) * m) + '–' + formatKitchenQty(Number(b) * m);
    return formatKitchenQty(Number(a) * m);
  });
  const many = '(?:[2-9]|\\d{2,})(?:–(?:[2-9]|\\d{2,}))?';
  out = out.replace(new RegExp('\\b(' + many + ') cup\\b', 'g'), '$1 cups');
  out = out.replace(new RegExp('\\b(' + many + ') egg\\b', 'g'), '$1 eggs');
  out = out.replace(new RegExp('\\b(' + many + ') slice\\b', 'g'), '$1 slices');
  out = out.replace(new RegExp('\\b(' + many + ') (large |small )?tin\\b', 'g'), '$1 $2tins');
  out = out.replace(new RegExp('\\b(' + many + ') piece\\b', 'g'), '$1 pieces');
  out = out.replace(new RegExp('\\b(' + many + ') (big |small )?handful\\b', 'g'), '$1 $2handfuls');
  out = out.replace(new RegExp('\\b(' + many + ') kiwi or orange\\b', 'g'), '$1 kiwis or oranges');
  out = out.replace(new RegExp('\\b(' + many + ') avocado\\b', 'g'), '$1 avocados');
  out = out.replace(/\bsweet potato\b/g, 'sweet potatoes');
  out = out.replace(/\b1 sweet potatoes\b/g, '1 sweet potato');
  return formatKitchenGrams(out.replace(/\s+/g, ' ').trim());
}

const DAY_OFF_FOOD = {
  title: 'Day off',
  lines: [
    'Brekky after you wake, protein first.',
    'Lunch around the middle of the day.',
    'Dinner in the evening.',
    'Optional snack only if genuinely hungry.',
    'Coffee in the morning. Water as the default drink.'
  ]
};

const FOOD_CUES = [
  'Lean protein first at every meal.',
  'Whole foods: fruit, veg, potatoes or rice, olive oil, herbs and spices.',
  'Pick one option per meal. Lunch is built to batch-cook and pack.',
  'Watch sneaky liquid extras: multiple milky coffees or juice.',
  'Pack meals before a shift. Keep a water bottle on you.'
];

const HYDRATION = {
  day: ['Water through the shift.', 'Coffee in the morning only.'],
  arvo: ['Water through the shift.', 'Cut caffeine before mid-shift.'],
  night: ['Water through the shift.', 'No coffee in the second half of night shift.'],
  off: ['Water through the day.', 'Coffee in the morning.']
};

const BASICS = [
  { id: 'water', label: 'Water', hint: 'Bottle with you. Sip through the day or shift.' },
  { id: 'electrolytes', label: 'Electrolytes', hint: 'Handy on long shifts, after surf, or when you sweat a lot.' },
  { id: 'creatine', label: 'Creatine', hint: 'Daily habit. Mix it in water and tick it off.' },
  { id: 'magnesium', label: 'Magnesium', hint: 'Evening habit, especially after nights or hard sessions.' }
];

const MOB = {
  'Cat-cow': { img: 'Cat_Stretch', cue: 'On hands and knees. Breathe in, drop the belly and look up. Breathe out, round the back. Slow.' },
  '90/90 hip switch': { cue: 'Sit with both knees bent at 90°. Rotate both knees to the other side and back, chest tall.' },
  'Couch stretch': { cue: 'Back knee against a wall or couch, shin up the wall, front foot forward. Squeeze the bum and stay tall.' },
  'Hip CARs': { cue: 'On hands and knees, or standing holding a wall. Draw the biggest, slowest circle you can with the knee.' },
  'Deep squat hold': { cue: 'Feet shoulder width, toes out a little. Sit as low as you can, heels down. Chest tall, breathe.' },
  'Frog stretch': { cue: 'On all fours, knees wide. Rock the hips back slowly until the inner thighs stretch.' },
  'Pigeon stretch': { cue: 'Front shin across in front of you, back leg long. Stay tall or fold forward over the front leg.' },
  'Cossack squat': { cue: 'Wide stance. Sit into one hip, other leg straight, toes up. Shift across. Hold a post if needed.' },
  'Half-kneeling hip flexor stretch': { img: 'Kneeling_Hip_Flexor', cue: 'Kneel on one knee. Squeeze the back-leg glute and tuck the pelvis under, then shift forward a little.' },
  "World's greatest stretch": { img: 'Worlds_Greatest_Stretch', cue: 'Big lunge, hands inside the front foot. Drop the elbow, then rotate and reach that arm to the ceiling.' },
  'Pancake stretch': { img: 'The_Straddle', cue: 'Legs wide, knees pointing up. Sit tall, hinge forward from the hips. Sit on a cushion if the back rounds.' },
  'Kneeling hamstring stretch': { cue: 'Half-kneel, front leg straight, toes up. Back flat, hinge from the hips until the hamstring stretches.' },
  'Strap hamstring stretch': { img: 'Lying_Hamstring', cue: 'Lie on your back, strap or towel around one foot. Pull the straight leg up. Other leg flat.' },
  'Shoulder CARs': { cue: 'Stand tall. Slowly draw the biggest circle you can with a straight arm, body still. Both ways.' },
  'Thread the needle': { cue: 'On all fours. Slide one arm under the body, rest the shoulder down, then open and reach that arm up.' },
  'Open book': { cue: 'Lie on your side, knees bent, arms together. Open the top arm across, eyes follow the hand. Knees stay together.' },
  'Bench lat stretch': { cue: 'Kneel in front of a bench, elbows on it. Sit the hips back and drop the chest.' },
  'Stick shoulder pass-through': { cue: 'Wide grip on a broomstick, arms straight. Lift it over the head and behind, then back.' },
  'Foam roller T-spine extension': { cue: 'Roller across the upper back, hands support the head. Arch back over it and breathe out. Not on the lower back.' },
  'Doorway pec stretch': { img: 'One_Arm_Against_Wall', cue: 'Forearm on the door frame, elbow at shoulder height. Step through until the chest stretches.' },
  'Prone Y-T-W': { cue: 'Lie face down, thumbs up. Lift the arms into a Y, then a T, then a W. Shoulder blades down and back.' },
  'Band pull-apart': { cue: 'Arms straight at chest height. Pull the band apart until it touches the chest. Slow return.' },
  'Wall angel': { cue: 'Back, head and hips on the wall, arms in a W. Slide the arms up and down slowly. Ribs down.' },
  'Knee-to-wall ankle mobilisation': { cue: 'Foot a hand’s width from the wall. Drive the knee forward, heel stays down. Rock in and out.' },
  'Ankle CARs': { img: 'Ankle_Circles', cue: 'Sit, or stand on one leg. Draw slow, big circles with the foot, shin still.' },
  'Goblet squat pry': { img: 'Goblet_Squat', cue: 'Hold a kettlebell at the chest and squat deep. Ease the knees out with the elbows. Breathe.' },
  "Child's pose": { img: 'Childs_Pose', cue: 'Kneel, big toes together, knees wide. Sit back on the heels and reach the arms forward.' },
  'Supine twist': { cue: 'Lie on your back, one knee across the body, other leg long. Arms out wide, shoulders down.' },
  'Downward dog': { cue: 'Hands and feet on the floor, hips high. Bend the knees as needed to keep the back long.' },
  'Crocodile breathing': { cue: 'Lie face down, forehead on the hands. Breathe slowly into the belly so the lower back rises.' },
  'Happy baby': { cue: 'Lie on your back, hold the outsides of the feet, knees wide. Gently draw the knees down.' },
  'Sphinx pose': { cue: 'Lie face down, forearms under the shoulders. Lift the chest gently, shoulders down.' },
  'Inchworm': { img: 'Inchworm', cue: 'Stand, bend down and take the hands out to a plank. Bring the feet in toward the hands.' },
  'Semi-supine rest': { cue: 'Lie on your back, knees bent, feet flat, a book under the head. Let the back lengthen and rest.' },
  'Cobra to downward dog': { cue: 'Lie face down, press into a gentle cobra, then push the hips up and back. Slow and smooth.' },
  'Slow pop-up': { cue: 'Lie flat, hands under the chest. In one move, pop to surf stance. Land quietly, no knee down.' },
  'Prone cobra hold': { cue: 'Lie face down, arms by the sides. Squeeze the shoulder blades back and down, lift the chest a few centimetres. Breathe and hold.' },
  'Long foam roller chest opener': { cue: 'Lie lengthways on a long foam roller, head and tailbone on it, knees bent. Arms out, palms up. Slow breaths.' },
  'Lymphatic Hops': { cue: 'Light bounce on the balls of the feet. Shake the wrists and arms loose to wake up circulation.' },
  'Body Waves': { cue: 'Fluid spinal wave from knees through hips, chest and neck. Bounce. Don’t force.' },
  'Arm Swings': { cue: 'Relaxed rhythmic swings opening the chest and shoulders. Exhale to drop tension.' },
  'Trunk Twists': { cue: 'Loose rotational twists. Let the arms slap lightly around the ribs and lower back.' },
  'Dead Arms': { cue: 'Completely relaxed arms, driven from hip and torso rotation, to reset the nervous system.' },
  'Golf Swings': { cue: 'Rotational swings with a strong exhale on the swing-through for thoracic mobility.' },
  'Marches': { cue: 'Crisp high-knee marches with opposite arm drive to wake up the hips and coordination.' },
  'Ballet Squats': { cue: 'Wide-stance smooth squats opening groin, hips and ankles. Steady breath.' },
  'Horse Stance': { cue: 'Grounded wide isometric hold. Tall spine, slow nasal breaths.' },
  'Body Slaps / Tapping': { cue: 'Brisk open-palm slaps and tapping across chest, shoulders, arms, ribs and lower back to wake up blood flow and energy.' }
};

const MOBILITY = {
  surf: { name: 'Surf mobility', mins: 'about 10 min', daily: true, moves: [["World's greatest stretch", 60, 'sides'], ['Open book', 120, 'sides'], ['Cobra to downward dog', 90], ['90/90 hip switch', 90, 'sides'], ['Deep squat hold', 60], ['Shoulder CARs', 60, 'sides'], ['Slow pop-up', 90]] },
  hips: { name: 'Hips', mins: 'about 15 min', moves: [['Cat-cow', 60], ['90/90 hip switch', 120], ['Half-kneeling hip flexor stretch', 120, 'sides'], ['Couch stretch', 120, 'sides'], ['Hip CARs', 120, 'sides'], ['Deep squat hold', 90], ['Doorway pec stretch', 60], ['Semi-supine rest', 120]] },
  shoulders: { name: 'Shoulders + T-spine', mins: 'about 15 min', moves: [['Shoulder CARs', 120, 'sides'], ['Foam roller T-spine extension', 90], ['Open book', 120, 'sides'], ['Thread the needle', 120, 'sides'], ['Bench lat stretch', 90], ['Stick shoulder pass-through', 60], ['Doorway pec stretch', 90, 'sides'], ['Prone Y-T-W', 90], ['Band pull-apart', 60], ['Semi-supine rest', 90]] },
  hams: { name: 'Hips + hamstrings', mins: 'about 15 min', moves: [['Cat-cow', 60], ['Strap hamstring stretch', 120, 'sides'], ['Kneeling hamstring stretch', 120, 'sides'], ['Pancake stretch', 120], ['Frog stretch', 90], ['Pigeon stretch', 120, 'sides'], ['Cossack squat', 90], ['Wall angel', 60], ['Semi-supine rest', 90]] },
  flow: { name: 'Full-body flow', mins: 'about 15 min', moves: [['Cat-cow', 60], ['Inchworm', 60], ["World's greatest stretch", 120, 'sides'], ['Downward dog', 60], ['90/90 hip switch', 90], ['Thread the needle', 90, 'sides'], ['Deep squat hold', 90], ['Shoulder CARs', 90, 'sides'], ['Hip CARs', 90, 'sides'], ['Wall angel', 60], ['Semi-supine rest', 90]] },
  ankles: { name: 'Ankles + squat depth', mins: 'about 12 min', moves: [['Ankle CARs', 90, 'sides'], ['Knee-to-wall ankle mobilisation', 120, 'sides'], ['Goblet squat pry', 120], ['Deep squat hold', 120], ['Frog stretch', 90], ['Couch stretch', 90, 'sides'], ['Foam roller T-spine extension', 60], ['Semi-supine rest', 90]] },
  recover: { name: 'Recovery flow', mins: 'about 12 min', moves: [['Crocodile breathing', 90], ['Cat-cow', 60], ["Child's pose", 90], ['Sphinx pose', 60], ['Supine twist', 120, 'sides'], ['Happy baby', 60], ['Pigeon stretch', 120, 'sides'], ['Strap hamstring stretch', 90, 'sides'], ['Semi-supine rest', 180]] },
  holland: { name: 'Morning Slaps', mins: '13 min', sub: "Mike Holland's full 13-min routine · lymphatic hops, mobility & slaps", daily: true, follow: 'Morning Slaps follow-along', moves: [['Lymphatic Hops', 60], ['Body Waves', 60], ['Arm Swings', 60], ['Trunk Twists', 60], ['Dead Arms', 60], ['Golf Swings', 60], ['Marches', 60], ['Ballet Squats', 60], ['Horse Stance', 60], ['Body Slaps / Tapping', 180]] }
};
const MOB_ORDER = ['holland', 'surf', 'hips', 'shoulders', 'hams', 'flow', 'ankles', 'recover'];
const MORNING = [
  { id: 'holland', name: 'Morning Slaps', who: 'Mike Holland', mins: '13 min', sub: "Mike Holland's full 13-min routine · lymphatic hops, mobility & slaps", follow: 'Morning Slaps follow-along', def: true },
  { id: 'koa', name: "Koa's Golden Stack", who: 'Koa Smith', mins: 'about 15–20 min', sub: 'Move, breath, then a short meditation.', follow: "Koa's Golden Stack",
    parts: [
      { h: 'Move', lines: ['Hops, arm swings front and side, hip hinges, floor rotations, gentle spine movement, 5 slow squats.'] },
      { h: 'Breath', lines: ['Seated breathing rounds with short breath holds.'] },
      { h: 'Meditation', lines: ['Hands on heart, forgiveness, then name five things you are grateful for. Optional journaling.'] }
    ],
    safety: 'Do breath holds seated or lying down, never in or near water or right before surfing.'
  },
  { id: 'brian', name: "Brian's Morning Flow", who: 'Brian Pruett', mins: '7 min', sub: 'Seven moves, 1 minute each.', follow: "Brian's Morning Flow",
    moves: [
      'Body bounces, like skipping with an invisible rope, with sharp nose exhales.',
      'Trunk twists.',
      'Downward dog to upward dog.',
      'Straddle stretch with toe touches.',
      '90/90 hip openers.',
      'Cossack stretch.',
      'Windshield wipers.'
    ]
  }
];
const MORNING_FINISH = [
  '1 minute of slow, gentle nose breathing, seated.',
  "1 minute to name 3 things you're grateful for.",
  '1 minute to set one intention for the day. A short note or voice memo is fine.'
];
const NIGHTLY = { title: 'Foam roll before bed', mins: '5+ min', cue: MOB['Long foam roller chest opener'].cue };

const RULES = [
  'Three full-body gym sessions on days off. Rotate Session 1 → 2 → 3, then back to 1. Optional Saturday / Day-Off Bonus work never moves that rotation.',
  'Every 6 weeks the exercises rotate to a new block. Same simple machines and cables, close to failure, about 45–60 min max.',
  'Push every working set close to failure. Drive the lift strongly, control the lowering.',
  'Never miss 2 gym sessions in a row.',
  'Surfing is your cardio.',
  'Protein first at every meal. 80/20 whole foods.',
  'No nutrition tracking. Use the kitchen portions, eat the meals, tick the boxes.',
  'This is a 5-year plan. Keep it simple enough to last.',
  'Blood-pressure-friendly caffeine and hydration: coffee in the first half of the day or shift, water as the default drink.',
  'On a shift day, eat for the shift. Gym waits for a day off.',
  'After a night shift, Off Day 1 can be a surf or recovery day.'
];

const POSTURE = {
  title: 'Posture Reset',
  mins: '5 min',
  steps: [
    'Prone cobra: lie face down, arms by your sides. Squeeze the shoulder blades back and down, lift the chest a few centimetres, thumbs out. Neck long, look at the floor. Breathe and hold, or do a few slow reps.',
    'Thoracic foam roll: roller across the upper back, hands behind the head, gently extend over the roller. Keep the ribs down. A few slow breaths on each spot.'
  ]
};

/* Demo videos. Each ID was checked with YouTube oEmbed (HTTP 200 + title match)
   and a youtube-nocookie embed load. Players mount only after a Demo tap. */
const VIDEO = {
  'Leg Press or Hack Squat': { id: 'IZxyjW7MPJQ', title: 'How To: Seated Leg Press (Cybex)', ch: 'ScottHermanFitness', alts: ['Hack Squat'] },
  'Hack Squat': { id: '0tn5K9NlCfo', title: 'Hack Squat | Exercise Guide', ch: 'Bodybuilding.com' },
  'Chest-Supported Machine Row': { id: '4dvA2Lq2eGM', title: 'How To: Neutral Grip Chest Supported Row Machine', ch: 'Fitness Lab' },
  'Machine Incline Press': { id: 'ocWA1FA6AkI', title: 'How To: Hammer Strength Incline Chest Press Machine', ch: "Gold's Gym Newburgh/Middletown" },
  'Seated Leg Curl': { id: 'ELOCsoDSmrg', title: 'How To: Seated Leg Curl (Cybex)', ch: 'ScottHermanFitness' },
  'Lat Pulldown': { id: 'lueEJGjTuPQ', title: 'Wide-Grip Lat Pulldown | Back Exercise Guide', ch: 'Bodybuilding.com' },
  'Cable Lateral Raise': { id: 'mak2T0SFh8Y', title: 'How to: Cable Lateral Raise | Execution Series | PhysiqueDevelopment.com', ch: 'Physique Development' },
  'Trap Bar Deadlift': { id: 'WzvsIU9FW60', title: 'Trap Bar Deadlifts (How to)', ch: 'Trainer Hub', alts: ['45° Back Extension', 'Machine RDL'] },
  '45° Back Extension': { id: 'ph3pddpKzzw', title: 'How to Do Back Extensions', ch: 'LIVESTRONG' },
  'Machine RDL': { id: '5bJEigM5iVg', title: 'FIX Your RDL Form! (Ultimate Romanian Deadlift Tutorial)', ch: 'Squat University' },
  'Machine Shoulder Press': { id: 'LsXqydtXMos', title: "Gold's Gym Workout Tutorials ⎮ Shoulder Press Machine", ch: 'The Gym at Milford & Norton' },
  'Seated Cable Row': { id: '7o2oolbmzeI', title: 'How To: Seated Cable Low-Row || PERFECT FORM', ch: 'ScottHermanFitness' },
  'Leg Extension': { id: 'YyvSfVjQeL0', title: 'How To: Leg Extension (Cybex)', ch: 'ScottHermanFitness' },
  'Machine Chest Press': { id: 'sqNwDkUU_Ps', title: 'How To Use The Chest Press Machine', ch: 'PureGym' },
  'Cable Crunch': { id: '3qjoXDTuyOE', title: 'Cable Crunch - Abs / Core Exercise - Bodybuilding.com', ch: 'Bodybuilding.com' },
  'Pull-Ups': { id: 'SNj2kLhMV70', title: 'How To Do A Proper Pull Up', ch: 'Dan Jeong' },
  'Leg Press or Split Squat': { id: 'IZxyjW7MPJQ', title: 'How To: Seated Leg Press (Cybex)', ch: 'ScottHermanFitness', alts: ['Split Squat'] },
  'Split Squat': { id: '2C-uNgKwPLE', title: 'How To: Bulgarian Split Squat', ch: 'ScottHermanFitness' },
  'Face Pull': { id: 'rep-qVOkqgk', title: 'How To: Face Pull', ch: 'ScottHermanFitness' },
  'Cable Curl': { id: 'AsAVbj7puKo', title: 'How To: Outside Grip Cable EZ-Curls (LF Cable)', ch: 'ScottHermanFitness' },
  'Rope Pushdown': { id: 'vB5OHsJ3EME', title: 'How To: Rope Push-Down', ch: 'ScottHermanFitness' },
  'Farmer Carry': { id: 'NH7Xv-7NQNQ', title: 'How To Perform Farmer Carry Exercise Tutorial', ch: 'Buff Dudes Workouts' },
  'Hanging Knee Raise': { id: 'dPwg1E_ygjc', title: 'How To Do HANGING KNEE RAISES | Exercise Demonstration Video and Guide', ch: 'Live Lean TV Daily Exercises' },
  'Machine High Row': { id: 'doXb_lcK93M', title: 'Hammer Strength High Row Full Demo', ch: 'nptitim1' },
  'Pec Deck': { id: 'H4mVGHaK2f4', title: 'How to PERFECT The Pec Deck | (CHEST FLY MISTAKES & TIPS)', ch: 'Colossus Fitness' },
  'Lying Leg Curl': { id: '1Tq3QdYUuHs', title: 'How To: Prone Leg Curl (Cybex)', ch: 'ScottHermanFitness' },
  'Reverse Pec Deck': { id: 'n-9finiok2A', title: 'How To Do A Reverse Fly', ch: 'Red Dot Fitness' },
  'Hammer Curl': { id: 'zC3nLlEvin4', title: 'How To: Dumbbell Hammer Curl', ch: 'ScottHermanFitness' },
  'Overhead Cable Extension': { id: 'EfSIDiZ28Tw', title: 'Cable Rope Overhead Triceps Extension | FULL TUTORIAL |Techniques to get more growth! | Atlasthetics', ch: 'ATLASTHETICS' },
  'Standing Calf Raise': { id: 'YMmgqO8Jo-k', title: 'How To: Standing Calf (BM)', ch: 'ScottHermanFitness' },
  'Hip Thrust': { id: 'SEdqd1n0cvg', title: 'How To: Hip Thrust', ch: 'ScottHermanFitness' },
  'Incline Dumbbell Curl': { id: 'soxrZlIl35U', title: 'How To: Seated Incline Dumbbell Bicep Curl', ch: 'ScottHermanFitness' },
  'Decline Machine Press': { id: '4aciQfgJosM', title: 'How To: Hammerstrength Decline Chest Press', ch: 'Bodyplex Milledgeville' },
  'Single-Arm Cable Row': { id: 'CrylzZHfO1c', title: 'Single Arm Seated Cable Row | How To Perform It Correctly', ch: 'KAGED' },
  'Seated Calf Raise': { id: 'JbyjNymZOt0', title: 'How to Do Seated Calf Raises', ch: 'LIVESTRONG' },
  'Cable Fly': { id: 'WEM9FCIPlxQ', title: 'How To: Middle Cable Chest Fly', ch: 'ScottHermanFitness' },
  'Machine Lateral Raise': { id: 'FCt74ymPSTU', title: 'Machine Lateral Raise | COMPLETE GUIDE | Best technique and tips | Bodybuilding | Atlasthetics', ch: 'ATLASTHETICS' },
  'Leaning Cable Lateral Raise': { id: 'DXPQTOV-s9g', title: 'How to: Single-Arm Cable Lateral Raise (Facing Away) | Improve Form & Grow Your Medial Delts', ch: 'Physique Development' },
  'Straight-Arm Pulldown': { id: 'AjCCGN2tU3Q', title: 'How To: Standing Lat Pushdown (Cable Machine)', ch: 'ScottHermanFitness' },
  'Cable Preacher Curl': { id: 'oZQK7UxwDJo', title: 'Cable Preacher Curls - Bigger Bicep Size Secret', ch: 'Health Hunt' },
  'Machine Crunch': { id: '_O1xunCfYEM', title: 'How To: Abdominal Crunch (Hammer Strength)', ch: 'ScottHermanFitness' },
  'Cat-cow': { id: '1Y0YjXS9sKI', title: 'How to Do a Cat Cow Stretch: A Guide from Physical Therapists', ch: 'Hinge Health' },
  '90/90 hip switch': { id: 'm51AZSXMvEA', title: '90 90 Hip Switch', ch: 'The Active Life' },
  'Couch stretch': { id: 'Fg-lwNBzVV8', title: 'Couch Stretch', ch: "Men's Health" },
  'Hip CARs': { id: 'hRMrq6G81p8', title: 'Controlled Articular Rotations (CARs) for Your Hips', ch: 'Cleveland Clinic' },
  'Deep squat hold': { id: 'IHApHfNA2Ag', title: 'How to Do a Deep Squat According to Physical Therapists', ch: 'Hinge Health' },
  'Frog stretch': { id: '7d-4CkcXWVU', title: 'Frog Stretch', ch: 'SOFLETE' },
  'Pigeon stretch': { id: 'lqCqETr7Q0g', title: 'How to Do a Pigeon Pose: A Guide from Physical Therapists', ch: 'Hinge Health' },
  'Cossack squat': { id: 'tpczTeSkHz0', title: 'How to Cossack Squat Mobility Exercise: Tutorial & Progressions', ch: 'FitnessFAQs' },
  'Half-kneeling hip flexor stretch': { id: 'gqoPYLUgP48', title: 'Bulletproof Step-by-step Guide to the Half Kneeling Hip Flexor Stretch', ch: '[P]rehab' },
  "World's greatest stretch": { id: '-CiWQ2IvY34', title: "The World's Greatest Stretch (Mobility Exercise) by Squat University", ch: 'Squat University' },
  'Pancake stretch': { id: 'b0kCd4L20V8', title: 'Full Guide: How to Pancake Stretch (Beginner to Advanced)', ch: 'Kevin Cha | About Wellness' },
  'Kneeling hamstring stretch': { id: 'MiAXGtx_J0M', title: 'How to do a Kneeling Hamstring stretch', ch: 'Medibank' },
  'Strap hamstring stretch': { id: 'Il1L75v6gq0', title: 'Hamstring Stretch with a Strap, Supine - Ask Doctor Jo', ch: 'AskDoctorJo' },
  'Shoulder CARs': { id: 'CLWFwun1BfQ', title: 'Controlled Articular Rotations (CARs) - Shoulder', ch: 'Tangelo - Seattle Chiropractor + Rehab' },
  'Thread the needle': { id: 'SkQhKf74nZk', title: 'How to Do a Thread the Needle Stretch: A Guide from Physical Therapists', ch: 'Hinge Health' },
  'Open book': { id: 'OW6YHlxY6JI', title: 'Open Book Stretch - Physical Therapy Exercises', ch: 'TSAOG Orthopaedics & Spine' },
  'Bench lat stretch': { id: '6Fc0u9xPkL8', title: 'The Bench Stretch - The Ultimate Lat and Thoracic Spine Mobility Exercise', ch: 'The Barbell Physio' },
  'Stick shoulder pass-through': { id: 'rVBdvlriNlw', title: 'Shoulder Dislocates with a stick or PVC pipe', ch: 'Tom Morrison' },
  'Foam roller T-spine extension': { id: 'SQF-0s1CckA', title: 'Thoracic Spine Mobility using a Foam Roller', ch: '[P]rehab' },
  'Doorway pec stretch': { id: 'M850sCj9LHQ', title: 'How to Do a Doorway Pec Stretch Exercise | 90 Degrees Abduction | MedBridge', ch: 'Medbridge' },
  'Prone Y-T-W': { id: 'QdGTI4Lshg4', title: 'Prone Y T W', ch: 'The Active Life' },
  'Band pull-apart': { id: 'smSSXITNpCI', title: 'How To Do Band Pull Aparts', ch: 'Rogue Fitness' },
  'Wall angel': { id: 'cvx06snMQ3A', title: 'Wall Angel', ch: 'Rehab My Patient' },
  'Knee-to-wall ankle mobilisation': { id: 'ElrpduJn92Y', title: 'Knee To Wall Exercise for Ankle Mobility', ch: 'Dr. Jess Harvey, Osteopath & Health Coach' },
  'Ankle CARs': { id: 'BDNGAnp7u7s', title: 'Controlled Articular Rotations (CARs) - Ankle', ch: 'Tangelo - Seattle Chiropractor + Rehab' },
  'Goblet squat pry': { id: 'TcXOrjCAyPg', title: 'Kettlebell Prying Goblet Squat | StrongFirst', ch: 'StrongFirst' },
  "Child's pose": { id: 'nMp3MlTz9fA', title: "How to do a child's pose stretch", ch: 'Medibank' },
  'Supine twist': { id: 'mNdJti7ZwKI', title: 'Supine Spinal Twist for Spine Mobility', ch: 'Vive Health' },
  'Downward dog': { id: 'sd-Fn6xpyeg', title: 'Yoga For Men | How To Do a Downward Dog For Inflexible Beginners', ch: 'Body By Yoga' },
  'Crocodile breathing': { id: '8AL2DyYpBFc', title: 'How To Do Crocodile Breathing - Tangelo Health', ch: 'Tangelo - Seattle Chiropractor + Rehab' },
  'Happy baby': { id: 'DsuQQMzFU-4', title: 'How to Do the Happy Baby Pose: A Guide from Physical Therapists', ch: 'Hinge Health' },
  'Sphinx pose': { id: '-J9zcJYACrk', title: 'Sphinx Pose for Spine Health', ch: 'BioSpine Institute' },
  'Inchworm': { id: 'VSp0z7Mp5IU', title: 'How to Do an Inchworm | Abs Workout', ch: 'Howcast' },
  'Semi-supine rest': { id: 'NhxMNou1Tfo', title: 'Alexander Technique | Active Rest (Lying down in Semi Supine)', ch: 'Alexander Technique' },
  'Cobra to downward dog': { id: 'Pro1dTNYcZo', title: 'Cobra to downward dog', ch: 'Health by Science' },
  'Slow pop-up': { id: 'k-AkoZP8MKw', title: 'How to Practice you Take Offs at home | How to Surf | The Standard Pop Up and more.', ch: 'Barefoot Surf' },
  'Prone cobra hold': { id: '5YHUiyDcBjE', title: 'Prone Cobra Exercise', ch: 'Sevrin Baker' },
  'Long foam roller chest opener': { id: 'zB3LbbtJMcU', start: 66, title: 'The 10 minute foam roller spinal stretch | Feat. Tim Keeley | No.54 | Physio REHAB', ch: 'Physio REHAB' },
  'Morning Slaps follow-along': { id: '2cGkDnj7b6g', start: 0, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  "Koa's Golden Stack": { id: 'FYXzdbhfUEQ', title: 'The 15-Minute Practice That Saved My Life: The Golden Stack', ch: 'Koa Smith' },
  "Brian's Morning Flow": { id: 'zLpUWvt-ev8', title: '7 minute mobility flow (do this every day)', ch: 'Brian Pruett' },
  'Lymphatic Hops': { id: '2cGkDnj7b6g', start: 27, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Body Waves': { id: '2cGkDnj7b6g', start: 94, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Arm Swings': { id: '2cGkDnj7b6g', start: 158, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Trunk Twists': { id: '2cGkDnj7b6g', start: 222, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Dead Arms': { id: '2cGkDnj7b6g', start: 285, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Golf Swings': { id: '2cGkDnj7b6g', start: 348, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Marches': { id: '2cGkDnj7b6g', start: 415, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Ballet Squats': { id: '2cGkDnj7b6g', start: 478, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Horse Stance': { id: '2cGkDnj7b6g', start: 543, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' },
  'Body Slaps / Tapping': { id: '2cGkDnj7b6g', start: 609, title: 'MIND BODY ENERGY MOVEMENTS (FLOW 2 WITH TAPPING 3 MIN)', ch: 'Michael Holland' }
};
