// Coordenadas locais em unidades da pista. A origem fica sob o quadril, na areia.
const eddyMotion = (() => {
  const { sin, cos, PI } = Math;
  const step = 96;
  const cycle = 2 * step;
  let landedAt = 0;
  let tookOffAt = 0;
  let nearStarts = true;
  let nearLeads = true;

  function phase(distance) {
    return (distance - landedAt + (nearStarts ? 0 : step)) % cycle;
  }

  function takeOff(distance, entering) {
    if (entering) {
      landedAt = 0;
      nearStarts = false;
    }
    tookOffAt = distance;
    // O pé em apoio impulsiona o corpo. Na fase aérea, manter à frente
    // o joelho que já avançou, até pouco antes da troca de apoio.
    nearLeads = (phase(distance) + 8) % cycle >= step;
  }

  function land(distance) {
    landedAt = distance;
    nearStarts = nearLeads;
  }

  // O apoio começa com a sola plana. Ao levantar o calcanhar, manter a
  // ponta (14, 8) presa ao mesmo grão de areia até soltar o pé.
  function support(d) {
    const roll = .95 * (Math.max(0, d - 25) / 35) ** 2;
    return [34 - d - 14 * cos(roll) + 8 * sin(roll), -14 * sin(roll) - 8 * cos(roll), roll];
  }

  // Distância, x e y do tornozelo, rotação da sandália. O pé volta pelo ar.
  const recovery = [
    [60, ...support(60)], [78, -32, -31, 1.14], [96, -24, -36, 1.26],
    [110, -15, -32, 1.14], [125, -10, -25, .98], [137, -1, -22, .75],
    [150, 13, -21, .4], [160, 23, -23, .06], [175, 30, -21, -.22], [184, 26, -15, -.21],
    [cycle, ...support(0)], [cycle + 8, ...support(8)]
  ];

  // Hermite cúbica com tangentes compartilhadas entre quadros vizinhos.
  function swing(d) {
    let i = 0;
    while (d > recovery[i + 1][0]) i++;
    const a = recovery[i], b = recovery[i + 1];
    const prev = recovery[i - 1] || a, next = recovery[i + 2];
    const span = b[0] - a[0], t = (d - a[0]) / span;
    return [1, 2, 3].map(k => {
      const v0 = (b[k] - prev[k]) * span / (b[0] - prev[0]);
      const v1 = (next[k] - a[k]) * span / (next[0] - a[0]);
      return a[k] + (b[k] - a[k]) * t*t*(3 - 2*t)
        + t*(1 - t) * ((1 - t)*v0 - t*v1);
    });
  }

  function side(d) {
    const [x, y, pitch] = d <= 60 ? support(d) : swing(d);
    const beat = (d + 12) * PI / step;
    return { x, y, pitch, arm: -.22 - 1.04 * cos(beat), forearm: .95 - 1.09 * cos(beat - .32) };
  }

  function running(d, sinceLanding) {
    const beat = (d - 25) * 2 * PI / step;
    const absorb = sinceLanding < 72 ? sin(PI * sinceLanding / 72) ** 2 : 0;
    return {
      height: 46 - 5 * cos(beat) - 3 * absorb,
      lean: .19 + .035 * cos(beat) + .085 * absorb,
      nod: .025 * sin(beat) + .05 * absorb,
      near: side(d), far: side((d + step) % cycle)
    };
  }

  function blend(a, b, t) {
    const weight = t * t * (3 - 2 * t);
    for (const key in a) a[key] += (b[key] - a[key]) * weight;
  }

  function pose(distance, progress) {
    if (progress === null) return running(phase(distance), distance - landedAt);

    // Preservar a passada inicial. Na descida, estender o pé que vai tocar
    // a areia e preparar a primeira passada sem contar o percurso no ar.
    const p = progress;
    const impulse = .28;
    const descent = .32;
    const tuck = sin(p * PI);
    const reach = cos(p * PI);
    const front = {
      x: 24 - 6*tuck - 9*reach, y: -15 - 20*tuck, pitch: .28 + .52*reach,
      arm: -1.03 - .32*tuck, forearm: -.4 - .22*reach
    };
    const back = {
      x: -30 + 12*tuck - 2*reach, y: -19 - 10*tuck + 4*reach, pitch: 1.13 + .22*tuck,
      arm: .55 + .48*reach, forearm: 1.96 + .6*reach
    };
    const body = { height: 47 - 3*tuck, lean: .17 - .11*reach, nod: .06 - .13*reach };
    const near = nearLeads ? front : back, far = nearLeads ? back : front;
    if (p < impulse || p > 1 - descent) {
      const stride = distance - (distance - tookOffAt) * p / (2 * impulse);
      const approach = (cycle + (nearLeads ? 0 : step) - (1 - p) * step) % cycle;
      const base = p < impulse ? running(phase(stride), stride - landedAt) : running(approach, step);
      const t = p < impulse ? 1 - p / impulse : 1 - (1 - p) / descent;
      blend(near, base.near, t);
      blend(far, base.far, t);
      blend(body, base, t);
    }
    return { ...body, near, far };
  }

  // Moldes locais de cada peça, reaproveitados em todos os quadros.
  const ink = '#291d20';
  const skin = { base: '#f6b584', light: '#ffce9b', shade: '#c16b50', cloth: '#788047' };
  const distant = { base: '#da8766', light: '#f3a87a', shade: '#a35040', cloth: '#535a34' };
  const paths = new Map();
  function paint(c, color, shape, stroke = 0) {
    if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
    const path = paths.get(shape);
    c.fillStyle = color;
    c.fill(path);
    if (stroke) {
      c.strokeStyle = ink;
      c.lineWidth = stroke;
      c.stroke(path);
    }
  }

  function sandal(c, tone) {
    paint(c, tone.base, 'M-4 -4 L4 -4 Q4 0 8 1 L13 3 Q16 6 11 6 H-5 Q-6 3 -4 -4', 1.3);
    paint(c, tone.shade, 'M-4 -3 L-1 -3 L-2 2 L6 5 L-5 5 Z');
    paint(c, '#192333', 'M-5 -2 L1 0 L4 5 H1 L-1 2 L-5 1 Z M5 5 Q5 1 8 0 L11 1 Q8 3 8 5 Z', .85);
    paint(c, '#384051', 'M-5 5 H13.35 V7.35 H-5 Z', 1.3);
    paint(c, '#e8af77', 'M10 3 L13 4 H10 Z');
  }

  function leg(c, foot, height, tone) {
    const { x, y, pitch } = foot;
    const dy = y + height;
    // Duas partes de mesmo comprimento. O joelho dobra para a direita.
    const length = Math.hypot(x, dy);
    const bend = Math.sqrt(Math.max(0, 22.25 ** 2 - length ** 2 / 4)) / length;
    const kneeX = x / 2 + dy * bend, kneeY = dy / 2 - x * bend;

    c.save();
    c.translate(kneeX, kneeY);
    c.rotate(-Math.atan2(x - kneeX, dy - kneeY));
    paint(c, tone.base, 'M-6 -1 Q-5 -7 1 -6 Q7 -5 6 1 L4 20 Q0 22 -4 20 L-6 9 Z', 1.6);
    paint(c, tone.shade, 'M-5 -2 L-1 1 L-3 7 L-1 20 H-3.5 L-5.5 8 Z');
    paint(c, tone.light, 'M1 -3 Q6 -3 4 1 L2 3 L0 2 Z');
    c.restore();

    c.save();
    c.translate(x, dy);
    c.rotate(pitch);
    sandal(c, tone);
    c.restore();

    c.save();
    c.rotate(-Math.atan2(kneeX, kneeY));
    paint(c, tone.base, 'M-7 13 H7 L6 22 Q4 27 0 27 Q-5 27 -6 22 Z');
    paint(c, tone.shade, 'M-6 14 L6 18 L5 21 Q-2 17 -5 22 Z');
    paint(c, tone.cloth, 'M-11 -1 Q-9 -10 3 -8 Q11 -7 11 1 L10 17 Q1 20 -9 18 Z', 1.65);
    paint(c, '#404327', 'M-10 -1 L-3 4 L-6 6 L-5 16 L7 17 L-8.5 17 Z');
    paint(c, '#a3a361', 'M6 1 L9 3 L8 14 L6 11 Z');
    paint(c, '#343422', 'M-8 15 Q1 16 9 14 L9 15 Q0 17 -8 16 Z');
    if (tone === skin) {
      paint(c, '#666b3e', 'M-7 4 L2 5 V13 L-3 14 L-7 12 Z', .85);
      paint(c, '#858952', 'M-7 4 L3 4 V7 L-2 8 L-7 7 Z', .75);
    }
    c.restore();
  }

  function arm(c, side, tone, shoulder) {
    const { arm, forearm } = side;
    c.save();
    c.translate(shoulder + 2 * sin(arm), -35);
    c.rotate(-arm);
    paint(c, tone.base, 'M-6 20 L-7 2 Q-7 -6 -1 -6 Q6 -7 7 1 L5 20 Q0 26 -6 20 Z', 1.6);
    paint(c, tone.shade, 'M-6 2 Q-3 10 5 9 L1 12 L-3 12 L-1 20 L-5 19 Z');
    paint(c, tone.light, 'M-4 0 Q1 -7 5 0 Q1 -2 -4 0');
    c.translate(0, 19);
    paint(c, tone.base, 'M-5 0 A5 5 0 1 0 5 0 A5 5 0 1 0 -5 0', 1.45);
    paint(c, tone.base, 'M-5 -6 H5 V1 H-5 Z');
    c.rotate(arm - forearm);
    paint(c, tone.base, 'M-4 -4 Q-7 0 -4 9 L-4 18 H4 L5.5 3 Q6 -2 3 -4', 1.45);
    paint(c, tone.shade, 'M-4 -2 L-2 2 L-2 11 L3 15 L-3 16 Z');
    paint(c, tone.light, 'M2 2 Q5 -2 4 3 L3 10 Z');
    paint(c, tone.base, 'M-4 16 L4 15 L6 19 L6 24 Q5 27 2 26 L-3 26 Q-6 25 -6 21 Z', 1.55);
    paint(c, tone.shade, 'M-5 20 L-2 24 L5 23 L4 25 L-3 25 Z');
    paint(c, '#8e4837', 'M2 19 L6 18 V19 Z M2 22 L6 21 V22 Z M2 24 L6 23 V24 Z');
    if (tone === skin) {
      paint(c, '#242737', 'M-5 12 H5 V16 H-5 Z', 1.1);
      paint(c, '#6596aa', 'M-3 14 A3 3 0 1 0 3 14 A3 3 0 1 0 -3 14', 1.4);
      paint(c, '#c7f7ff', 'M-1 12 L1 13 L-1 15 Z');
    }
    c.restore();
  }

  const face = new Path2D('M40 278 H125 V374 H87 L77 369 L65 361 L53 350 H40 Z');
  function torso(c, sheet, nod) {
    paint(c, '#253753', 'M-14 -8 L-13 -29 Q-20 -39 -6 -43 L8 -42 Q17 -39 15 -26 L14 -10 Q2 -6 -14 -8 Z', 1.8);
    paint(c, '#131f37', 'M-13 -31 Q-5 -20 11 -27 Q6 -21 -7 -21 L-9 -17 L4 -14 L-11 -15 L5 -10 L-13 -9 Z');
    paint(c, '#405573', 'M-2 -32 Q8 -33 13 -35 L12 -31 Z M-6 -17 L13 -21 L9 -18 Z');
    paint(c, '#d68762', 'M-6 -51 L8 -51 L10 -39 Q11 -34 3 -36 Q-4 -38 -6 -44 Z', 1.45);
    paint(c, '#924939', 'M-6 -46 L9 -39 L8 -48 Z');
    // Rosto e cabelo da primeira pose de corrida. Compensar a inclinação
    // do tronco para manter o olhar estável.
    c.translate(4, -41);
    c.rotate(nod);
    c.scale(.65, .65);
    c.translate(-80, -370);
    c.clip(face);
    c.drawImage(sheet, 40, 278, 85, 99, 40, 278, 85, 99);
  }

  function draw(c, sheet, pose) {
    const { near, far, height, lean, nod } = pose;
    c.lineJoin = 'round';
    c.translate(0, -height);
    c.save();
    c.rotate(lean);
    arm(c, far, distant, 9);
    c.restore();
    leg(c, far, height, distant);
    paint(c, '#555c33', 'M-13 -10 L12 -9 Q17 1 8 8 L-7 8 Q-16 6 -13 -10 Z', 1.6);
    leg(c, near, height, skin);
    c.rotate(lean);
    c.save();
    torso(c, sheet, nod - lean);
    c.restore();
    arm(c, near, skin, -10);
  }

  function contact(before, distance) {
    const index = Math.floor((distance - landedAt) / step);
    if (index <= 0 || index === Math.floor((before - landedAt) / step)) return null;
    return (index % 2 === 0) === nearStarts ? 'left' : 'right';
  }

  return { takeOff, land, pose, draw, contact };
})();
