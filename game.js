const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 24;
const TILE_COUNT = canvas.width / GRID_SIZE;
const INITIAL_SPEED_MS = 130;

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const finalScoreEl = document.getElementById('finalScore');
const overlay = document.getElementById('gameOverOverlay');
const restartBtn = document.getElementById('restartBtn');

let snake, direction, nextDirection, food, score, highScore, gameLoop, paused, gameOver;

function init() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 0, y: 0 };
  nextDirection = { x: 0, y: 0 };
  score = 0;
  paused = false;
  gameOver = false;
  highScore = Number(localStorage.getItem('snakeHighScore') || 0);
  scoreEl.textContent = score;
  highScoreEl.textContent = highScore;
  overlay.classList.add('hidden');
  placeFood();

  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(tick, INITIAL_SPEED_MS);
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function tick() {
  if (paused || gameOver) return;

  direction = nextDirection;
  if (direction.x === 0 && direction.y === 0) {
    draw();
    return;
  }

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (
    head.x < 0 || head.x >= TILE_COUNT ||
    head.y < 0 || head.y >= TILE_COUNT ||
    snake.some(segment => segment.x === head.x && segment.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

// ---------- Rendering ----------

function draw() {
  drawPitch();
  drawFood();
  drawSnakeBody();
  drawHaalandHead();
}

function drawPitch() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < TILE_COUNT; y++) {
    for (let x = 0; x < TILE_COUNT; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#0f1c14' : '#0c1811';
      ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    }
  }

  // Pitch markings: center circle + halfway line, low-opacity
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, GRID_SIZE * 2.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Vignette for depth
  const vignette = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, canvas.width * 0.2,
    canvas.width / 2, canvas.height / 2, canvas.width * 0.75
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function roundedRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draws one snake segment as a raised 3D "tile" with a glossy top face,
// a soft ground shadow, and jersey-stripe coloring alternating by index.
function drawBodySegment(cellX, cellY, stripe) {
  const pad = 2;
  const x = cellX * GRID_SIZE + pad;
  const y = cellY * GRID_SIZE + pad;
  const size = GRID_SIZE - pad * 2;

  // ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x + size / 2, y + size + 2, size * 0.45, size * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const base = stripe ? '#5eead4' : '#0ea5a0';
  const top = stripe ? '#a7f3ea' : '#5eead4';

  const grad = ctx.createLinearGradient(x, y, x, y + size);
  grad.addColorStop(0, top);
  grad.addColorStop(1, base);

  roundedRectPath(x, y, size, size, 6);
  ctx.fillStyle = grad;
  ctx.fill();

  // glossy highlight strip
  ctx.save();
  roundedRectPath(x, y, size, size, 6);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + size * 0.3, y + size * 0.22, size * 0.5, size * 0.18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // subtle outline for definition
  roundedRectPath(x, y, size, size, 6);
  ctx.strokeStyle = 'rgba(3, 30, 27, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawSnakeBody() {
  for (let i = snake.length - 1; i >= 1; i--) {
    drawBodySegment(snake[i].x, snake[i].y, i % 2 === 0);
  }
}

function drawFood() {
  const cx = food.x * GRID_SIZE + GRID_SIZE / 2;
  const cy = food.y * GRID_SIZE + GRID_SIZE / 2;
  const r = GRID_SIZE * 0.4;

  // floating shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.9, r * 0.8, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 255, 0.65)';
  ctx.shadowBlur = 14;

  const ballGrad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  ballGrad.addColorStop(0, '#ffffff');
  ballGrad.addColorStop(1, '#c7d2dd');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // simplified soccer-ball pentagon pattern
  ctx.save();
  ctx.fillStyle = '#161a22';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const px = cx + Math.cos(angle) * r * 0.62;
    const py = cy + Math.sin(angle) * r * 0.62;
    ctx.beginPath();
    ctx.arc(px, py, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Stylized caricature head (not a real photo) referencing a blond
// striker look: undercut fade, spiky top, light stubble, focused stare.
function drawHaalandHead() {
  if (snake.length === 0) return;
  const head = snake[0];
  const cx = head.x * GRID_SIZE + GRID_SIZE / 2;
  const cy = head.y * GRID_SIZE + GRID_SIZE / 2;
  const size = GRID_SIZE * 1.55;
  const angle = Math.atan2(direction.x, -direction.y) || 0;

  // ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + size * 0.42, size * 0.42, size * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const r = size / 2;

  // neck / jersey collar peeking out
  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.55, r * 0.55, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // skin base with soft 3D shading
  const skinGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  skinGrad.addColorStop(0, '#ffe3c2');
  skinGrad.addColorStop(1, '#e8b98a');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.78, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();

  // stubble shading on lower jaw
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.42, r * 0.55, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // undercut sides (shaved, darker) peeking behind blond top
  ctx.fillStyle = '#caa06a';
  ctx.beginPath();
  ctx.ellipse(-r * 0.62, -r * 0.05, r * 0.22, r * 0.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.62, -r * 0.05, r * 0.22, r * 0.5, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // blond spiky top hair
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, -r * 0.35);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const spikeX = -r * 0.75 + t * r * 1.5;
    const spikeY = -r * 0.95 - (i % 2 === 0 ? r * 0.18 : 0);
    ctx.lineTo(spikeX, spikeY);
  }
  ctx.lineTo(r * 0.75, -r * 0.35);
  ctx.quadraticCurveTo(0, -r * 0.65, -r * 0.75, -r * 0.35);
  ctx.closePath();
  ctx.fill();

  // eyebrows
  ctx.strokeStyle = '#a9762f';
  ctx.lineWidth = r * 0.06;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, -r * 0.12);
  ctx.lineTo(-r * 0.18, -r * 0.18);
  ctx.moveTo(r * 0.18, -r * 0.18);
  ctx.lineTo(r * 0.5, -r * 0.12);
  ctx.stroke();

  // focused eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, r * 0.02, r * 0.14, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.32, r * 0.02, r * 0.14, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b4a63';
  ctx.beginPath();
  ctx.arc(-r * 0.32, r * 0.02, r * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.32, r * 0.02, r * 0.06, 0, Math.PI * 2);
  ctx.fill();

  // nose
  ctx.strokeStyle = 'rgba(150, 100, 60, 0.5)';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.05);
  ctx.lineTo(-r * 0.05, r * 0.28);
  ctx.stroke();

  // calm determined mouth
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.48);
  ctx.quadraticCurveTo(0, r * 0.54, r * 0.2, r * 0.48);
  ctx.stroke();

  ctx.restore();

  // number-9 badge, always upright regardless of head rotation
  ctx.save();
  ctx.translate(cx + r * 0.55, cy - r * 0.65);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f4d35e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f4d35e';
  ctx.font = `${Math.round(size * 0.2)}px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('9', 0, 1);
  ctx.restore();
}

function endGame() {
  gameOver = true;
  clearInterval(gameLoop);
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
    highScoreEl.textContent = highScore;
  }
  finalScoreEl.textContent = score;
  overlay.classList.remove('hidden');
}

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      if (direction.y === 0) nextDirection = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      if (direction.y === 0) nextDirection = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      if (direction.x === 0) nextDirection = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      if (direction.x === 0) nextDirection = { x: 1, y: 0 };
      break;
    case ' ':
      paused = !paused;
      break;
  }
});

restartBtn.addEventListener('click', init);

init();
