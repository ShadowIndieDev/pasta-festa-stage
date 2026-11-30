// v1.10 「できた！」のクラッカーの紙吹雪。画面の下の左右の角から、紙が斜め上へ飛び出して、ひらひら落ちる。
// 画像やファイルは使わず、2Dのcanvasに四角い紙を描く。終わったら描くのをやめる。
const COLORS=['#36705c','#be503b','#fff8ea','#e9b949','#7fb069','#e7875f','#f3d9a4'];
export class Confetti{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.pieces=[];this.running=false;this.last=0;}
 // reduced: 動きの少ない演出。数を減らし、上からゆっくり降らせるだけにする。
 burst({reduced=false}={}){
  const c=this.canvas,dpr=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
  c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);this.w=w;this.h=h;
  const s=Math.max(.6,Math.min(1.6,h/720)),add=[];
  if(reduced){for(let i=0;i<50;i++)add.push(this.piece(Math.random()*w,-20-Math.random()*h*.4,(Math.random()-.5)*40*s,40*s,s));}
  else for(const side of [0,1])for(let i=0;i<85;i++){
   // 左の角は右上へ、右の角は左上へ。角度と速さを少しずつ変える。
   const a=(62+Math.random()*22)*Math.PI/180,v=(620+Math.random()*520)*s,dir=side?-1:1;
   add.push(this.piece(side?w+10:-10,h+10,Math.cos(a)*v*dir,-Math.sin(a)*v,s));}
  this.pieces.push(...add);if(!this.running){this.running=true;this.last=performance.now();requestAnimationFrame(t=>this.frame(t));}
 }
 piece(x,y,vx,vy,s){return {x,y,vx,vy,w:(7+Math.random()*7)*s,h:(10+Math.random()*9)*s,color:COLORS[Math.floor(Math.random()*COLORS.length)],rot:Math.random()*6.28,spin:(Math.random()-.5)*12,flip:Math.random()*6.28,flipSpeed:5+Math.random()*7,sway:Math.random()*6.28,age:0};}
 frame(now){
  const dt=Math.min(.05,(now-this.last)/1000);this.last=now;const g=this.ctx,h=this.h;g.clearRect(0,0,this.w,h);
  for(const p of this.pieces){
   p.age+=dt;p.vy+=900*dt*(p.vy<0?1:.35);// 上がる間は重く、落ちる時は紙らしくゆっくり
   const drag=Math.exp(-dt*(p.vy>0?2.6:1.1));p.vx*=drag;if(p.vy>0)p.vy=Math.min(p.vy,170+p.w*4);
   p.sway+=dt*3;p.x+=(p.vx+Math.sin(p.sway)*35)*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;p.flip+=p.flipSpeed*dt;
   const fade=Math.min(1,Math.max(0,(4.6-p.age)/.8));if(fade<=0||p.y>h+40)continue;
   g.save();g.globalAlpha=fade;g.translate(p.x,p.y);g.rotate(p.rot);g.scale(1,Math.cos(p.flip));g.fillStyle=p.color;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore();}
  this.pieces=this.pieces.filter(p=>p.age<4.6&&p.y<h+40);
  if(this.pieces.length)requestAnimationFrame(t=>this.frame(t));else{this.running=false;g.clearRect(0,0,this.w,h);}
 }
 clear(){this.pieces=[];}
}
