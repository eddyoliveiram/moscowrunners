// O percurso usa coordenadas do mundo. x é o início do trecho, não a posição na tela.
const beachTrack = (() => {
  const speed = 300, duration = 800, height = 160, radius = 48;
  const reach = speed * duration / 1000;
  const tolerance = 20; // Janela de pelo menos 133 ms para acionar o pulo.
  const maxRise = 48, maxGap = 144;

  function lift(p) {
    return 4 * height * p * (1 - p);
  }

  // Cada perigo fica em um patamar. Testar o pior instante de comando e
  // envolver o objeto inteiro, inclusive os espaços entre as pedras.
  function safe(piece, previous) {
    const { type, x, width, h, floor, endFloor } = piece;
    if (previous) {
      if (floor !== previous.endFloor || x < previous.x + previous.width + 180) return false;
      // Mesmo saltando tarde e depois cedo, reservar 320 ms de recuperação.
      if (type !== 'ramp' && previous.type !== 'ramp') {
        const spacing = x + width/2 - (previous.x + previous.width/2);
        if (spacing < reach + 2*tolerance + .32*speed) return false;
      }
    }
    if (type === 'ramp') return Math.abs(endFloor - floor) <= width * .16;
    if (floor !== endFloor) return false;
    const extent = width / 2 + tolerance;
    if (type === 'gap') return extent + 26 <= reach / 2;
    // Em cada faixa de uma unidade, combinar a menor altura do salto
    // com a parte mais baixa do círculo de colisão nessa faixa.
    for (let dx = 0; dx < radius; dx++) {
      const clearance = lift(.5 - (extent + dx + 1) / reach);
      if (clearance + radius - Math.sqrt(radius ** 2 - dx ** 2) <= h) return false;
    }
    return true;
  }

  function validated(piece, previous) {
    if (safe(piece, previous)) return piece;
    const floor = previous ? previous.endFloor : piece.floor;
    const x = previous ? previous.x + previous.width + 200 : piece.x;
    return { type: 'sand', x, width: 180, floor, endFloor: floor };
  }

  function create(seed) {
    let state = seed >>> 0;
    function pick(min, max) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return min + Math.floor((max - min + 1) * state / 4294967296);
    }
    const pieces = [];
    let bag = [], center = 1530, initialFloor = 600, count = 0;
    function append() {
      const prev = pieces[pieces.length - 1];
      const floor = prev ? prev.endFloor : initialFloor;
      if (!bag.length) {
        bag = ['barrier', 'log', 'crate', 'rocks', 'gap'];
      }
      // Duas mudanças de nível a cada cinco perigos. O sorteio sem
      // reposição garante variedade mesmo em partidas curtas.
      const ramp = count % 7 === 2 || count % 7 === 5;
      let type = 'ramp';
      if (!ramp) {
        let index = pick(0, bag.length - 1);
        if (bag.length > 1 && prev && bag[index] === prev.type) index = (index + 1) % bag.length;
        type = bag.splice(index, 1)[0];
      }
      const sizes = {
        barrier: [52, 64], crate: [pick(51, 61), pick(62, 76)],
        log: [pick(80, 98), pick(28, 34)], rocks: [pick(70, 85), pick(43, 55)],
        gap: [pick(110, maxGap), 0], ramp: [pick(310, 365), 0]
      };
      const [width, h] = sizes[type];
      const endFloor = ramp ? (floor === 600 ? 600 - pick(34, maxRise) : 600) : floor;
      const x = center - width / 2;
      const part = validated({ type, x, width, h, floor, endFloor, variant: pick(0, 3) }, prev);
      pieces.push(part);
      center += pick(455, 610);
      count++;
    }

    function update(left, right) {
      while (center < right + 400) append();
      while (pieces.length && pieces[0].x + pieces[0].width < left - 200) {
        initialFloor = pieces.shift().endFloor;
      }
    }

    function floorAt(x) {
      for (const p of pieces) {
        if (x <= p.x) return p.floor;
        if (p.type === 'ramp' && x < p.x + p.width) {
          const t = (x - p.x) / p.width;
          return p.floor + (p.endFloor - p.floor) * t*t*(3 - 2*t);
        }
      }
      return pieces.length ? pieces[pieces.length - 1].endFloor : initialFloor;
    }

    function gapAt(x) {
      return pieces.find(p => p.type === 'gap' && x >= p.x && x < p.x + p.width);
    }

    // Mesma parábola em relação ao ponto de saída. Procurar o encontro
    // com a superfície durante a descida, inclusive em uma rampa.
    function flight(x) {
      const y = floorAt(x);
      if (floorAt(x + reach) === y) return duration;
      let lo = .5, hi = 1.1;
      for (let i = 0; i < 18; i++) {
        const t = (lo + hi) / 2;
        if (y - lift(t) < floorAt(x + t * reach)) lo = t;
        else hi = t;
      }
      return hi * duration;
    }

    function hits(x, feet) {
      for (const p of pieces) {
        if (!p.h || x < p.x - radius || x > p.x + p.width + radius) continue;
        const u = x - p.x;
        function touches(start, end, h) {
          const dx = Math.max(start - u, u - end, 0);
          const dy = Math.max(p.floor - h - feet + radius, 0);
          return dx*dx + dy*dy <= radius*radius;
        }
        if (p.type === 'rocks') {
          if (stones(p).some(([a,b,h]) => touches(a,b,h))) return true;
        } else if (touches(0, p.width, p.h)) return true;
      }
      return false;
    }
    return { pieces, update, floorAt, gapAt, flight, hits };
  }

  function stones({ width: w, h, variant }) {
    const mid = variant % 2 ? .55 : .43;
    return [[0, .4*w, h*.56], [(mid-.22)*w, (mid+.22)*w, h], [.63*w, w, h*.67]];
  }

  return { speed, duration, lift, create, validated, stones,
    maxRise, maxGap, jumpHeight: height, earliestJump: reach / 2 + tolerance };
})();
