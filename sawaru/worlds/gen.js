/* げん：張った弦の上を玉がはねて、落ちる道すじがそのまま曲になる */
WORLDS.gen={name:'げん',mood:'音あそび',inst:'string',bpm:92,key:57,
 pal:[V('#8FD3F4','#12275A','#F0442E','#FFFFFF','#FFC83A','#12275A'),V('#12275A','#8FD3F4','#FFC83A','#FF6F5E','#FFFFFF','#8FD3F4'),V('#FFC83A','#7A1F3D','#FFFFFF','#0F7F86','#F0442E','#7A1F3D'),V('#0F7F86','#FFE9C7','#FFC83A','#FF8A6B','#FFFFFF','#FFE9C7')],
 init(){const wide=G.w>G.h,n=Math.max(4,Math.round((wide?6:8)*Math.min(1.15,.45+G.amt()*.55)));this.s=[];this.balls=[];this.fx=[];this.n=n;
  for(let i=0;i<n;i++){const y=G.h*(.13+.7*i/(n-1)),L=i%2===0,a=L?[G.w*.05,y]:[G.w*.24,y+G.h*(wide?.075:.05)],b=L?[G.w*.76,y+G.h*(wide?.075:.05)]:[G.w*.95,y];const N=40,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
   this.s.push({a,b,l,ux:dx/l,uy:dy/l,nx:dy/l,ny:-dx/l,d:new Float32Array(N+1),v:new Float32Array(N+1),N,c:i,glow:0,i,w:lerp(13,5,1-i/(n-1)),grab:null})}},
 deg(s,t){return (this.n-1-s.i)*2+1+Math.floor(t*3)},
 play(s,t,v){const x=s.a[0]+s.ux*s.l*t,y=s.a[1]+s.uy*s.l*t;S.note(x,y,{deg:this.deg(s,t),vel:clamp(v,.08,.75)});s.glow=1;if(G.cfg.color)s.c=G.nextC();this.fx.push({x,y,t:0,c:s.c,v});G.energy=Math.min(1,G.energy+.02)},
 silentTap:true,
 down(p){p.d.side=this.s.map(s=>this.side(s,p.x,p.y));p.d.g=null;this.fx.push({x:p.x,y:p.y,t:0,c:G.ci+1,v:.3});
  /* さわった瞬間にも、いちばん近い弦が鳴る */
  let b=null,m=1e9;this.s.forEach((s,i)=>{const q=p.d.side[i],t=clamp(q.t,.03,.97),e=Math.abs(q.d)+Math.abs(q.t-t)*s.l;if(e<m){m=e;b=[s,t]}});
  if(b){const[s,t]=b,k=clamp(Math.round(t*s.N),2,s.N-2);for(let j=-2;j<=2;j++)if(k+j>0&&k+j<s.N)s.v[k+j]-=G.U*.5*(3-Math.abs(j));this.play(s,t,.42)}},
 side(s,x,y){const X=x-s.a[0],Y=y-s.a[1];return{d:X*s.nx+Y*s.ny,t:(X*s.ux+Y*s.uy)/s.l}},
 move(p){ this.s.forEach((s,i)=>{const q=this.side(s,p.x,p.y),o=p.d.side[i];
   if(p.d.g===s){} else if(!s.grab&&q.t>.02&&q.t<.98&&o.d*q.d<=0&&o.d!==q.d){ if(p.d.g)this.release(p); s.grab=p;p.d.g=s;p.d.dir=Math.sign(q.d-o.d)||1}
   p.d.side[i]=q});
   const s=p.d.g;if(s){const q=this.side(s,p.x,p.y);if(Math.abs(q.d)>G.U*.13||q.t<.01||q.t>.99||q.d*p.d.dir<-2)this.release(p);else p.d.q=q} },
 release(p){const s=p.d.g;if(!s)return;const q=p.d.q||{d:20,t:.5};s.grab=null;p.d.g=null;this.play(s,clamp(q.t,.02,.98),.25+Math.abs(q.d)/(G.U*.13)*.4);p.d.q=null},
 ball(x,y,r,k,c,vx=0){this.balls.push({x,y,vx,vy:0,r,k,c,a:0,age:0,tail:[],cd:0});if(this.balls.length>22)this.balls.shift()},
 hold(p){p.d.h=1;this.big=p;p.d.c=G.nextC()},
 up(p){if(p.d.g)this.release(p);if(p.d.h){this.big=null;this.ball(p.x,p.y,G.U*(.07+.07*p.charge),0,p.d.c);for(let i=0;i<5;i++)this.ball(p.x+rnd(-30,30),p.y-20*i,G.U*rnd(.025,.045),G.nextS(4),G.nextC(),rnd(-200,200));G.flood(p.x,p.y)}
   else if(p.dist<16)this.ball(p.x,p.y,G.U*rnd(.046,.066),G.nextS(4),G.nextC(),rnd(-40,40))},
 update(dt){
  const g=G.U*3.6,sub=8,h=dt/sub;
  for(const s of this.s){s.glow*=Math.exp(-dt*3);const d=s.d,v=s.v,N=s.N;if(s.grab&&s.grab.d.q){const q=s.grab.d.q,k=q.t*N;for(let i=0;i<=N;i++){d[i]=i<k?q.d*i/k:q.d*(N-i)/(N-k);v[i]=0}continue}
   const c2=(N*(9+s.i*-.5))**2;for(let u=0;u<sub;u++){for(let i=1;i<N;i++)v[i]+=(c2*Math.min(1,.8/(c2*h*h))*(d[i-1]-2*d[i]+d[i+1])-v[i]*2.6)*h+(v[i-1]-2*v[i]+v[i+1])*.012;for(let i=1;i<N;i++)d[i]=clamp(d[i]+v[i]*h,-G.U*.14,G.U*.14)}}
  for(const b of this.balls){b.age+=dt;b.cd-=dt;b.tail.push(b.x,b.y);if(b.tail.length>36)b.tail.splice(0,2);
   for(let u=0;u<4;u++){const q=dt/4;b.vy+=g*q;b.x+=b.vx*q;b.y+=b.vy*q;for(const s of this.s){const z=this.side(s,b.x,b.y);if(z.t<=0||z.t>=1)continue;const i=clamp(Math.round(z.t*s.N),1,s.N-1),dd=z.d-s.d[i];const vn=b.vx*s.nx+b.vy*s.ny;if(dd<b.r&&dd>-b.r*1.1&&vn<0&&b.age<18){const I=Math.min(-vn,G.U*2.6),e=(1.6-Math.min(.3,b.age*.05))*-vn;b.vx+=e*s.nx;b.vy+=e*s.ny;const push=b.r-dd;b.x+=s.nx*push;b.y+=s.ny*push;for(let j=-2;j<=2;j++)if(i+j>0&&i+j<s.N)s.v[i+j]-=I*(3-Math.abs(j))*.34*(b.r/(G.U*.045));if(I>G.U*.17&&b.cd<=0){b.cd=.05;this.play(s,z.t,I/(G.U*2.2)*.6)}b.va=(b.vx*s.ux+b.vy*s.uy)/b.r}}}
   if(b.x<b.r&&b.vx<0){b.x=b.r;b.vx*=-.6}if(b.x>G.w-b.r&&b.vx>0){b.x=G.w-b.r;b.vx*=-.6}b.a+=(b.va||0)*dt;b.vx*=1-dt*.12}
  this.balls=this.balls.filter(b=>b.y<G.h+b.r*3&&b.x>-90&&b.x<G.w+90);for(const f of this.fx)f.t+=dt;this.fx=this.fx.filter(f=>f.t<.7)
 },
 shape(c,k,r){c.beginPath();if(k===0)c.arc(0,0,r,0,TAU);else if(k===1)c.rect(-r*.84,-r*.84,r*1.68,r*1.68);else if(k===2)for(let i=0;i<3;i++){const a=i/3*TAU-Math.PI/2;c[i?'lineTo':'moveTo'](Math.cos(a)*r*1.18,Math.sin(a)*r*1.18)}else for(let i=0;i<10;i++){const a=i/10*TAU,q=i%2?r*.55:r*1.15;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()},
 draw(c){G.drawBg(c);
  for(const f of this.fx){const k=E.out(f.t/.7);c.strokeStyle=G.C(f.c+2);c.lineWidth=G.U*.03*(1-k);circ(c,f.x,f.y,G.U*(.05+.22*f.v+.1*k)*k);c.stroke()}
  for(const s of this.s){c.lineJoin=c.lineCap='round';c.strokeStyle=G.C(s.c);c.lineWidth=(s.w+s.glow*5)*G.U/390;c.beginPath();for(let i=0;i<=s.N;i++){const q=i/s.N*s.l,x=s.a[0]+s.ux*q+s.nx*s.d[i],y=s.a[1]+s.uy*q+s.ny*s.d[i];c[i?'lineTo':'moveTo'](x,y)}c.stroke();
   for(const e of[s.a,s.b]){c.fillStyle=G.C(0);circ(c,e[0],e[1],G.U*.026);c.fill();c.fillStyle=G.V().bg;circ(c,e[0],e[1],G.U*.008);c.fill()}}
  for(const b of this.balls){const T=b.tail;c.strokeStyle=c.fillStyle=G.C(b.c+1);c.lineCap='round';for(let i=2;i<T.length;i+=2){c.lineWidth=b.r*1.5*(i/T.length)**1.4;c.beginPath();c.moveTo(T[i-2],T[i-1]);c.lineTo(T[i],T[i+1]);c.stroke()}
   c.save();c.translate(b.x,b.y);c.rotate(b.a);c.scale(E.back(b.age/.25),E.back(b.age/.25));this.shape(c,b.k,b.r);if(b.k===0){c.fillStyle=G.V().bg;circ(c,b.r*.42,0,b.r*.2);c.fill()}c.restore()}
  if(this.big){const p=this.big;c.fillStyle=G.C(p.d.c+1);circ(c,p.x+rnd(-2,2)*p.charge,p.y+rnd(-2,2)*p.charge,G.U*(.05+.09*p.charge)*(1+.05*Math.sin(p.age*26)));c.fill()}
 }};
