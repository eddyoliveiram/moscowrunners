const scoreboard = (() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gold = '#ffdc81';
  let mark = null;

  function update(before, meters, time, ended) {
    if (ended || meters < before || meters === 0) mark = null;
    else if (Math.floor(meters / 100) > Math.floor(before / 100)) {
      const big = Math.floor(meters / 1000) > Math.floor(before / 1000);
      mark = { big, time, duration: reduced.matches ? .4 : big ? 1.08 : .4 };
    } else if (mark && time - mark.time >= mark.duration) mark = null;
  }

  function waves(c, edge, p) {
    c.save();
    c.globalAlpha = Math.sin(Math.PI*p);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      c.translate(edge - 4, 4);
      const reach = 26 + 86 * (1 - (1-p)**3);
      c.beginPath();
      c.moveTo(0, 13);
      c.bezierCurveTo(reach*.46, 16, reach*.5, -35, reach, -8);
      c.bezierCurveTo(reach*.73, -12, reach*.63, 31, 0, 21);
      c.fillStyle = '#10a8be';
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = '#e5fffe';
      c.stroke();
      for (let i = 0; i < 6; i++) {
        const y = 3 - (25 + i%3*10)*Math.sin(Math.PI*p) + 22*p*p;
        c.beginPath();
        c.ellipse(reach*(.34+i*.16), y, 3+i%2, 6, .4+p, 0, 2*Math.PI);
        c.fillStyle = i%2 ? gold : '#fff';
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  function draw(c, meters, time, ended) {
    const p = mark ? Math.min(1, (time-mark.time)/mark.duration) : 0;
    const pulse = Math.sin(Math.PI*p);
    const number = meters.toLocaleString('pt-BR');
    const numberFont = '800 42px system-ui, sans-serif';
    const smallFont = 'bold 27px system-ui, sans-serif';
    const prefix = ended ? 'Fim de corrida  ·  ' : '';
    c.save();
    c.translate(640, 58);
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.font = smallFont;
    const labelWidth = c.measureText(prefix).width;
    const unitWidth = c.measureText('m').width;
    c.font = numberFont;
    const digit = c.measureText('0').width;
    const advance = ch => ch === '.' ? 13 : digit;
    const numberWidth = [...number].reduce((n,ch) => n + advance(ch), 0);
    const total = labelWidth + numberWidth + 9 + unitWidth;
    const edge = Math.max(72, total/2 + 26);
    if (mark?.big && !reduced.matches) waves(c, edge, p);
    c.beginPath();
    c.roundRect(-edge,-33,edge*2,66,33);
    c.fillStyle = '#0a304dec';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#ffffff45';
    c.stroke();
    if (mark) {
      c.save();
      c.globalAlpha = pulse;
      c.lineWidth = 5;
      if (!reduced.matches && !mark.big) {
        const shine = c.createLinearGradient(-edge-60,0,edge+60,0);
        shine.addColorStop(Math.max(0,p-.22),'#ffda7100');
        shine.addColorStop(p,'#fff9ca');
        shine.addColorStop(Math.min(1,p+.22),'#ffda7100');
        c.strokeStyle = shine;
      } else c.strokeStyle = gold;
      c.stroke();
      c.restore();
    }
    const scale = reduced.matches ? 1 : 1 + .08*pulse;
    c.scale(scale,scale);
    c.translate(-total/2,0);
    c.font = smallFont;
    c.fillStyle = gold;
    c.fillText(prefix,0,1);
    c.fillText('m', total-unitWidth,5);
    c.font = numberFont;
    c.textAlign = 'center';
    c.fillStyle = mark && (reduced.matches || mark.big) ? gold : '#fff';
    let x = labelWidth;
    for (const ch of number) {
      c.fillText(ch,x+advance(ch)/2,0);
      x += advance(ch);
    }
    c.restore();
  }
  return { update, draw };
})();
