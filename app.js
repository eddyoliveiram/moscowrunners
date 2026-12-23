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
  drawDistance();
  ctx.restore();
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
  draw();
  if (animating()) frameId = requestAnimationFrame(run);
}

portrait.addEventListener('change', () => {
  fullscreenTouch = null;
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
let fullscreenTouch = null;

function handlePointer(event) {
  if (event.button !== 0 || !event.isPrimary || portrait.matches) return;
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
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (!event.repeat) jump();
});

jumpButton.addEventListener('pointerdown', handlePointer);
jumpButton.addEventListener('click', event => {
  // Cliques de teclado ou tecnologia assistiva não geram pointerdown.
  if (event.detail === 0) jump();
});

function framing(w, h) {
  // Converter os espaços reservados pelo navegador de pixels CSS para o jogo.
  const unit = height / h;
  const style = getComputedStyle(canvas);
  const inset = edge => (parseFloat(style.getPropertyValue('--safe-' + edge)) || 0) * unit;
  const start = inset('left'), end = w * unit - inset('right'), top = inset('top');
  const extra = (w * unit - width) / 2;
  // Ignorar o deslocamento de :active ao reiniciar pelo botão pressionado.
  const buttonTop = h - parseFloat(getComputedStyle(jumpButton).bottom) - jumpButton.getBoundingClientRect().height;
  const floor = Math.max(420, Math.min(600, (buttonTop - 20) * unit));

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
if (!portrait.matches) frameId = requestAnimationFrame(run);
