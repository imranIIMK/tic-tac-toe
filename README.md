# Tic Tac Toe — World Cup Celebration UI

A responsive, accessible Tic Tac Toe web app with dramatic World Cup–style ribbon celebrations, confetti, and series tracking (first-to-3). Built with plain HTML, CSS, and JavaScript — no frameworks.

## Demo / UX Walkthrough
- Open `index.html` in a browser.
- Click any empty cell to place your move. X goes first.
- Play until a player wins or the board ties. When a player wins the round:
  - The winning row/column/diagonal is highlighted.
  - The app updates scores and series tallies.
  - A full-screen celebration runs: ribbons fly, confetti falls, and a short sound plays.
- Use `Next Round` (appears after a result) to continue the series, or `Restart Round` to replay the current round.
- `Reset Series` resets the first-to-3 tally.

## Demo Preview
Below is a lightweight animated preview (SVG) showing the ribbon flair used in the celebration. It scales responsively in the README.

![Demo preview](assets/demo.svg)


## Features
- Responsive, mobile-friendly layout using CSS `clamp()` and media queries.
- Series tracking (first-to-3) with visual highlights.
- Full-screen, performant ribbon animation and confetti celebration.
- Lightweight: single HTML file plus separate `styles.css` and `script.js`.

## Install & Run Locally
1. Clone or download this repo.
2. Open `index.html` in any modern browser (no build step required).

For a developer workflow (live reloading):

```bash
# Serve from a simple static server (Python example)
python3 -m http.server 8000
# Then open http://localhost:8000 in your browser
```

## Development notes
- Files of interest:
  - `index.html` — page structure and controls
  - `styles.css` — layout and animations (confetti, ribbons, winner highlight)
  - `script.js` — game logic, series tracking, celebration launch/cleanup
- Celebration logic is centralized in `script.js` with `launchRibbons()` and `launchConfetti()`.

## Customization
- To change ribbon colors, tweak the HSL ranges in `createRibbonPiece()` inside `script.js`.
- To tune animation durations or counts, adjust `launchRibbons()` and `launchConfetti()` parameters.

## Git / Publishing
This repo is ready to be committed locally. To publish on GitHub:

1. Create a new repository on GitHub named `tic-tac-toe` (or another name you prefer).
2. Add the remote and push:

```bash
git remote add origin https://github.com/<your-username>/tic-tac-toe.git
git branch -M main
git push -u origin main
```

If you prefer, you can use the GitHub CLI to create and push in one step (`gh repo create`).

## License
MIT — feel free to reuse and adapt.

---
If you want, I can (1) create the initial local Git commit now, and (2) either attempt to create the remote repository using your GitHub account (if you provide a token or authenticate), or provide the exact push commands you can run locally. Which do you prefer?