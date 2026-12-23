// Um contexto para a partida e as prévias. Os clipes são locais para funcionar via file://.
const sound = (() => {
  const key = 'moscowrunners.audio.v1';
  const levels = { music: 35, steps: 45, effects: 60 };
  const toggle = document.querySelector('#audio-toggle');
  const mute = document.querySelector('#mute');
  let context, playing, mode = 'idle', offset = 0, previewTimer;
  let previewTime = -Infinity;
  let firstJump = null;
  const buffers = {}, channels = {};
  const voices = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      for (const id in levels) {
        if (Number.isInteger(saved[id]) && saved[id] >= 0 && saved[id] <= 100) levels[id] = saved[id];
      }
      mute.checked = saved.muted === true;
    }
  } catch { /* Preferências em memória se o armazenamento não estiver disponível. */ }

  function applyLevels() {
    const silent = mute.checked || Object.values(levels).every(v => v === 0);
    toggle.classList.toggle('silent', silent);
    toggle.setAttribute('aria-label', silent ? 'Ajustes de áudio, som desligado' : 'Ajustes de áudio');
    for (const id in channels) {
      const value = mute.checked ? 0 : levels[id] / 100;
      const gain = channels[id].gain;
      const now = context.currentTime;
      // Os canais de efeitos ficam inativos entre os sons curtos.
      if (id !== 'music') gain.value = value;
      else {
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(gain.value, now);
        gain.linearRampToValueAtTime(value, now + .018);
      }
    }
  }

  function save() {
    applyLevels();
    try {
      localStorage.setItem(key, JSON.stringify({ ...levels, muted: mute.checked }));
    } catch { /* A preferência continua ativa nesta página. */ }
  }

  function unlock() {
    try {
      if (!context) {
        context = new AudioContext();
        for (const id in levels) {
          const channel = context.createGain();
          channel.gain.value = 0;
          channel.connect(context.destination);
          channels[id] = channel;
        }
        applyLevels();
        for (const name in clips) {
          const bytes = Uint8Array.from(atob(clips[name]), ch => ch.charCodeAt(0));
          context.decodeAudioData(bytes.buffer).then(buffer => {
            buffers[name] = buffer;
            if (name === 'music' && mode === 'run') startMusic();
            if (name === 'jump' && mode === 'run' && firstJump !== null &&
                performance.now() - firstJump < 160) play('jump', 'effects');
          }).catch(() => {});
        }
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch { /* O jogo também funciona com áudio indisponível. */ }
  }

  function play(name, channel) {
    if (!buffers[name] || mute.checked || !levels[channel]) return;
    const src = context.createBufferSource();
    src.buffer = buffers[name];
    if (name === 'fall') {
      src.playbackRate.setValueAtTime(1.2, context.currentTime);
      src.playbackRate.linearRampToValueAtTime(.56, context.currentTime + .45);
    }
    src.connect(channels[channel]);
    voices.add(src);
    src.onended = () => voices.delete(src);
    src.start();
  }

  function startMusic() {
    if (!buffers.music || playing) return;
    const source = context.createBufferSource();
    const fade = context.createGain();
    const now = context.currentTime;
    source.buffer = buffers.music;
    source.loop = true;
    source.connect(fade).connect(channels.music);
    fade.gain.value = 0;
    fade.gain.setTargetAtTime(1, now, .025);
    const position = mode === 'run' ? offset : 0;
    source.start(now, position);
    playing = { source, fade, start: now - position };
  }

  function stopMusic() {
    if (!playing) return;
    const { source, fade, start } = playing;
    const now = context.currentTime;
    if (mode === 'run') offset = (now - start) % source.buffer.duration;
    fade.gain.setTargetAtTime(0, now, .012);
    source.stop(now + .065);
    playing = null;
  }

  function state(next) {
    if (mode === next) return;
    firstJump = null;
    clearTimeout(previewTimer);
    stopMusic();
    for (const voice of voices) voice.stop();
    voices.clear();
    mode = next;
    if (next === 'idle' || next === 'end') offset = 0;
    if (next === 'run') startMusic();
  }

  function cue(name) {
    if (mode === 'run' || mode === 'end') {
      if (name === 'jump' && !buffers.jump) firstJump = performance.now();
      if (name === 'left' || name === 'right') play(name, 'steps');
      else play(name, 'effects');
    }
  }

  function preview(id) {
    unlock();
    if (mode !== 'settings' || mute.checked || !context) return;
    if (id === 'music') {
      startMusic();
      clearTimeout(previewTimer);
      previewTimer = setTimeout(stopMusic, 3000);
    } else if (context.currentTime - previewTime > .25) {
      previewTime = context.currentTime;
      if (id === 'steps') play('left', 'steps');
      else play('jump', 'effects');
    }
  }

  for (const id in levels) {
    const slider = document.getElementById(id);
    const output = slider.nextElementSibling;
    slider.value = levels[id];
    output.value = levels[id] + '%';
    slider.addEventListener('input', () => {
      levels[id] = slider.valueAsNumber;
      output.value = slider.value + '%';
      save();
      preview(id);
    });
  }
  mute.addEventListener('change', save);
  applyLevels();
  return { unlock, state, cue };
})();
