'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d'),
  sky=document.createElement('canvas'),
  bg=sky.getContext('2d'), {sin,cos,PI}=Math;
const colors=['#ff2637','#fbfdff','#19cd60','#ffbf10'];
const dots=colors.map(c=>{
  const tile=document.createElement('canvas');tile.width=tile.height=32;
  const g=tile.getContext('2d'),f=g.createRadialGradient(16,16,0,16,16,16);
  f.addColorStop(0,c);f.addColorStop(.35,c);f.addColorStop(.45,c+'ee');
  f.addColorStop(.51,c+'54');f.addColorStop(1,c+'00');
  g.fillStyle=f;g.fillRect(0,0,32,32);return tile
});
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
let seed=17;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let W,H,S,C,Y,pitch,dpr,points,stars,start,clock=0,burst=-10;
function glow(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h);
  let fill=g.createRadialGradient(0,0,0,0,0,1);
  fill.addColorStop(0,c);fill.addColorStop(1,'transparent');
  g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore()
}
function landscape(){
  const grad=bg.createLinearGradient(0,0,0,H);
  ['#020410','#081127','#142947','#734956','#ffbd73','#050717'].forEach((color,i)=>
    grad.addColorStop([0,.42,.67,.80,.88,1][i],color));
  bg.fillStyle=grad;bg.fillRect(0,0,W,H);
  glow(bg,C,H*.86,W*.46,H*.25,'#ffb34887');
  // Mountain silhouettes with ridgelines refined by midpoint displacement.
  for(let layer=0;layer<5;layer++){
    const path=new Path2D();path.moveTo(0,H);
    function ridge(a,b,c,d){
      if(c-a<1.6){path.lineTo(c,d);return}
      let x=(a+c)/2,y=(b+d)/2+(rand()-.5)*Math.min(H*.07,(c-a)*.38);
      ridge(a,b,x,y);ridge(x,y,c,d)
    }
    const line=[.75,.73,.64,.71,.76,.81,.84,.80,.76,.68,.72,.65,.75];
    let prev;
    line.forEach((v,i)=>{
      const y=H*(v+layer*.046+rand()*.055);
      if(i)ridge((i-1)*W/12,prev,i*W/12,y);else path.lineTo(0,y);
      prev=y
    });
    path.lineTo(W,H);path.closePath();
    bg.fillStyle=['#514158','#322f46','#1d2138','#0c1227','#040818'][layer];
    bg.fill(path);
    bg.save();bg.clip(path);
    glow(bg,C,H*.84,W*.51,H*.31,['#ffb06dbb','#fb805674','#ff875740','#df71421a','#00000000'][layer]);bg.restore()
  }
  for(let i=0;i<W*H/38;i++){
    bg.fillStyle=rand()<.5?'#ffffff09':'#00000012';bg.fillRect(rand()*W,rand()*H,1,1)
  }
}
function isGold(x,y){
  let row=sunRows[Math.floor(y*1089)],inside=false;
  for(const edge of row){if(x*1600<edge)break;inside=!inside}
  return inside
}
function resize(){
  W=innerWidth;H=innerHeight;C=W/2;Y=H*.421;
  S=Math.min(W*.855,H*.785,1180);dpr=Math.min(devicePixelRatio||1,2);
  for(const g of [ctx,bg]){
    g.canvas.width=W*dpr;g.canvas.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)
  }
  seed=1712;landscape();
  stars=Array.from({length:Math.round(W*H/1150)+170},()=>[rand()*W,rand()*H*.81,rand()**3,rand()*7]);
  points=[[],[],[],[]];
  const cols=Math.min(155,Math.max(94,Math.round(S/4.55))),rows=Math.round(cols*1089/1600);
  pitch=S/cols;
  // Four streams, one from each edge. Extra samples keep the tips of the sun visible.
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    let detail=1;
    if(Math.abs(i/cols-.5)<.19&&Math.abs(j/rows-.5)<.3){
      for(let m=0;m<9;m++)if(isGold((i+(m%3)*.48)/cols,(j+Math.floor(m/3)*.48)/rows))detail=2;
    }
    for(let b=0;b<detail;b++)for(let a=0;a<detail;a++){
      const u=(i+(a+.5+(rand()-.5)*.49)/detail)/cols;
      const v=(j+(b+.5+(rand()-.5)*.49)/detail)/rows;
      let k=isGold(u,v)?3:Math.floor(v*3);
      const angle=(k-1)*PI/2,dx=Math.round(cos(angle)),dy=Math.round(sin(angle));
      const phase=rand()*6.28,z=rand(),lane=(rand()+rand()-1);
      points[k].push({u:u-.5,v:(v-.5)*1089/1600,dx,dy,phase,lane,detail,
        size:(.46+rand()*.62)/detail,light:rand(),depth:z,
        delay:.12+z*2.48+rand()*.48+(k===3?.58:0),duration:3.25+rand()*.72})
    }
  }
}
function spark(x,y,r,color){
  glow(ctx,x,y,r*1.7,r*1.7,color+'55');
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(x-r,y);ctx.lineTo(x-r*.12,y-r*.12);ctx.lineTo(x,y-r*1.28);
  ctx.lineTo(x+r*.12,y-r*.12);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.12,y+r*.12);
  ctx.lineTo(x,y+r*1.28);ctx.lineTo(x-r*.12,y+r*.12);ctx.fill()
}
function paint(t){
  ctx.globalAlpha=1;ctx.drawImage(sky,0,0,W,H);
  for(const [x,y,s,f] of stars){
    ctx.globalAlpha=(.53+.37*sin(t*1.4+f))*(1-ease((y/H-.63)*6));
    let X=(x+t*(1+s*2))%W;
    if(s>.94)spark(X,y,2+3*s,'#ffeac3');
    else{ctx.fillStyle='#dfedff';ctx.fillRect(X,y+sin(t+f)*2,.6+s*1.5,.6+s*1.5)}
  }
  ctx.globalAlpha=1;
  const settle=ease((t-4.5)/2.6),wind=ease((t-7.4)/2.2);
  for(let k=0;k<3;k++)glow(ctx,C,Y+(k-1)*S*.222,S*.78,S*.26,colors[k]+(Math.round(16+settle*50).toString(16)));
  for(let k=0;k<4;k++){
    ctx.fillStyle=colors[k];
    let n=0;
    for(const p of points[k]){
      n++;
      const {u,v,dx,dy,phase,lane,detail,depth}=p;
      const q=clamp((t-p.delay)/p.duration),move=ease(q),left=1-move;
      const wave=sin(u*7.4-t*1.65+v*1.8),shine=sin(phase+t*2.3);
      let x=C+S*(u+.004*wind*sin(v*6+t+u*8)),y=Y+S*(v+wind*.013*wave*(.84+u*.55));
      if(left>0){
        const spread=dx===0?W:H;
        const dist=(dx===0?H:W)*(.49+depth*.13+.025*sin(phase+t));
        const bend=Math.min(W,H)*sin(q*PI)*(.22+.036*sin(phase+t*2)+.043*sin(q*11+depth*5));
        const side=spread*(lane*.4+.02*sin(t+phase))*left+bend;
        x=C+(x-C)*move+dx*dist*left-dy*side;
        y=Y+(y-Y)*move+dy*dist*left+dx*side+(H*.5-Y)*left
      }
      let size=pitch*p.size*(1-.51*left);
      let alpha=(.74+.18*shine+.08*p.light-.1*wave*wind)*(1-.67*left);
      if(k===3){size*=1.23+.86*left;alpha+=.19}
      else if(p.detail===2){size*=1.04+.64*left}
      size*=2.12
      ctx.globalAlpha=clamp(alpha);
      ctx.drawImage(dots[k],x-size/2,y-size/2,size,size);
      if(n%43===0&&shine>.62){
        ctx.globalAlpha=clamp((shine-.62)*2.4);
        spark(x,y,Math.max(3,size*2.1),p.light>.64?'#fff8e2':colors[k]);
        ctx.fillStyle=colors[k]
      }
    }
  }
  ctx.globalAlpha=1;
  const elapsed=Math.min(t-7.15,t-burst);
  if(elapsed>0&&elapsed<2.6){
    const q=elapsed/2.6;
    ctx.globalAlpha=(1-q)**3;
    glow(ctx,C,Y,S*.65,S*.56,'#ffcb52');glow(ctx,C,Y,S*.95,S*.028,'#fff6b9');
    for(let i=0;i<126;i++){
      let angle=i*PI*2/126-PI/2,r=S*(.09+(1-(1-q)**3)*(.28+.31*(i%6)/5));
      spark(C+cos(angle)*r,Y+sin(angle)*r,2+i%6,'#ffde77')
    }
  }
}
function frame(now){
  if(start==null)start=now;
  clock=(now-start)/1000;paint(clock);requestAnimationFrame(frame)
}
canvas.onclick=()=>{if(clock>8)burst=clock};
addEventListener('resize',resize);
resize();requestAnimationFrame(frame)
