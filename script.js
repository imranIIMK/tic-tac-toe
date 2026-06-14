const boardElement = document.getElementById('board');
const cells = Array.from(document.querySelectorAll('.cell'));
const currentPlayerElement = document.getElementById('current-player');
const resetButton = document.getElementById('reset-button');
const nextRoundButton = document.getElementById('next-round-button');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');
const scoreTies = document.getElementById('score-ties');
const seriesX = document.getElementById('series-x');
const seriesO = document.getElementById('series-o');
const scoreXContainer = document.getElementById('score-x-container');
const scoreOContainer = document.getElementById('score-o-container');
const scoreTiesContainer = document.getElementById('score-ties-container');
const resetSeriesButton = document.getElementById('reset-series-button');

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let isGameActive = true;
let scores = { X: 0, O: 0, ties: 0 };
let series = { X: 0, O: 0 };
// runtime guard for single celebration per round

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function updateStatus() {
  currentPlayerElement.textContent = currentPlayer;
}

function updateSeriesDisplay() {
  seriesX.textContent = `X: ${series.X}`;
  seriesO.textContent = `O: ${series.O}`;
}

function getSeriesWinner() {
  if (series.X >= 3) return 'X';
  if (series.O >= 3) return 'O';
  return null;
}

function getWinningCombo() {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      return combo;
    }
  }
  return null;
}

function checkWinner() {
  const winnerCombo = getWinningCombo();
  if (winnerCombo) {
    return boardState[winnerCombo[0]];
  }
  return boardState.every((cell) => cell !== '') ? 'Tie' : null;
}

const messageElement = document.getElementById('message');

function highlightSeries(result) {
  scoreXContainer.classList.remove('highlight');
  scoreOContainer.classList.remove('highlight');
  scoreTiesContainer.classList.remove('highlight');
  seriesX.classList.remove('highlight');
  seriesO.classList.remove('highlight');

  if (result === 'Tie') {
    scoreTiesContainer.classList.add('highlight');
    messageElement.textContent = 'Close round! Highlighting the tie before the result.';
    messageElement.dataset.state = 'tie';
  } else {
    const scoreTarget = result === 'X' ? scoreXContainer : scoreOContainer;
    const seriesTarget = result === 'X' ? seriesX : seriesO;
    scoreTarget.classList.add('highlight');
    seriesTarget.classList.add('highlight');
    messageElement.textContent = `Highlighting ${result}'s series performance...`;
    messageElement.dataset.state = 'win';
  }
}

function announceResult(result) {
  if (result === 'Tie') {
    messageElement.textContent = "It's a tie!";
    messageElement.dataset.state = 'tie';
  } else {
    messageElement.textContent = `${result} wins!`;
    messageElement.dataset.state = 'win';
  }
}

function showNextRound() {
  if (nextRoundButton) nextRoundButton.classList.remove('hidden');
}

function hideNextRound() {
  if (nextRoundButton) nextRoundButton.classList.add('hidden');
}

function playCelebrationSound() {
  if (!window.AudioContext && !window.webkitAudioContext) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  const base = ctx.createOscillator();
  const gain = ctx.createGain();
  base.type = 'triangle';
  base.frequency.setValueAtTime(320, now);
  base.frequency.exponentialRampToValueAtTime(720, now + 0.35);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

  const sparkle = ctx.createOscillator();
  const sparkleGain = ctx.createGain();
  sparkle.type = 'square';
  sparkle.frequency.setValueAtTime(880, now);
  sparkle.frequency.exponentialRampToValueAtTime(1320, now + 0.2);
  sparkleGain.gain.setValueAtTime(0.001, now);
  sparkleGain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
  sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  base.connect(gain);
  sparkle.connect(sparkleGain);
  gain.connect(ctx.destination);
  sparkleGain.connect(ctx.destination);

  base.start(now);
  sparkle.start(now);
  base.stop(now + 0.9);
  sparkle.stop(now + 0.7);
}

function highlightWinningCells(combo) {
  if (!combo) return;
  combo.forEach((index) => {
    const cell = cells[index];
    cell.classList.add('winner');
  });
}

