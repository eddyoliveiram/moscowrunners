const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const width = 1280;
const height = 720;
const groundY = 600;
const speed = 300; // unidades lógicas por segundo
const unitsPerMeter = 50;
const jumpDuration = 800; // milissegundos
const jumpHeight = 160;
let jumpStart = null;
let extra = 0;
let distance = 0;
let lastFrame = null;

function drawBeach(left, right) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#53b7e8');
  sky.addColorStop(1, '#fff6d8');
  ctx.fillStyle = sky;
  ctx.fillRect(left, 0, right - left, 420);

  ctx.fillStyle = '#fff4bc';
  ctx.beginPath();
  ctx.arc(946, 156, 63, 0, Math.PI * 2);
  ctx.fill();

  const water = ctx.createLinearGradient(0, 420, 0, 570);
  water.addColorStop(0, '#289aaf');
  water.addColorStop(1, '#a1e6cf');
  ctx.fillStyle = water;
  ctx.fillRect(left, 420, right - left, 150);
  ctx.fillStyle = '#ffffff85';
  for (let i = 0; i < 64; i++) {
    ctx.fillRect(left + (i * 379) % (right - left), 428 + (i * 47) % 130, 12 + i % 39, 3);
  }

  ctx.fillStyle = '#ffedbc';
  ctx.fillRect(left, 570, right - left, groundY - 570);
  ctx.fillStyle = '#f6cd87';
  ctx.fillRect(left, groundY, right - left, height - groundY);
  ctx.fillStyle = '#dc9d59';
  ctx.fillRect(left, groundY, right - left, 5);

  const spacing = 240;
  const offset = distance % spacing;
  for (let x = Math.floor(left / spacing) * spacing - offset; x < right; x += spacing) {
    ctx.fillStyle = '#dc9d59';
    ctx.fillRect(x, groundY + 26, 42, 5);
    ctx.fillRect(x + 51, groundY + 26, 10, 5);
    ctx.fillStyle = '#ffedbc';
    ctx.fillRect(x + 120, groundY + 77, 65, 6);
  }
}

const playerX = 320;
const radius = 48;
let gameOver = false;

function jumpLift() {
  const progress = jumpStart === null ? 0 : (lastFrame - jumpStart) / jumpDuration;
  return 4 * jumpHeight * progress * (1 - progress);
}

// Coordenadas do JPEG: centro do recorte, linha abaixo da sola, largura e altura.
const idlePose = [199, 253, 104, 235];
const runPoses = [
  [65, 503, 130, 224],
  [196, 503, 112, 224],
  [448, 502, 130, 223],
  [704, 503, 116, 224],
];
const eddy = document.createElement('canvas');
const sheet = new Image();
sheet.onload = () => {
  eddy.width = sheet.width;
  eddy.height = 510;
  const sprites = eddy.getContext('2d');
  sprites.filter = 'url(#eddy-key)';
  sprites.drawImage(sheet, 0, 0);
  draw();
};
sheet.src = 'spritesheets/personagem_eddy.jpeg';

function drawEddy() {
  const frame = Math.floor(distance / 36) % runPoses.length;
  const [center, bottom, w, h] = lastFrame === null ? idlePose : runPoses[frame];
  const scale = 0.65;
  ctx.drawImage(eddy, center - w / 2, bottom - h, w, h,
    playerX - w * scale / 2, groundY - jumpLift() - h * scale, w * scale, h * scale);
}

const barrierSpacing = 540;
const barrierWidth = 52;
const barrierHeight = 64;

function hitsBarrier() {
  const firstX = width - distance;
  const index = Math.max(0, Math.ceil((playerX - radius - barrierWidth - firstX) / barrierSpacing));
  const x = firstX + index * barrierSpacing;
  const dx = Math.max(x - playerX, playerX - x - barrierWidth, 0);
  const dy = Math.max(radius + jumpLift() - barrierHeight, 0);
  return dx * dx + dy * dy <= radius * radius;
}

