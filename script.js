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

  setTimeout(() => {
    if (result === 'Tie') {
      scores.ties += 1;
    } else {
      scores[result] += 1;
      series[result] += 1;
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
    } else {
      announceResult(result);
      if (result !== 'Tie') celebrate(result);
    }
    showNextRound();
  }, 700);
}

/* Celebration: confetti and ribbons */
const confettiRoot = document.getElementById('confetti');
const ribbonsRoot = document.getElementById('ribbons');

function createConfettiPiece(color, leftPct, delay, duration, rotate) {
  const el = document.createElement('div');
  el.className = 'confetti-piece';
  el.style.left = `${leftPct}%`;
  el.style.background = color;
  el.style.top = `${-5 - Math.random() * 5}vh`;
  el.style.animationDelay = `${delay}ms`;
  el.style.animationDuration = `${duration}ms`;
  el.style.transform = `rotate(${rotate}deg)`;
  return el;
}

function launchConfetti(count = 80) {
  if (!confettiRoot) return;
  confettiRoot.style.display = 'block';
  confettiRoot.classList.add('confetti-show');
  const colors = ['#ff6b6b','#ffd166','#82c7ff','#8ef29e','#b28dff','#ff9f68'];
  const created = [];
  for (let i = 0; i < count; i++) {
    const left = Math.random() * 100;
    const delay = Math.random() * 400;
    const dur = 2800 + Math.random() * 1200;
    const rot = Math.random() * 360;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const piece = createConfettiPiece(color, left, delay, dur, rot);
    confettiRoot.appendChild(piece);
    created.push(piece);
  }
  setTimeout(() => {
    created.forEach((p) => p.remove());
    confettiRoot.classList.remove('confetti-show');
    confettiRoot.style.display = 'none';
  }, 4200);
}

function createRibbonPiece(leftPct, delay, duration, hue) {
  const el = document.createElement('div');
  el.className = 'ribbon-piece';
  el.style.left = `${leftPct}%`;
  el.style.top = `${-20}vh`;
  el.style.background = `linear-gradient(180deg, hsl(${hue}, 90%, 65%) 0%, hsl(${hue}, 80%, 45%) 100%)`;
  el.style.animationDelay = `${delay}ms`;
  el.style.animationDuration = `${duration}ms`;
  el.style.transform = `rotate(${Math.random() * 20 - 10}deg) skewX(-15deg)`;
  return el;
}

function launchRibbons(count = 24) {
  if (!ribbonsRoot) return;
  ribbonsRoot.style.display = 'block';
  ribbonsRoot.classList.add('ribbon-show');
  const ribbons = [];
  for (let i = 0; i < count; i++) {
    const left = Math.random() * 100;
    const delay = Math.random() * 400;
    const duration = 3200 + Math.random() * 800;
    const hue = 190 + Math.random() * 120;
    const ribbon = createRibbonPiece(left, delay, duration, hue);
    ribbonsRoot.appendChild(ribbon);
    ribbons.push(ribbon);
  }
  setTimeout(() => {
    ribbons.forEach((r) => r.remove());
    ribbonsRoot.classList.remove('ribbon-show');
    ribbonsRoot.style.display = 'none';
  }, 3800);
}

function celebrate(winner) {
  // small delay so highlight is visible then celebration
  launchConfetti(80);
  launchRibbons(26);
  playCelebrationSound();
}

function handleCellClick(event) {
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
  // clear any running confetti / ribbons
  if (confettiRoot) {
    confettiRoot.classList.remove('confetti-show');
    confettiRoot.style.display = 'none';
    while (confettiRoot.firstChild) confettiRoot.removeChild(confettiRoot.firstChild);
  }
  if (ribbonsRoot) {
    ribbonsRoot.classList.remove('ribbon-show');
    ribbonsRoot.style.display = 'none';
    while (ribbonsRoot.firstChild) ribbonsRoot.removeChild(ribbonsRoot.firstChild);
  }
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
