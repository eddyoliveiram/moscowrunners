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
const beach = new Image();
beach.onload = draw;
beach.src = 'spritesheets/mapa_referencia.jpeg';

// Inversão alternada mantém as bordas vizinhas idênticas em cada emenda.
function drawStrip(left, right, offset, tileWidth, y, h, sx, sy, sw, sh) {
  for (let i = Math.floor((left + offset) / tileWidth); i * tileWidth - offset < right; i++) {
    const x = i * tileWidth - offset;
    ctx.save();
    ctx.translate(i % 2 ? x + tileWidth : x, y);
    if (i % 2) ctx.scale(-1, 1);
    ctx.drawImage(beach, sx, sy, sw, sh, 0, 0, tileWidth, h);
    ctx.restore();
  }
}

function drawBeach(left, right) {
  ctx.fillStyle = '#f5d69e';
  ctx.fillRect(left, 0, right - left, height);
  if (!beach.naturalWidth) return;

  // A faixa entre o placar e a cabeça do personagem contém só a paisagem.
  drawStrip(left, right, distance * 0.25, 1536, 0, 540, 0, 64, 1344, 458);
  drawStrip(left, right, distance, 420, 540, 180, 580, 695, 192, 60);
  const shore = ctx.createLinearGradient(0, 486, 0, 594);
  shore.addColorStop(0, '#ffebc000');
  shore.addColorStop(0.5, '#ffebc0');
  shore.addColorStop(1, '#ffebc000');
  ctx.fillStyle = shore;
  ctx.fillRect(left, 486, right - left, 108);

  ctx.fillStyle = '#80452348';
  ctx.fillRect(left, groundY, right - left, 3);
  ctx.fillStyle = '#ffffff70';
  ctx.fillRect(left, groundY - 2, right - left, 2);
}

function drawLocation() {
  ctx.save();
  ctx.translate(109 - extra, 659);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#48271c';
  ctx.fillRect(-86, -40, 172, 82);
  ctx.fillStyle = '#88502d';
  ctx.fillRect(-82, -36, 164, 72);
  ctx.fillStyle = '#ffedbd';
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px system-ui';
  ctx.fillText('PRAIA DO', 0, -6);
  ctx.font = '900 28px system-ui';
  ctx.fillText('ARIRAMBA', 0, 25);
  ctx.restore();
}

const playerX = 320;
const radius = 48;
let gameOver = false;

function jumpLift() {
  const progress = jumpStart === null ? 0 : (lastFrame - jumpStart) / jumpDuration;
  return 4 * jumpHeight * progress * (1 - progress);
}

// Coordenadas do JPEG: centro do recorte, linha abaixo da sola, largura e altura.
let entering = true;
let firstBarrierX = width;
const risingPose = [304, 762, 160, 230];
const airbornePose = [513, 747, 164, 230];
const landingPose = [713, 751, 160, 211];
const fallenPose = [645, 1004, 238, 178];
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
  eddy.height = sheet.height;
  const sprites = eddy.getContext('2d');
  sprites.filter = 'url(#eddy-key)';
  sprites.drawImage(sheet, 0, 0);
  draw();
};
sheet.src = 'spritesheets/personagem_eddy.jpeg';

function currentPose() {
  if (gameOver) return fallenPose;
  if (jumpStart === null) return runPoses[Math.floor(distance / 36) % runPoses.length];
  const progress = (lastFrame - jumpStart) / jumpDuration;
  if (progress < 0.25) return risingPose;
  return progress < 0.7 ? airbornePose : landingPose;
}

function drawEddy() {
  if (lastFrame === null) return;
  const [center, bottom, w, h] = currentPose();
  const scale = 0.65;
  const startX = -extra - risingPose[2] * scale / 2;
  const x = entering ? startX + (playerX - startX) * (lastFrame - jumpStart) / jumpDuration : playerX;
  ctx.drawImage(eddy, center - w / 2, bottom - h, w, h,
    x - w * scale / 2, groundY - (gameOver ? 0 : jumpLift()) - h * scale, w * scale, h * scale);
}

const barrierSpacing = 540;
const barrierWidth = 52;
const barrierHeight = 64;

function hitsBarrier() {
  const firstX = firstBarrierX - distance;
  const index = Math.max(0, Math.ceil((playerX - radius - barrierWidth - firstX) / barrierSpacing));
  const x = firstX + index * barrierSpacing;
  const dx = Math.max(x - playerX, playerX - x - barrierWidth, 0);
  const dy = Math.max(radius + jumpLift() - barrierHeight, 0);
  return dx * dx + dy * dy <= radius * radius;
}

function drawBarriers() {
  if (entering) return;
  const firstX = firstBarrierX - distance;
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
  drawLocation();
  drawDistance();
}

const portrait = window.matchMedia('(orientation: portrait)');
let frameId;

function run(now) {
  if (entering) {
    const landing = jumpStart + jumpDuration;
    lastFrame = Math.max(lastFrame, Math.min(now, landing));
    if (lastFrame >= landing) {
      entering = false;
      jumpStart = null;
      firstBarrierX = width + extra;
    }
  }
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
    entering = true;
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
