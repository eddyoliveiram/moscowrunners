// Execute com node milestones/M19/verificar.js. Simula o relógio do jogo
// sem renderização. As capturas do navegador verificam a parte visual.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const noop = () => {};
const element = { addEventListener: noop, getContext: noop, clientWidth: 0, clientHeight: 0 };
const sources = ['track.js', 'eddy.js', 'app.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../..', file), 'utf8')).join('\n');
vm.runInNewContext(sources + '\n(' + verify + ')()', {
  console, URLSearchParams, location: { search: '?seed=1' },
  document: { querySelector: () => element, createElement: () => ({}) },
  window: { ...element, matchMedia: () => element },
  sound: { state: noop, unlock: noop, cue: noop }, scoreboard: { update: noop },
  Image: class {}, Path2D: class {}, performance: { now: () => 0 },
  requestAnimationFrame: noop, cancelAnimationFrame: noop
});

function verify() {
  draw = () => {};
  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  function start(seed) {
    gameOver = true;
    jump();
    track = beachTrack.create(seed);
    run(800);
    check(!entering && distance === 0 && jumpStart === null, 'Entrada');
  }

  function simulate(seed, fps, offset) {
    start(seed);
    const passed = [];
    let jumps = 0;
    for (let i = 0; passed.length < 100 && i < fps * 240; i++) {
      const p = track.pieces.find(item => !passed.includes(item));
      const delta = p.x + p.width/2 - (distance + playerX);
      if ((p.h || p.type === 'gap') && delta <= 120 - offset && delta > 0 && jumpStart === null) {
        jump();
        jumps++;
      }
      if (delta <= -Math.max(p.width/2, 155)) {
        check(jumpStart === null && feetY() === track.floorAt(distance + playerX), 'Pouso');
        passed.push(p);
      }
      run(800 + (i+1)*1000/fps);
      check(!gameOver, 'Derrota em ' + [seed, fps, distance, p.type].join(' / '));
      check(track.pieces.length < 10, 'Descarte de trechos');
    }
    check(passed.length === 100 && jumps === 72, 'Sequência incompleta');
    console.log({ seed, fps, jumps, meters: Math.floor(distance/50) });
    return JSON.stringify(passed);
  }

  const paths = new Set();
  for (const seed of [1, 902, 1337]) {
    const slow = simulate(seed, 30, -18);
    const fast = simulate(seed, 60, 14);
    check(slow === fast, 'O percurso mudou com a taxa de quadros');
    paths.add(slow);
  }
  check(paths.size === 3, 'As sementes repetiram percursos');
  const gap = { type: 'gap', x: 0, width: 120, floor: 600, endFloor: 600 };
  for (const p of [{ ...gap, x: 310 }, { ...gap, x: 700, width: 400 },
    { ...gap, x: 700, type: 'crate', width: 56, h: 200 }]) {
    check(beachTrack.validated(p, gap).type === 'sand', 'Trecho impossível aceito');
  }

  start(1);
  track.update(0, 5500);
  for (const p of track.pieces.slice(0, 7)) {
    start(1);
    track.update(0, 5500);
    const center = p.x + p.width/2 - playerX;
    if (p.type === 'ramp') {
      distance = center - 120;
      const y = feetY();
      jump();
      run(lastFrame + flightTime);
      check(jumpStart === null && Math.abs(feetY()-y) > 20, 'Troca de altura');
      check(Math.abs(feetY()-y+beachTrack.lift(flightTime/800)) < .01, 'Arco na rampa');
      continue;
    }
    distance = p.x - playerX - 150;
    run(lastFrame + 600);
    check(gameOver && !!fall === (p.type === 'gap'), 'Derrota por ' + p.type);
    const frozen = distance;
    run(lastFrame + 200);
    check(distance === frozen, 'Distância após derrota');
    if (p.type === 'gap') {
      start(1);
      track.update(0, 5500);
      distance = center - 240;
      jump();
      run(lastFrame + 350);
      jump();
      run(lastFrame + 450);
      check(gameOver && fall, 'Salto antecipado e comando no ar');
    } else {
      const top = p.floor - p.h;
      check(track.hits(center+playerX, top+.2) && !track.hits(center+playerX, top-.2), p.type);
    }
  }
  console.log('M19 OK');
}
