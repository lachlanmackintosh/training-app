/* Lockie Training — simple machine programme for a 4-on / 4-off roster.
   Still images: free-exercise-db (public domain). */

function brisbaneYmd(ms) {
  const d = new Date((ms == null ? Date.now() : Number(ms)) + 10 * 3600 * 1000);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

const APP_HEADING = 'Lockie';
const INDUCTION = { start: '2027-01-11', end: '2027-02-19', label: 'QAS induction · Mon–Fri, 6 weeks from 11 Jan 2027' };

const MOV = {
  'Leg Press or Hack Squat': { img: 'Leg_Press', cue: 'Feet planted, lower until the knees are near 90° without the lower back lifting. Push close to failure, control the lowering, breathe and sip water between sets.', lower: true },
  'Chest-Supported Machine Row': { img: 'Leverage_Iso_Row', cue: 'Chest on the pad, pull the handles back and squeeze the shoulder blades. Push close to failure, control the lowering, breathe and sip water between sets.' },
  'Machine Incline Press': { img: 'Barbell_Incline_Bench_Press_-_Medium_Grip', cue: 'Shoulder blades pinned, lower to the upper chest, press up. Push close to failure, control the lowering, breathe and sip water between sets.' },
  'Seated Leg Curl': { img: 'Lying_Hamstring', cue: 'Pad just above the heels, curl all the way, lower slowly. Push close to failure, control the lowering, breathe and sip water between sets.', lower: true },
  'Lat Pulldown': { img: 'Wide-Grip_Lat_Pulldown', cue: 'Chest up, pull the bar to the upper chest by driving the elbows down. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Wide-grip lat pulldown'] },
  'Cable Lateral Raise': { img: 'Cable_Seated_Lateral_Raise', cue: 'Cable from the low pulley, raise out to shoulder height, lower slowly. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Cable lateral raise'] },
  'Trap Bar Deadlift': { img: 'Trap_Bar_Deadlift', cue: 'Stand centred, hips down, chest up. Push the floor away and stand tall. Push close to failure, control the lowering, breathe and sip water between sets.', lower: true, aliases: ['Trap bar deadlift', '45° Back Extension', 'Machine RDL'] },
  'Machine Shoulder Press': { img: 'Dumbbell_Shoulder_Press', cue: 'Back on the pad, press up until the arms are straight, lower under control. Push close to failure, control the lowering, breathe and sip water between sets.' },
  'Seated Cable Row': { img: 'Seated_Cable_Rows', cue: 'Chest up, pull the handle to the stomach, squeeze, let it stretch forward under control. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Close-grip cable row'] },
  'Leg Extension': { img: 'Leg_Press', cue: 'Pad on the lower shin, straighten the knees, squeeze, lower slowly. Push close to failure, control the lowering, breathe and sip water between sets.', lower: true },
  'Machine Chest Press': { img: 'Dumbbell_Bench_Press', cue: 'Shoulder blades pinned, press the handles forward, lower to chest level. Push close to failure, control the lowering, breathe and sip water between sets.' },
  'Cable Crunch': { img: 'Cable_Crunch', cue: 'Kneel, rope by the head. Crunch the ribs down to the hips; hips stay still. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Cable crunch'] },
  'Pull-Ups': { img: 'Pullups', cue: 'Start from a hang, drive the elbows down until the chin clears the bar. Use the assisted machine if needed. Push close to failure, control the lowering, breathe and sip water between sets.', bw: true, aliases: ['Weighted pull-up'] },
  'Leg Press or Split Squat': { img: 'Split_Squat_with_Dumbbells', cue: 'Leg press, or split squat with the back knee dropping close to the floor. Push close to failure, control the lowering, breathe and sip water between sets.', lower: true },
  'Face Pull': { img: 'Face_Pull', cue: 'Rope at face height, pull to the eyes with elbows high and thumbs back. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Face pull'] },
  'Cable Curl': { img: 'Cable_Hammer_Curls_-_Rope_Attachment', cue: 'Elbows by the sides, curl up, squeeze, lower slowly. Push close to failure, control the lowering, breathe and sip water between sets.' },
  'Rope Pushdown': { img: 'Triceps_Pushdown_-_Rope_Attachment', cue: 'Elbows pinned, push down and spread the rope at the bottom. Push close to failure, control the lowering, breathe and sip water between sets.', aliases: ['Rope pushdown'] },
  'Farmer Carry': { img: 'Farmers_Walk', cue: 'Heavy bells, stand tall, shoulders down, short quick strides. Don’t let the weights swing. Breathe and sip water between sets.', lower: true, metric: 'm', aliases: ['Farmer carry'] }
};

const SESSIONS = {
  1: {
    n: 1, title: 'Session 1', focus: 'Legs, back, chest, shoulders',
    exercises: [
      { id: 'S1E1', parts: ['Leg Press or Hack Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E2', parts: ['Chest-Supported Machine Row'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E3', parts: ['Machine Incline Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E4', parts: ['Seated Leg Curl'], sets: 3, min: 10, max: 12, rest: 75 },
      { id: 'S1E5', parts: ['Lat Pulldown'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S1E6', parts: ['Cable Lateral Raise'], sets: 3, min: 12, max: 15, rest: 60 }
    ]
  },
  2: {
    n: 2, title: 'Session 2', focus: 'Hinge, shoulders, back, legs, chest',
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
    n: 3, title: 'Session 3', focus: 'Pull, legs, chest, arms, carry',
    exercises: [
      { id: 'S3E1', parts: ['Pull-Ups'], sets: 3, min: 6, max: 10, rest: 90, note: 'Assisted pull-up machine is fine.' },
      { id: 'S3E2', parts: ['Leg Press or Split Squat'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S3E3', parts: ['Machine Chest Press'], sets: 3, min: 8, max: 10, rest: 90 },
      { id: 'S3E4', parts: ['Face Pull'], sets: 3, min: 12, max: 15, rest: 60 },
      { id: 'S3E5', parts: ['Cable Curl', 'Rope Pushdown'], sets: 3, min: 10, max: 12, rest: 60, superset: true },
      { id: 'S3E6', parts: ['Farmer Carry'], sets: 3, min: 30, max: 40, rest: 75 }
    ]
  }
};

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
    label: 'Meal 1',
    ideas: ['Eggs + sourdough + fruit', 'Greek yoghurt + berries + honey', 'Lean beef or egg scramble']
  },
  m2: {
    label: 'Meal 2',
    ideas: ['Lean beef mince bowl with rice and veg', 'Chicken with roasted veg and potatoes', 'Salmon or tuna bowl']
  },
  m3: {
    label: 'Meal 3',
    ideas: ['Steak, chicken or fish + potatoes or rice + greens']
  },
  snack: {
    label: 'Optional snack',
    ideas: ['Fruit, boiled eggs, biltong, or Greek yoghurt — only if genuinely hungry']
  }
};

const FOOD_CUES = [
  'Lean protein first at every meal.',
  'Whole foods, seasonal veg and fruit, spices over heavy sauces.',
  'Watch sneaky liquid extras: multiple milky coffees or juice.',
  'Pack meals before a shift. Drink water through the day.'
];

const RULES = [
  'Three full-body gym sessions on days off. Rotate Session 1 → 2 → 3, then back to 1.',
  'Push every working set close to failure. Control the lowering.',
  'Surfing is your cardio.',
  'Protein first at every meal. 80/20 whole foods.',
  'No tracking numbers. Eat the meals, tick the boxes.',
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