function drawBarriers() {
  const firstX = width - distance;
  const firstVisible = Math.max(0, Math.ceil((-extra - barrierWidth - firstX) / barrierSpacing));
  for (let x = firstX + firstVisible * barrierSpacing; x < width + extra; x += barrierSpacing) {
    const top = groundY - barrierHeight;
    ctx.fillStyle = '#63351e';
    for (const post of [x + 5, x + barrierWidth - 15]) {
      ctx.fillRect(post, top, 10, barrierHeight);
    }
    for (const y of [top, top + 25]) {
      ctx.fillStyle = '#63351e';
      ctx.fillRect(x, y, barrierWidth, 20);
      ctx.fillStyle = '#bc642e';
      ctx.fillRect(x + 2, y + 2, barrierWidth - 4, 15);
      ctx.fillStyle = '#ffa955';
      ctx.fillRect(x + 2, y + 2, barrierWidth - 4, 3);
      ctx.fillStyle = '#48271c';
      ctx.fillRect(x + 8, y + 8, 4, 4);
      ctx.fillRect(x + barrierWidth - 12, y + 8, 4, 4);
    }
  }
}

function drawDistance() {
  const meters = Math.floor(distance / unitsPerMeter);
  const label = gameOver ? `Fim de corrida · ${meters} m` : `${meters} m`;
  ctx.save();
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const panelWidth = Math.max(148, ctx.measureText(label).width + 56);
  ctx.fillStyle = '#10334e';
  ctx.beginPath();
  ctx.roundRect((width - panelWidth) / 2, 24, panelWidth, 68, 22);
  ctx.fill();
  ctx.fillStyle = gameOver ? '#ffdc81' : '#ffffff';
  ctx.fillText(label, width / 2, 58);
  ctx.restore();
}

function draw() {
  drawBeach(-extra, width + extra);
  drawBarriers();
  drawEddy();
  drawDistance();
}

const portrait = window.matchMedia('(orientation: portrait)');
let frameId;

function run(now) {
  // Verificar também entre quadros para não atravessar barreiras em caso de atraso.
  while (lastFrame < now && !gameOver) {
    const next = Math.min(now, lastFrame + 5);
    distance += speed * (next - lastFrame) / 1000;
    lastFrame = next;
    if (jumpStart !== null && lastFrame - jumpStart >= jumpDuration) jumpStart = null;
    gameOver = hitsBarrier();
  }
  draw();
  if (!gameOver) frameId = requestAnimationFrame(run);
}

portrait.addEventListener('change', () => {
  if (lastFrame === null || gameOver) return;
  if (portrait.matches) {
    cancelAnimationFrame(frameId);
    return;
  }
  const now = performance.now();
  if (jumpStart !== null) jumpStart += now - lastFrame;
  lastFrame = now;
  frameId = requestAnimationFrame(run);
});

function jump() {
  if (portrait.matches) return;
  if (gameOver) {
    gameOver = false;
    distance = 0;
    lastFrame = null;
    jumpStart = null;
    resize();
  }
  if (jumpStart !== null) return;
  jumpStart = lastFrame ?? performance.now();
  if (lastFrame !== null) return;
  lastFrame = jumpStart;
  frameId = requestAnimationFrame(run);
}

const jumpButton = document.querySelector('button');
function handlePointer(event) {
  if (event.button === 0 && event.isPrimary) jump();
}

canvas.addEventListener('pointerdown', handlePointer);
window.addEventListener('keydown', event => {
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (!event.repeat) jump();
});

jumpButton.addEventListener('pointerdown', handlePointer);
jumpButton.addEventListener('click', event => {
  // Cliques de teclado ou tecnologia assistiva não geram pointerdown.
  if (event.detail === 0) jump();
});

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  const scale = Math.min(canvas.width / width, canvas.height / height);
  if (!scale) return;
  extra = (canvas.width / scale - width) / 2;
  ctx.setTransform(scale, 0, 0, scale, extra * scale, (canvas.height - height * scale) / 2);
  draw();
}

window.addEventListener('resize', resize);
resize();
