# Tic Tac Toe — Local Demo (Fireworks Celebration)

A lightweight Tic Tac Toe web app built with plain HTML, CSS, and JavaScript. The celebration effect uses an optimized canvas-based fireworks system (replaces the previous ribbon/confetti UI).

## Quick start

- Open `index.html` in a modern browser (double-click or serve the folder).
- Play the game — a fireworks celebration triggers on a win.

## Developer notes

- The fireworks overlay is `fireworks-canvas` and is implemented in `script.js`.
- Useful dev helpers (open the browser console):
  - `celebrate()` — play the celebration and sound.
  - `spawnExplosion(x, y, hue, count)` — spawn a single burst programmatically.
  - `resetCelebration()` — immediately stop and clear the celebration.

## Local checks

Syntax check (requires Node.js):

```bash
node --check script.js
```

## Files changed

- `index.html` — replaced the ribbons container with a canvas overlay.
- `styles.css` — added canvas overlay styles.
- `script.js` — removed DOM ribbon code, replaced with optimized canvas fireworks, tuned audio and cleanup.

## Git

To commit and push these changes locally:

```bash
git add -A
git commit -m "Replace ribbons with optimized canvas fireworks and update README"
git push
```

If `git push` fails because no remote is set, add your remote and push:

```bash
git remote add origin https://github.com/<your-username>/tic-tac-toe.git
git branch -M main
git push -u origin main
```

If you'd like, I can attempt the commit and push from here. If your environment requires authentication, you may need to provide credentials locally.

---
If you want me to proceed with committing and pushing now, say "Please commit and push" and I'll attempt it.