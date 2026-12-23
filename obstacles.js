// Arte em coordenadas locais do obstáculo, com a base em y = 0.
const drawObstacles = (() => {
  function box(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x,y,w,h);
  }

  function oval(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fill();
  }

  function polygon(c, color, ...points) {
    c.beginPath();
    for (let i=0; i<points.length; i+=2) c.lineTo(points[i], points[i+1]);
    c.fillStyle = color;
    c.fill();
  }

  function barrier(c, {variant}) {
    for (const x of [5,37]) box(c,'#63351e',x,-54,10,54);
    for (const y of [-64,-39]) {
      box(c,'#63351e',0,y,52,20);
      box(c,variant%2 ? '#bb5130' : '#bc642e',2,y+2,48,15);
      box(c,'#ffa955',2,y+2,48,3);
      for (const x of [8,40]) box(c,'#48271c',x,y+8,4,4);
    }
  }

  function crate(c, {width:w, h, variant}) {
    const stripe = ['#097976','#b33e28','#264e67','#3b684d'][variant];
    c.translate(0,-h);
    box(c,'#412822',0,0,w,h);
    for (let i=0; i<4; i++) {
      const y=4+i*(h-7)/4;
      box(c,i%2 ? '#b36535' : '#ce8347',3,y,w-6,(h-7)/4-2);
      box(c,'#ffbc69',3,y,w-6,2);
    }
    for (const x of [5,w-12]){
      box(c,'#78432c',x,4,8,h-7);
      box(c,'#ecaa5c',x,4,5,h-7);
      for (const y of [13,h-9]) oval(c,'#3d2523',x+3,y,1.6,1.6);
    }
    box(c,stripe,2,2,w-4,8);
    box(c,'#fff2c9',w/2-11,4,22,3);
    box(c,'#452824',w/2-8,15,16,5);
    c.lineWidth=3;
    c.strokeStyle='#ffe2a0';
    c.beginPath();
    c.arc(w/2,18,8,0,Math.PI);
    c.stroke();
    c.translate(w/2,h*.65);
    oval(c,stripe,0,0,14,11);
    oval(c,'#fff4ca',2,0,7,4);
    polygon(c,'#fff4ca',-4,0,-10,-5,-10,5);
    oval(c,stripe,5,-1,1,1);
  }

  function log(c,{width:w,h,variant}) {
    c.translate(0,-h);
    polygon(c,'#472619',0,7,7,1,w-8,0,w,8,w-3,h-6,w-12,h,4,h-1);
    polygon(c,'#98502b',3,9,10,4,w-8,3,w-6,16,w-12,h-4,8,h-4);
    polygon(c,'#e58c43',9,5,w-10,3,w-15,8,7,12);
    polygon(c,'#673220',9,h-9,w-12,h-14,w-14,h-9,6,h-5);
    polygon(c,'#512a20',w-26,h-5,w-5,h-13,w-12,h-9,w,h-4);
    for (const [color,r] of [['#41261d',1],['#ffc577',.8],['#a5562d',.57],['#f6b25c',.38],['#894027',.16]]) {
      oval(c,color,11,h/2,11*r,h*r/2);
    }
    const knot = w*.39+variant*6;
    oval(c,'#562a20',knot,13,8,4);
    oval(c,'#ce7437',knot,12,4,2);
    polygon(c,'#582c1e',knot+6,13,w-9,7,w-13,11);
  }

  function rocks(c,p) {
    for (const [a,b,h] of beachTrack.stones(p)) {
      c.save();
      c.translate(a,0);
      c.scale((b-a)/40,h/50);
      polygon(c,'#302a34',0,-7,4,-33,17,-50,30,-47,40,-20,38,0,4,0);
      polygon(c,'#89828a',3,-8,7,-32,18,-46,28,-43,36,-19,22,-5);
      polygon(c,'#dfc4a5',7,-32,18,-46,28,-43,19,-31);
      polygon(c,'#575160',19,-31,28,-43,36,-19,27,-9,16,-13);
      polygon(c,'#413947',4,-10,15,-15,27,-9,36,-13,35,-3,6,-3);
      c.restore();
    }
  }

  const draw = {barrier, log, crate, rocks};
  return function render(c,track,distance,left,right) {
    for(const p of track.pieces) {
      const x = p.x-distance;
      if(!p.h || x+p.width<left || x>right) continue;
      c.save();
      c.translate(x,p.floor);
      oval(c,'#66381755',p.width/2,1,p.width*.6,4);
      draw[p.type](c,p);
      c.restore();
    }
  };
})();
