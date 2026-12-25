# Lockie Training (PWA)

Mobile-first offline app for Lachlan: rotating machine gym sessions, shift-day food in plain English, and a simple 4-tab layout. Hosted on GitHub Pages. No build step.

- `data.js`: sessions, meals, shift cues, rules
- `app.js`, `styles.css`, `index.html`: the app
- `sw.js`, `manifest.webmanifest`, `icons/`: offline + Add to Home Screen
- `img/`: still images from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain)

Workout logs stay in `lockie.log.v1` on the phone, so older set history still shows in More → History.

On iPhone: open in Safari → Share → Add to Home Screen, then launch from the icon.

```bash
node test/app.test.js
python3 -m http.server 8080
```
