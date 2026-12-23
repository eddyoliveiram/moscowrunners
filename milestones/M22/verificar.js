// Execute com node milestones/M22/verificar.js. Usa o jogo com relógio controlado.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const noop = () => {};
const motion = { matches: false }, cues = [];
const element = { addEventListener: noop, getContext: noop, clientWidth: 0, clientHeight: 0 };
const sources = ['track.js', 'eddy.js', 'score.js', 'app.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../..', file), 'utf8')).join('\n');
vm.runInNewContext(sources + '\n(' + verify + ')()', {
  console, URLSearchParams, location: { search: '?seed=1' },
  document: { querySelector: () => element, createElement: () => ({}) },
  window: { ...element, matchMedia: q => q.includes('reduced') ? motion : element },
  sound: { state: noop, unlock: noop, cue: name => cues.push(name) },
  Image: class {}, Path2D: class {}, performance: { now: () => 0 },
  requestAnimationFrame: noop, cancelAnimationFrame: noop,
  assert: require('node:assert/strict'), cues, motion, noop
});
function verify() {
  draw = noop;
  // Identificar os efeitos pelos comandos de desenho do placar.
  function effect(m, time) {
    let result = 'normal';
    const surface = new Proxy({
      measureText(text) { return { width: text.length*22 }; },
      createLinearGradient() { result = 'brilho'; return { addColorStop: noop }; },
      bezierCurveTo() { result = 'ondas'; },
      scale(x) { if (motion.matches) assert.equal(x, 1); },
      fillText(text) { if (text === '1' && this.fillStyle === '#ffdc81' && motion.matches) result = 'cor'; }
    }, { get: (target, key) => target[key] ?? noop });
    scoreboard.draw(surface, m, time, false);
    return result;
  }

  for (const fps of [30, 60]) {
    for (const [from, to, big] of [[99,100], [199,201], [999,1001,true], [1099,1100], [1999,2000,true]]) {
      scoreboard.update(0, 0, 0, false);
      const duration = big ? 1.08 : .4;
      for (let i = 0; i <= Math.ceil(duration*fps); i++) {
        const t = i/fps;
        scoreboard.update(i ? to : from, to, t, false);
        assert.equal(effect(to, t), t >= duration ? 'normal' : big ? 'ondas' : 'brilho');
      }
      scoreboard.update(from, to, 2, false);
      scoreboard.update(to, to, 2.1, true);
      assert.equal(effect(to, 2.1), 'normal');
      scoreboard.update(to, 0, 2.2, false);
      assert.equal(effect(0, 2.2), 'normal');
    }

    gameOver = true;
    cues.length = 0;
    jump();
    jump();
    run(800);
    for (let i = 1; i <= Math.ceil(fps*1.28); i++) run(800 + i*1000/fps);
    assert.equal(cues.join(), 'jump,land,right,left,right,left');
    cues.length = 0;
    jump();
    run(lastFrame + 400);
    jump();
    assert.equal(cues.join(), 'jump');
    run(lastFrame + 400);
    assert.equal(cues.join(), 'jump,land');
    track.update(0, 5500);
    for (const p of track.pieces.slice(0, 7)) {
      gameOver = true;
      jump();
      run(800);
      track.update(0, 5500);
      cues.length = 0;
      distance = p.x - playerX - 150;
      eddyMotion.land(distance);
      for (let i = 1; i <= fps; i++) run(800 + i*1000/fps);
      if (p.type === 'ramp') assert.equal(cues.join(), 'right,left,right');
      else assert.equal(cues.join(), p.type === 'gap' ? 'right,fall' : 'right,hit');
    }
    console.log(fps, 'fps OK');
  }
  motion.matches = true;
  for (const m of [100, 1000]) {
    scoreboard.update(m-1, m, 0, false);
    assert.equal(effect(m, .2), 'cor');
  }
  console.log('M22 OK');
}
