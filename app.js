const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const width = 1280;
const height = 720;
const { speed, duration: jumpDuration } = beachTrack;
const unitsPerMeter = 50;
const playerX = 320;
const fixedSeed = new URLSearchParams(location.search).get('seed');
function newTrack() {
  const seed = fixedSeed === null ? Math.floor(Math.random() * 4294967296) : Number(fixedSeed);
  return beachTrack.create(seed);
}
let track = newTrack();
let jumpFloor = 600;
let flightTime = jumpDuration;
let fall = null;
const fallDuration = 480;
let jumpStart = null;
let extra = 0;
let distance = 0;
let lastFrame = null;
let ambientTime = 0;
let previousTime = null;

let entering = true;
let gameOver = false;

function feetY() {
  if (jumpStart === null) return track.floorAt(distance + playerX);
  return jumpFloor - beachTrack.lift((lastFrame - jumpStart) / jumpDuration);
}

const eddy = document.createElement('canvas');
eddy.width = 0;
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

function drawEddy() {
  if (lastFrame === null || !eddy.width) return;
  const progress = jumpStart === null ? null : (lastFrame - jumpStart) / flightTime;
  const startX = -extra - 52;
  const x = entering ? startX + (playerX - startX) * progress : playerX;
  const world = distance + x;
  const floor = track.floorAt(world);
  const slope = Math.atan((track.floorAt(world+5) - track.floorAt(world-5)) / 10);
  const pose = eddyMotion.pose(distance, progress);
  ctx.save();
  if (fall) {
    const p = fall.elapsed / fallDuration;
    const center = fall.gap.x + fall.gap.width / 2 - distance;
    ctx.beginPath();
    ctx.rect(-extra, 0, width + 2*extra, floor);
    ctx.rect(fall.gap.x - distance, floor, fall.gap.width, height - floor);
    ctx.clip();
    ctx.translate(x + (center - x) * Math.min(1, p*2), floor + 290*p*p);
    ctx.rotate(.8*p);
    ctx.globalAlpha = 1 - p*p;
    eddyMotion.draw(ctx, eddy, pose);
  } else {
    const y = gameOver ? floor : feetY();
    if (!track.gapAt(world)) {
      const size = gameOver ? 72 : 39 - (floor-y)/8 - (pose.height-46)*.5;
      ctx.fillStyle = '#66381755';
      ctx.beginPath();
      ctx.ellipse(x, floor+1, size, 4, slope, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.translate(x,y);
    if (gameOver) {
      ctx.drawImage(eddy, 526, 826, 238, 178, -119*.65, -178*.65, 238*.65, 178*.65);
    } else {
      // Alinhar as solas à inclinação sem inclinar a cabeça junto com a pista.
      const tilt = slope * Math.max(0, 1 - (floor-y)/40);
      ctx.rotate(tilt);
      pose.lean -= tilt;
      pose.nod -= tilt;
      eddyMotion.draw(ctx, eddy, pose);
    }
  }
  ctx.restore();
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
  if (!entering) track.update(distance - extra, distance + width + extra);
  drawAriramba(ctx, -extra, width + extra, track, distance, ambientTime);
  drawObstacles(ctx, track, distance, -extra, width + extra);
  drawEddy();
  drawDistance();
}

const portrait = window.matchMedia('(orientation: portrait)');
let frameId;

function land(atDistance) {
  eddyMotion.land(atDistance);
  jumpStart = null;
}

function animating() {
  return !gameOver || (fall && fall.elapsed < fallDuration);
}

function run(now) {
  if (fall && previousTime !== null) {
    fall.elapsed = Math.min(fallDuration, fall.elapsed + Math.max(0, now - previousTime));
  }
  if (previousTime !== null) ambientTime += Math.max(0, now - previousTime) / 1000;
  previousTime = now;
  if (lastFrame === null) {
    draw();
    frameId = requestAnimationFrame(run);
    return;
  }
  if (entering) {
    const landing = jumpStart + jumpDuration;
    lastFrame = Math.max(lastFrame, Math.min(now, landing));
    if (lastFrame >= landing) {
      entering = false;
      land(distance);
      track.update(-extra, width + extra);
    }
  }
  // Verificar entre quadros e no pouso exato, mesmo junto à borda de um vão.
  while (lastFrame < now && !gameOver) {
    const landing = jumpStart === null ? Infinity : jumpStart + flightTime;
    const next = Math.min(now, lastFrame + 5, landing);
    distance += speed * (next - lastFrame) / 1000;
    lastFrame = next;
    const world = distance + playerX;
    if (world + 300 >= track.pieces[track.pieces.length - 1].x) {
      track.update(distance - extra, distance + width + extra);
    }
    if (lastFrame === landing) land(distance);
    const gap = jumpStart === null && track.gapAt(world);
    if (gap) fall = { gap, elapsed: 0 };
    gameOver = !!gap || track.hits(world, feetY());
  }
  draw();
  if (animating()) frameId = requestAnimationFrame(run);
}

portrait.addEventListener('change', () => {
  if (!animating()) return;
  previousTime = null;
  if (portrait.matches) {
    cancelAnimationFrame(frameId);
    return;
  }
  const now = performance.now();
  if (jumpStart !== null) jumpStart += now - lastFrame;
  if (lastFrame !== null) lastFrame = now;
  frameId = requestAnimationFrame(run);
});

function jump() {
  if (portrait.matches) return;
  if (gameOver) {
    gameOver = false;
    fall = null;
    track = newTrack();
    entering = true;
    distance = 0;
    lastFrame = null;
    jumpStart = null;
    resize();
  }
  if (jumpStart !== null) return;
  const world = distance + playerX;
  jumpFloor = track.floorAt(world);
  flightTime = entering ? jumpDuration : track.flight(world);
  eddyMotion.takeOff(distance, entering);
  jumpStart = lastFrame ?? performance.now();
  if (lastFrame !== null) return;
  lastFrame = jumpStart;
  cancelAnimationFrame(frameId);
  previousTime = null;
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
if (!portrait.matches) frameId = requestAnimationFrame(run);
