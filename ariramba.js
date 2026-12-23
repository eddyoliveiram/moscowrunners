// Arte procedural da orla. As camadas detalhadas são pintadas uma vez.
const { drawAriramba, drawTrack } = (() => {
  const span = 3200;
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  let seed = 173;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function layer(w, h, paint) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    paint(surface.getContext('2d'));
    return surface;
  }

  function oval(c, color, x, y, w, h, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, tau);
    c.fill();
  }

  function shape(c, color, ...points) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.fillStyle = color;
    c.fill();
  }

  function gradient(c, top, bottom, ...colors) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function repeat(c, image, left, right, offset, y) {
    const w = image.width;
    const first = Math.floor((left + offset) / w);
    for (let i = first; i*w - offset < right; i++) {
      c.drawImage(image, i*w - offset, y, w + 0.6, image.height);
    }
  }

  const clouds = layer(span, 310, c => {
    for (const [x,y,s] of [[145,259,.54],[455,280,1.13],[862,196,.47],[1210,270,.82],
      [1660,173,.64],[2020,278,1.18],[2510,205,.72],[2910,276,.91]]) {
      c.save();
      c.translate(x,y);
      c.scale(s,s);
      for (let i = 0; i < 70; i++) {
        const dx = random()*376-188;
        const r = 18 + random()*37;
        const dy = -Math.exp(-dx*dx/6000)*105*random() - r*.45;
        const white = gradient(c,dy-r,dy+r,'#fffef2','#ecf6fa','#b8d8ef','#aaceea');
        oval(c,white,dx,dy,r*1.25,r);
        for (let j=0;j<10;j++) {
          const a = PI + random()*2;
          oval(c,'#ffffff65',dx+cos(a)*r,dy+sin(a)*r*.9,r*.22,r*.14);
        }
      }
      oval(c,'#b4d9ef',0,1,240,16);
      c.restore();
    }
  });

  function crown(c,x,y,r) {
    oval(c,'#153f33',x,y,r,r*.84);
    for (let i=0;i<65;i++) {
      const a=random()*tau, d=Math.sqrt(random())*r;
      const px=x+d*cos(a), py=y+d*sin(a)*.87;
      const light=(x-px+y-py)/r+random()*.7;
      const tone=light>1.1?'#648939':light>.4?'#386637':'#1b4c37';
      const size=r*(.1+random()*.16);
      oval(c,tone,px,py,size,size*.88);
      for(let j=0;j<12;j++) {
        oval(c,light>.95?'#c6d85c95':'#85b05165',px+(random()-.65)*size*2,
          py-random()*size,random()*2.7+.4,random()*1.8+.3,-.45);
      }
    }
  }

  function palm(c,x,y,h) {
    c.save();
    c.translate(x,y);
    c.scale(h/100,h/100);
    shape(c,'#563e26',-5,0,0,-58,15,-100,19,-100,8,-58,6,0);
    for(let i=0;i<18;i++) {
      const dx=i<11?i*.45:5+(i-11)*1.9;
      shape(c,'#b08b5b',dx-4,-i*5,dx+2,-i*5-1,dx+1,-i*5+2,dx-4,-i*5+2);
    }
    c.translate(17,-98);
    for (const side of [-1,1]) {
      for(let f=0;f<5;f++){
        c.save();
        c.scale(side,1);
        c.rotate(-1.2+f*.49+random()*.24);
        const len=40+random()*32;
        for(let k=0;k<32;k++){
          const t=k/32, u=t*len, v=55*t*t-24*t;
          const blade=sin(t*PI)*(9+random()*12);
          shape(c,k%2?'#235536':'#35632a',u,v,u+4,v+2,u-3,v+blade);
          shape(c,k%3?'#79a536':'#c3ca4e',u,v,u+3,v+1,u+6,v-blade*.38);
        }
        c.restore();
      }
    }
    for(let i=0;i<4;i++) oval(c,'#918236',random()*12-6,random()*7,3,4);
    c.restore();
  }

  function kiosk(c,x,y,s) {
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    c.fillStyle='#503b2b';
    c.fillRect(-50,-37,100,35);
    c.fillStyle='#201e19';
    c.fillRect(-45,-29,90,20);
    c.fillStyle='#e9bb76';
    for(let i=-48;i<=48;i+=24) c.fillRect(i,-35,3,36);
    c.fillRect(-49,-9,99,3);
    shape(c,'#713826',-65,-32,-28,-56,23,-56,65,-32,64,-28,-65,-28);
    shape(c,'#ce6336',-65,-32,-28,-56,23,-56,42,-32);
    for(let i=0;i<22;i++){
      const u=i*2.3, v=i*4.8;
      shape(c,'#f7a663',-28+u,-56,-26+u,-56,-60+v,-32,-63+v,-32);
    }
    c.restore();
  }

  // Baías e faixas de areia fecham no mesmo nível nas duas extremidades.
  function shore(x) {
    const a=x*tau/span;
    return 490+48*cos(2*a-.65)+17*sin(3*a+.3)+9*cos(5*a);
  }

  const coast = layer(span, 415, c => {
    for(let x=0;x<span;x+=5) {
      const h=10+9*cos(x*tau*6/span)+random()*6;
      c.fillStyle='#568985';
      c.fillRect(x,337-h,6,h+1);
    }
    for(const [x,w] of [[800,605],[2080,570],[2840,290]]) {
      oval(c,'#dfbb84',x,360,w,35);
      oval(c,'#637d33',x,353,w,29);
      for(let j=0;j<90;j++){
        const dx=(random()*2-1)*(w-52);
        crown(c,x+dx,325,16+random()*25);
      }
      for(let j=0;j<46;j++){
        const dx=(random()*2-1)*(w-68);
        const r=25+random()*58*(1-Math.abs(dx/w));
        c.fillStyle='#433b27';
        c.fillRect(x+dx,338-r,8,r+16);
        crown(c,x+dx,340-r,r);
      }
      for(let j=0;j<4;j++) {
        const px=x+(j-1.6)*w*.42;
        kiosk(c,px,354+random()*10,.8+random()*.64);
        palm(c,px-62,360,65+random()*78);
      }
      for(let j=0;j<82;j++) {
        const dx=(random()*2-1)*(w-35);
        crown(c,x+dx,366-13*(dx/w)**2,6+random()*12);
      }
    }
  });

  function sand(c,y,h,w) {
    c.fillStyle=gradient(c,y,y+h,'#fff0bb','#f5d397','#dca56b');
    c.fillRect(0,y,w,h);
    for(let i=0;i<w*3;i++) {
      const r=random();
      oval(c,i%3?'#a660302e':'#fff7cc9c',random()*w,y+random()*h,1+r**7*18,.4+r*.86);
    }
  }

  const platform=layer(1280,240,c=>{
    sand(c,0,240,1280);
    for(let i=0;i<48;i++){
      const x=random()*1280,y=33+random()*140,r=random()*6+2;
      oval(c,'#b37a4d',x,y,r,r*.42);
      oval(c,'#ffe4a4',x-1,y-1,r*.8,r*.29);
    }
  });

  const strand=layer(span,240,c=>{
    c.translate(0,-390);
    sand(c,390,240,span);
  });
  const decorations=layer(span,400,c=>{
    c.translate(0,-200);
    for(const x of [746,895,1000,1740,2035,2320,2540,3030]){
      const y=shore(x)+41;
      if(y>520) continue;
      const color=['#dc5331','#03908c','#f7ae23'][Math.floor(random()*3)];
      oval(c,'#91654260',x+7,y,30,5);
      c.fillStyle='#765239';
      c.fillRect(x-1,y-39,3,39);
      for(let j=0;j<6;j++){
        const u=x-30+j*10;
        shape(c,j%2?'#fff7ce':color,x,y-49,u,y-31,u+10,y-31);
        oval(c,j%2?'#eee1b4':color,u+5,y-31,5,3);
      }
      for(const dx of [-15,9]){
        c.fillStyle='#fcf5d6';
        c.fillRect(x+dx,y-14,9,10);
        c.fillRect(x+dx,y-4,2,5);
        c.fillRect(x+dx+7,y-4,2,5);
      }
    }
    for(const x of [1210,1305,1890,2750]) {
      const y=shore(x)+45;
      if(y<552) palm(c,x,y,143+random()*55);
    }
    // A placa pertence à mesma camada dos guarda-sóis e acompanha a orla.
    c.save();
    c.translate(669,535);
    oval(c,'#86442b44',14,0,111,8);
    for(const x of [-74,62]){
      c.fillStyle='#522e21';
      c.fillRect(x,-90,14,91);
      c.fillStyle='#a75d34';
      c.fillRect(x+3,-86,7,85);
      oval(c,'#f6cc89',x+7,0,14,3);
    }
    c.rotate(-.035);
    c.fillStyle='#4c281a';
    c.fillRect(-98,-110,196,85);
    for(const y of [-106,-68]){
      c.fillStyle=y===-106?'#99552b':'#814223';
      c.fillRect(-94,y,188,37);
      c.fillStyle='#d38b4d';
      c.fillRect(-94,y,188,3);
      for(const x of [-87,87]) oval(c,'#42261d',x,y+18,2.5,2.5);
    }
    c.textAlign='center';
    c.fillStyle='#fff3cb';
    c.font='bold 22px system-ui';
    c.fillText('PRAIA DO',0,-79);
    c.font='900 28px system-ui';
    c.fillText('ARIRAMBA',0,-40,159);
    c.restore();
  });

  const boats=[[165,391,1.1,'#b84229'],[494,409,.82,'#157283'],[1460,388,1,'#23618c'],
    [1790,405,.7,'#a74b24'],[2435,396,.93,'#126957'],[2980,386,.72,'#c74837']];
  function boat(c,x,y,s,color,t) {
    c.save();
    c.translate(x,y+2*sin(t*2));
    c.scale(s,s);
    c.rotate(.048*sin(t*1.68));
    oval(c,'#12475078',2,3,40,4);
    shape(c,'#492c23',-43,-14,-19,-8,19,-9,43,-18,30,-1,-22,0);
    shape(c,color,-37,-11,2,-6,39,-15,29,-4,-24,-3);
    shape(c,'#fff1cb',-40,-15,2,-10,42,-18,39,-14,1,-7,-38,-12);
    c.fillStyle='#503027';
    c.fillRect(-21,-26,2,15);
    c.fillRect(12,-26,2,16);
    shape(c,'#fff1d1',-28,-23,-20,-29,12,-29,22,-23);
    c.fillStyle=color;
    c.fillRect(-28,-24,50,3);
    c.restore();
  }

  function gulls(c,left,right,distance,time) {
    const travel = time*33-distance*.055;
    for (let i=0;i<6;i++) {
      const x=left-30+((travel+185+i*52+(i>2?480:0))%(right-left+60)+(right-left+60))%(right-left+60);
      const y=129+sin(i*5)*32+8*sin(time+i);
      const wing=6*sin(time*4+i);
      c.beginPath();
      c.moveTo(x-13,y-wing);
      c.quadraticCurveTo(x-5,y-6,x,y+2);
      c.quadraticCurveTo(x+4,y-6,x+13,y-wing);
      c.strokeStyle=i<3?'#244253':'#fffef1';
      c.lineWidth=i<3?2:3;
      c.stroke();
    }
  }

  function surf(c,left,right,offset,time) {
    for(let i=0;i<3;i++){
      const phase=(time*.31+i/3)%1;
      c.beginPath();
      for(let x=left-4;x<=right+8;x+=5) {
        const u=x+offset;
        const y=shore(u)+phase*48-42+sin(u*.053+time)*2+sin(u*.21-time)*.9;
        c.lineTo(x,y);
      }
      c.strokeStyle='rgba(255,255,238,'+(.8*sin(PI*phase))+')';
      c.lineWidth=1+phase*4;
      c.stroke();
    }
  }

  function pit(c,x,y,w,bottom) {
    c.save();
    c.translate(x,y);
    c.fillStyle=gradient(c,0,105,'#84452a','#422631','#171420');
    c.fillRect(-1,0,w+2,bottom-y+1);
    for(let i=0;i<2;i++){
      c.save();
      if(i){ c.translate(w,0); c.scale(-1,1); }
      shape(c,'#693923',0,0,20,1,15,24,29,52,18,79,26,250,0,250);
      shape(c,'#b76834',0,0,12,0,9,18,21,47,9,58,13,80,0,100);
      shape(c,'#edab57',0,0,14,0,6,21,10,31,0,29);
      shape(c,'#ffe7a8',0,0,14,0,10,6,0,9);
      for(let j=0;j<6;j++) oval(c,'#44282a',7+(j%3)*4,19+j*16,3,2);
      c.restore();
    }
    c.restore();
  }

  function drawTrack(c,left,right,distance,track,bottom){
    function solid(a,b){
      if(b<=a) return;
      const rim=new Path2D();
      rim.moveTo(a,track.floorAt(a+distance));
      for(let x=a+10;x<b;x+=10) rim.lineTo(x,track.floorAt(x+distance));
      rim.lineTo(b,track.floorAt(b+distance));
      const path=new Path2D(rim);
      path.lineTo(b,bottom+1);
      path.lineTo(a,bottom+1);
      c.save();
      c.clip(path);
      repeat(c,platform,a,b,distance,540);
      if(bottom>779){
        c.fillStyle='#dca56b';
        c.fillRect(a,779,b-a,bottom-778);
      }
      for(const [size,color] of [[37,'#b45c3055'],[24,'#fff3b7'],[10,'#603623']]){
        c.strokeStyle=color;
        c.lineWidth=size;
        c.stroke(rim);
      }
      c.restore();
    }
    let start=left;
    for(const p of track.pieces){
      const x=p.x-distance;
      if(p.type!=='gap'||x+p.width<left||x>right) continue;
      solid(start,x);
      pit(c,x,p.floor,p.width,bottom);
      start=x+p.width;
    }
    solid(start,right);
  }

  function drawAriramba(c,left,right,distance,time) {
    const w=right-left, offset=distance*.22;
    c.fillStyle=gradient(c,0,337,'#429edc','#89d5f5','#fff8dc');
    c.fillRect(left,0,w,338);
    repeat(c,clouds,left,right,distance*.035+time*5,0);
    const sun=c.createRadialGradient(60,-35,0,60,-35,470);
    sun.addColorStop(0,'#fffbdcaa');
    sun.addColorStop(1,'#fffbdc00');
    c.fillStyle=sun;
    c.fillRect(left,0,w,337);
    shape(c,'#fffdec19',-30,0,75,0,500,337,350,337);
    shape(c,'#fffdec18',-15,0,36,0,235,337,150,337);
    gulls(c,left,right,distance,time);
    c.fillStyle=gradient(c,337,555,'#338497','#63b7b3','#bce0c1');
    c.fillRect(left,337,w,264);
    repeat(c,coast,left,right,distance*.105,0);
    for(let x=left-36;x<right+36;x+=18){
      for(let j=0;j<6;j++){
        const u=x+offset*.12+j*31;
        const y=406+j*21+sin(u*.056)*8;
        const wave=sin(time*2+u*.08);
        c.fillStyle=wave>0?'#fffddd99':'#207e893d';
        c.fillRect(x+wave*9,y,5+Math.abs(wave)*13,1+j*.21);
      }
    }
    for(const [bx,y,s,color] of boats){
      const first=bx-offset+Math.ceil((left-60+offset-bx)/span)*span;
      for(let x=first;x<right+60;x+=span) boat(c,x,y,s,color,time+bx);
    }
    c.save();
    c.beginPath();
    for(let x=left-4;x<right+8;x+=4){
      c.lineTo(x,shore(x+offset)+sin(time*1.95+x*.02)*3);
    }
    c.lineTo(right+8,630);
    c.lineTo(left-4,630);
    c.clip();
    repeat(c,strand,left,right,offset,390);
    c.restore();
    surf(c,left,right,offset,time);
    repeat(c,decorations,left,right,offset,200);
  }
  return { drawAriramba, drawTrack };
})();
