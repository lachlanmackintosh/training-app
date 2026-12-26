/* Offline cache for Lockie Training */
const CACHE = 'baki-v48-arms-abs-bonus';
const FILES = [
  "./",
  "./app.js",
  "./data.js",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./img/Ankle_Circles/0.jpg",
  "./img/Barbell_Incline_Bench_Press_-_Medium_Grip/0.jpg",
  "./img/Cable_Crunch/0.jpg",
  "./img/Cable_Hammer_Curls_-_Rope_Attachment/0.jpg",
  "./img/Cable_Seated_Lateral_Raise/0.jpg",
  "./img/Cat_Stretch/0.jpg",
  "./img/Childs_Pose/0.jpg",
  "./img/Dumbbell_Bench_Press/0.jpg",
  "./img/Dumbbell_Shoulder_Press/0.jpg",
  "./img/Face_Pull/0.jpg",
  "./img/Farmers_Walk/0.jpg",
  "./img/Goblet_Squat/0.jpg",
  "./img/Hanging_Leg_Raise/1.jpg",
  "./img/Inchworm/0.jpg",
  "./img/Kneeling_Hip_Flexor/0.jpg",
  "./img/Leg_Extension/0.svg",
  "./img/Leg_Press/0.jpg",
  "./img/Leverage_Iso_Row/0.jpg",
  "./img/LICENSE-free-exercise-db.md",
  "./img/Lying_Hamstring/0.jpg",
  "./img/One_Arm_Against_Wall/0.jpg",
  "./img/Pullups/0.jpg",
  "./img/Seated_Cable_Rows/0.jpg",
  "./img/Split_Squat_with_Dumbbells/0.jpg",
  "./img/The_Straddle/0.jpg",
  "./img/Trap_Bar_Deadlift/0.jpg",
  "./img/Triceps_Pushdown_-_Rope_Attachment/0.jpg",
  "./img/Wide-Grip_Lat_Pulldown/0.jpg",
  "./img/Worlds_Greatest_Stretch/0.jpg",
  "./index.html",
  "./manifest.webmanifest",
  "./styles.css"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