function finishGame(result) {
  isGameActive = false;
  const winnerCombo = getWinningCombo();
  highlightWinningCells(winnerCombo);
  highlightSeries(result);
  cells.forEach((cell) => (cell.disabled = true));

  if (result === 'Tie') {
    announceResult(result);
    scores.ties += 1;
  } else {
    announceResult(result);
    scores[result] += 1;
    series[result] += 1;
    celebrate(result);
  }

  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreTies.textContent = scores.ties;
  updateSeriesDisplay();

  const seriesWinner = getSeriesWinner();
  if (seriesWinner) {
    messageElement.textContent = `${seriesWinner} wins the series!`;
    messageElement.dataset.state = 'win';
    celebrate(seriesWinner);
  }

  showNextRound();
}

/* Celebration: fireworks (canvas) */
const fwCanvas = document.getElementById('fireworks-canvas');
let fwCtx = null;
let fwParticles = [];
let fwAnim = null;
let fwRunning = false;
let fwW = innerWidth;
let fwH = innerHeight;
let fwDpr = window.devicePixelRatio || 1;

function initFireworks() {
  if (!fwCanvas || fwCtx) return;
  fwCtx = fwCanvas.getContext('2d');
  function resize() {
    fwDpr = window.devicePixelRatio || 1;
    fwW = Math.max(300, innerWidth);
    fwH = Math.max(300, innerHeight);
    fwCanvas.width = Math.round(fwW * fwDpr);
    fwCanvas.height = Math.round(fwH * fwDpr);
    fwCanvas.style.width = fwW + 'px';
    fwCanvas.style.height = fwH + 'px';
    fwCtx.setTransform(fwDpr, 0, 0, fwDpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
}

const rnd = (min, max) => (Math.random() * (max - min) + min);

function spawnExplosion(x, y, hue, count = 36) {
  const arr = fwParticles;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = rnd(1.6, 6.6);
    arr.push({
      x: x + (Math.random() - 0.5) * 2,
      y: y + (Math.random() - 0.5) * 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: rnd(0.012, 0.028),
      size: rnd(1.2, 3.6),
      hue,
    });
  }
}

function animateFireworks() {
  if (!fwCtx) return;
  const ctx = fwCtx;
  // semi-transparent overlay to produce trailing
  ctx.fillStyle = 'rgba(6,8,12,0.18)';
  ctx.fillRect(0, 0, fwW, fwH);

  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    p.vy += 0.06; // gravity
    p.vx *= 0.996;
    p.vy *= 0.996;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    const alpha = p.life > 0 ? p.life : 0;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue},92%,60%,${alpha})`;
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();

    if (p.life <= 0 || p.y > fwH + 50) {
      fwParticles.splice(i, 1);
    }
  }

  if (fwParticles.length > 0) {
    fwAnim = requestAnimationFrame(animateFireworks);
  } else {
    fwRunning = false;
    fwCanvas.classList.remove('show');
    if (fwAnim) cancelAnimationFrame(fwAnim);
    fwAnim = null;
  }
}

function launchFireworks(count = 5) {
  if (!fwCanvas) return;
  if (!fwCtx) initFireworks();
  fwCanvas.classList.add('show');
  fwRunning = true;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const x = rnd(fwW * 0.12, fwW * 0.88);
      const y = rnd(fwH * 0.12, fwH * 0.45);
      const hue = Math.floor(rnd(0, 360));
      spawnExplosion(x, y, hue, 28 + Math.floor(rnd(0, 28)));
      if (!fwAnim) fwAnim = requestAnimationFrame(animateFireworks);
    }, i * 300);
  }

  setTimeout(() => {
    // clear particles after a while to avoid lingering memory
    setTimeout(() => { fwParticles.length = 0; }, 2400);
  }, count * 300 + 1800);
}

function celebrate(winner) {
  if (window.__celebrated) return;
  window.__celebrated = true;
  playCelebrationSound();
  launchFireworks(5);
}

function resetCelebration() {
  if (fwAnim) cancelAnimationFrame(fwAnim);
  fwAnim = null;
  fwParticles.length = 0;
  if (fwCanvas) {
    fwCanvas.classList.remove('show');
    if (fwCtx) fwCtx.clearRect(0, 0, fwW, fwH);
  }
  try { window.__celebrated = false; } catch (e) {}
}

function handleCellClick(event) {
  // handle click
  const index = Number(event.target.dataset.index);

  if (!isGameActive || boardState[index]) {
    return;
  }

  boardState[index] = currentPlayer;
  event.target.textContent = currentPlayer;
  event.target.disabled = true;

  const result = checkWinner();
  if (result) {
    finishGame(result);
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();
}

function resetGame() {
  boardState = Array(9).fill('');
  isGameActive = true;
  cells.forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
    cell.classList.remove('winner');
  });

  scoreXContainer.classList.remove('highlight');
  scoreOContainer.classList.remove('highlight');
  scoreTiesContainer.classList.remove('highlight');
  seriesX.classList.remove('highlight');
  seriesO.classList.remove('highlight');
  messageElement.textContent = 'Tap a square to begin.';
  messageElement.dataset.state = '';
  currentPlayer = 'X';
  resetCelebration();
  hideNextRound();
  updateStatus();
}

function resetCelebration() {
  // clear any running ribbons
  if (ribbonsRoot) {
    ribbonsRoot.classList.remove('ribbon-show');
    ribbonsRoot.style.display = 'none';
    while (ribbonsRoot.firstChild) ribbonsRoot.removeChild(ribbonsRoot.firstChild);
  }
  try { window.__celebrated = false; } catch(e){}
  const portal = document.getElementById('ribbon-portal'); if (portal) portal.remove();
}

function resetSeries() {
  series = { X: 0, O: 0 };
  updateSeriesDisplay();
  messageElement.textContent = 'Series reset. Keep playing to first to 3!';
  messageElement.dataset.state = '';
  scoreXContainer.classList.remove('highlight');
  scoreOContainer.classList.remove('highlight');
  scoreTiesContainer.classList.remove('highlight');
  seriesX.classList.remove('highlight');
  seriesO.classList.remove('highlight');
  resetCelebration();
  hideNextRound();
}

cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
resetButton.addEventListener('click', resetGame);
resetSeriesButton.addEventListener('click', resetSeries);
if (nextRoundButton) nextRoundButton.addEventListener('click', resetGame);
hideNextRound();
updateStatus();
updateSeriesDisplay();

// Robust observer: if the message state becomes 'win', trigger celebration (one-shot)
try {
  const msgObserver = new MutationObserver(() => {
    try {
      if (messageElement.dataset.state === 'win' && !window.__celebrated) {
        window.__celebrated = true;
        try { launchRibbons(10); } catch (e) {}
        try { playCelebrationSound(); } catch (e) {}
      }
    } catch (e) {}
  });
  msgObserver.observe(messageElement, { attributes: true, attributeFilter: ['data-state'] });
} catch (e) {}

// Another robust fallback: watch for any `.cell.winner` added to the DOM
try {
  const winnerObserver = new MutationObserver(() => {
    try {
      if (!window.__celebrated && document.querySelectorAll('.cell.winner').length > 0) {
        window.__celebrated = true;
        try { launchRibbons(10); } catch (e) {}
        try { playCelebrationSound(); } catch (e) {}
      }
    } catch (e) {}
  });
  winnerObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
} catch (e) {}

// Final fallback: a short polling check to ensure celebration triggers when message state becomes 'win'
try {
  const poll = setInterval(() => {
    try {
      if (messageElement && messageElement.dataset && messageElement.dataset.state === 'win' && !window.__celebrated) {
        window.__celebrated = true;
        try { celebrate(); } catch (e) {}
        clearInterval(poll);
      }
    } catch (e) {}
  }, 200);
  // stop polling after 6s
  setTimeout(() => clearInterval(poll), 6000);
} catch (e) {}
