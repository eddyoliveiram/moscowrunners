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
let view = { left: 0, right: width };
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
  const startX = view.left - 56;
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
    ctx.rect(view.left, 0, view.right - view.left, floor);
    ctx.rect(fall.gap.x - distance, floor, fall.gap.width, view.bottom - floor);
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

function updateTrack() {
  // A geração sempre cobre a pista lógica, mesmo com a câmera aproximada.
  track.update(distance + Math.min(0, view.left), distance + Math.max(width, view.right));
}

function draw() {
  const { left, right, zoom, floor, extra, top } = view;
  if (!zoom) return;
  if (!entering) updateTrack();
  ctx.save();
  // Reservar a diferença de altura do patamar para os pés da placa.
  ctx.translate(0, floor - 600 - (zoom - 1) * beachTrack.maxRise);
  drawAriramba(ctx, -extra, width + extra, distance, ambientTime);
  ctx.restore();
  ctx.save();
  ctx.translate(-extra - left * zoom, floor - 600 * zoom);
  ctx.scale(zoom, zoom);
  drawTrack(ctx, left, right, distance, track, view.bottom);
  drawObstacles(ctx, track, distance, left, right);
  drawEddy();
  ctx.restore();
  ctx.save();
  ctx.translate(0, top);
  scoreboard.draw(ctx, Math.floor(distance / unitsPerMeter), ambientTime, gameOver);
  ctx.restore();
}

const portrait = window.matchMedia('(orientation: portrait)');
const panel = document.querySelector('#audio-panel');
let frameId;
let paused = portrait.matches || document.hidden;

function land(atDistance) {
  eddyMotion.land(atDistance);
  jumpStart = null;
}

function animating() {
  return !gameOver || (fall && fall.elapsed < fallDuration);
}

function run(now) {
  if (paused) return;
  const before = distance;
  const inAir = jumpStart !== null;
  const ended = gameOver;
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
      updateTrack();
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
      updateTrack();
    }
    if (lastFrame === landing) land(distance);
    const gap = jumpStart === null && track.gapAt(world);
    if (gap) fall = { gap, elapsed: 0 };
    gameOver = !!gap || track.hits(world, feetY());
  }
  scoreboard.update(Math.floor(before / unitsPerMeter), Math.floor(distance / unitsPerMeter), ambientTime, gameOver);
  if (gameOver && !ended) {
    sound.state('end');
    sound.cue(fall ? 'fall' : 'hit');
  } else if (!gameOver && jumpStart === null) {
    const cue = inAir ? 'land' : eddyMotion.contact(before, distance);
    if (cue) sound.cue(cue);
  }
  draw();
  if (animating()) frameId = requestAnimationFrame(run);
}

function syncPause() {
  const away = portrait.matches || document.hidden;
  sound.state(away ? 'away' : panel.open ? 'settings' :
    gameOver ? 'end' : lastFrame === null ? 'idle' : 'run');
  const next = away || panel.open;
  if (paused === next) return;
  paused = next;
  fullscreenTouch = null;
  previousTime = null;
  if (paused) {
    cancelAnimationFrame(frameId);
  } else if (animating()) {
    const now = performance.now();
    if (jumpStart !== null) jumpStart += now - lastFrame;
    if (lastFrame !== null) lastFrame = now;
    frameId = requestAnimationFrame(run);
  }
}

portrait.addEventListener('change', syncPause);
window.addEventListener('visibilitychange', syncPause);
document.querySelector('#audio-toggle').addEventListener('click', () => {
  sound.unlock();
  panel.showModal();
  syncPause();
});
document.querySelector('#close-audio').addEventListener('click', () => panel.close());
panel.addEventListener('close', () => {
  canvas.focus({ preventScroll: true });
  syncPause();
});

