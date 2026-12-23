// Draw once per viewport size. Only the snow moves.
function landscape() {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, 2);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.scale(ratio, ratio);
  let seed = 26;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function circle(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function glow(x,y,r,color) {
    const light = ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,'transparent');
    circle(x,y,r,light);
  }
  function shape(color,points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.fill();
  }

  const sky = ctx.createLinearGradient(0,0,0,h);
  ['#06132f','#10294b','#204466','#6188ac','#bfdaed'].forEach((color,i) => sky.addColorStop(i/4,color));
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  for (let i=0; i<w*h/3000; i++) {
    const x=random()*w, y=random()*h*.8;
    circle(x,y,random()+.3,'#fff9');
    if (i%12 === 0) {
      glow(x,y,12,'#fff6c945');
      shape('#fff5cf',[[x-4,y],[x-1,y-1],[x,y-6],[x+1,y-1],[x+4,y],[x+1,y+1],[x,y+6],[x-1,y+1]]);
    }
  }
  const size = Math.min(w,h);
  const mx=w*.81, my=h*.15;
  glow(mx,my,size*.16,'#ffe7ac47');
  ctx.fillStyle='#ffefc7';
  ctx.save();
  ctx.translate(mx,my);
  ctx.scale(size/850,size/850);
  ctx.fill(new Path2D('M10 -33 A34 34 0 1 0 30 17 A32 32 0 0 1 10 -33'));
  ctx.restore();

  function pine(x,y,height,color,frost) {
    const width=height*(.14+.08*random());
    for (let i=8;i>=1;i--) {
      const base=y-height+i*height/8, reach=width*i/8;
      const top=base-height*.235;
      const branches=[[x,top]];
      for (let k=-5;k<=5;k++) branches.push([x+reach*k/5,base-(random()*.065+.05*(1-Math.abs(k)/5))*height]);
      shape(color,branches);
      if (frost) shape('#b8d6ee77',[[x,top],[x-reach,base-height*.03],[x-reach*.28,base-height*.14],[x+reach*.5,base-height*.09]]);
    }
  }
  // Distant ridges and layers of forest.
  for (let i=0;i<3;i++) {
    const color=['#456889','#294d70','#183957'][i];
    const ridge=[[0,h]];
    for (let x=0;x<=w+3;x+=3) {
      const y=h*(.73+i*.057+.045*Math.sin(5*x/w+i*2)+.025*Math.cos(11*x/w+i));
      ridge.push([x,y]);
      if (i) pine(x,y+3,size*.025*(1+random()*i),color,false);
    }
    shape(color,[...ridge,[w,h]]);
  }
  shape('#aac6e3',[[0,h*.8],[w*.28,h*.88],[w*.73,h*.83],[w,h*.8],[w,h],[0,h]]);
  for (let i=0;i<32;i++) {
    const x=(i%2?w:0)+(i%2?-1:1)*random()*w*.22;
    pine(x,h*.89,size*(.075+random()*.2),'#12314e',true);
  }

  // A small cabin with candlelit windows.
  ctx.save();
  ctx.translate(w*.77,h*.84);
  const scale=size/850;
  ctx.scale(scale,scale);
  glow(0,0,105,'#ffb45d88');
  ctx.fillStyle='#713332';
  ctx.fillRect(-58,-50,115,50);
  ctx.fillRect(19,-103,11,32);
  shape('#a34837',[[-58,0],[-58,-50],[-25,-85],[9,-50],[9,0]]);
  shape('#162740',[[-25,-85],[30,-85],[68,-48],[9,-48]]);
  shape('#e0edf5',[[-69,-45],[-26,-91],[32,-91],[70,-50],[7,-50],[-25,-81]]);
  for (const x of [-45,-18,19,40]) {
    glow(x+6,-21,30,'#ffac3ca6');
    ctx.fillStyle='#ffdc87';
    ctx.fillRect(x,-33,13,20);
    ctx.fillStyle='#834426';
    ctx.fillRect(x+6,-33,1.5,20);
    ctx.fillRect(x,-25,13,1.5);
  }
  ctx.restore();
  ctx.fillStyle='#d1e3f4';
  ctx.beginPath();
  ctx.moveTo(0,.85*h);
  ctx.bezierCurveTo(w*.35,h*1.02,w*.56,h*.79,w,h*.85);
  ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.fill();
  ctx.fillStyle='#91afd0';
  ctx.beginPath();
  ctx.moveTo(0,.83*h);
  ctx.quadraticCurveTo(w*.35,h*.85,w,h*1.07);
  ctx.lineTo(0,h); ctx.fill();
  for (const [x,y,s] of [[.14,.94,.35],[.09,.94,.49],[.96,.95,.45],[.89,.92,.27],[.01,.99,.63],[1,1,.6],[.2,.96,.18]]) {
    pine(w*x,h*y,size*s,'#081f39',true);
  }
}
landscape();
window.addEventListener('resize',landscape);
const snow = document.querySelector('#snow');
for (let i=0;i<105;i++) {
  const flake = document.createElement('i');
  const size=1+Math.random()*3.5;
  Object.assign(flake.style,{
    left:Math.random()*105+'%', width:size+'px', height:size+'px',
    opacity:.25+Math.random()*.6, animationDuration:55/size+'s', animationDelay:-Math.random()*55+'s'
  });
  snow.append(flake);
}
