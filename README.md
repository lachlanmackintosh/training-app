# Lockie Training (PWA)

Mobile-first offline app for Lachlan: rotating machine gym sessions, mobility, shift-day food in plain English, and a simple 5-tab layout. Hosted on GitHub Pages. No build step.

- `data.js`: sessions, mobility, meals, shift cues, rules
- `app.js`, `styles.css`, `index.html`: the app
- `sw.js`, `manifest.webmanifest`, `icons/`: offline + Add to Home Screen
- `img/`: still images from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain)

Workout logs stay in `lockie.log.v1` on the phone, so older set history still shows in More → History.

Each Train and Mobility exercise has a Demo button. The YouTube player loads only after that tap, with an Open in YouTube fallback.

The Train tab also has an optional Saturday / Day-Off Bonus section under the three rotating gym sessions. Those extras never move Session 1 → 2 → 3.

Gym work runs in 6-week blocks. Block 1, Week 1 starts on Monday 22 February 2027, after the 6-week QAS induction (11 January to 21 February 2027). After 6 weeks the app moves to the next block, then cycles. Preview the other blocks from Train. Logged weights stay tied to the exercise name in `lockie.log.v1`. Before 22 February, Today and Train say the programme has not started yet; sessions and demos stay available to preview, and an early session can be logged without starting the block clock.

Mobility includes a morning choice for when you wake. Morning Slaps stays the default: Mike Holland’s full 13-min routine. Koa’s Golden Stack and Brian’s Morning Flow are the other options, each with an optional 3-minute finish.

On iPhone: open in Safari → Share → Add to Home Screen, then launch from the icon.

```bash
node test/app.test.js
python3 -m http.server 8080
```