function jump() {
  if (paused) return;
  if (gameOver) {
    gameOver = false;
    fall = null;
    track = newTrack();
    entering = true;
    distance = 0;
    scoreboard.update(0, 0, ambientTime, false);
    lastFrame = null;
    jumpStart = null;
    resize();
  }
  if (jumpStart !== null) return;
  const world = distance + playerX;
  jumpFloor = track.floorAt(world);
  flightTime = entering ? jumpDuration : track.flight(world);
  sound.unlock();
  if (entering) sound.state('run');
  sound.cue('jump');
  eddyMotion.takeOff(distance, entering);
  jumpStart = lastFrame ?? performance.now();
  if (lastFrame !== null) return;
  lastFrame = jumpStart;
  cancelAnimationFrame(frameId);
  previousTime = null;
  frameId = requestAnimationFrame(run);
}

let fullscreenTouch = null;

function handlePointer(event) {
  if (event.button !== 0 || !event.isPrimary || paused) return;
  // Só a primeira entrada da página começa com lastFrame nulo.
  // No reinício, jump() zera e restaura o relógio no mesmo comando.
  if (lastFrame === null && event.pointerType === 'touch' && event.isTrusted) {
    fullscreenTouch = event.pointerId;
  }
  jump();
}

window.addEventListener('pointercancel', event => {
  if (event.pointerId === fullscreenTouch) fullscreenTouch = null;
});

// Em telas sensíveis ao toque, a ativação necessária ocorre ao soltar o dedo.
// A entrada de Eddy já começou no pointerdown e não espera pelo navegador.
window.addEventListener('pointerup', async event => {
  if (event.pointerType === 'touch' && event.isPrimary && !paused && lastFrame !== null) sound.unlock();
  if (event.pointerId !== fullscreenTouch || !event.isTrusted) return;
  fullscreenTouch = null;
  const root = document.documentElement;
  if (portrait.matches || document.fullscreenElement || !document.fullscreenEnabled ||
      typeof root.requestFullscreen !== 'function') return;
  try {
    await root.requestFullscreen();
  } catch {
    // Se o navegador recusar, a partida continua na janela atual.
  }
});

canvas.addEventListener('pointerdown', handlePointer);
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || paused || event.target.closest?.('button, input')) return;
  event.preventDefault();
  if (!event.repeat) jump();
});

function framing(w, h) {
  // Converter os espaços reservados pelo navegador de pixels CSS para o jogo.
  const unit = height / h;
  const style = getComputedStyle(canvas);
  const inset = edge => (parseFloat(style.getPropertyValue('--safe-' + edge)) || 0) * unit;
  const start = inset('left'), end = w * unit - inset('right'), top = inset('top');
  const extra = (w * unit - width) / 2;
  const floor = Math.min(600, height - inset('bottom') - 72);

  // Transição contínua de 1,50× em celulares para 1,35× em telas grandes.
  const target = 1.35 + .15 * Math.max(0, Math.min(1, (720 - h) / 300));
  // Patamar mais alto + salto + altura do corpo, com folga acima do cabelo.
  const verticalLimit = (floor - top - height * .04) / (beachTrack.maxRise + beachTrack.jumpHeight + 148);
  // Do fim do maior vão até a abertura da janela de salto da M19.
  const ahead = speed * 1.5 + beachTrack.maxGap / 2 + beachTrack.earliestJump;
  const zoom = Math.min(target, verticalLimit, (end - start) / (ahead + 100));
  const anchor = Math.min(start + (end - start) * .22, end - ahead * zoom);
  return { extra, zoom, floor, top, bottom: 600 + (height - floor) / zoom,
    left: playerX - anchor / zoom,
    right: playerX + (w * unit - anchor) / zoom };
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h || portrait.matches) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  view = framing(w, h);
  const scale = canvas.height / height;
  ctx.setTransform(scale, 0, 0, scale, view.extra * scale, 0);
  draw();
}

window.addEventListener('resize', resize);
window.addEventListener('fullscreenchange', () => {
  fullscreenTouch = null;
  resize();
});
resize();
if (!paused) frameId = requestAnimationFrame(run);
