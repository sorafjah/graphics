/* すみながし：水に落とした墨。面積を変えない式で押し流すので、どれだけかき混ぜても模様が濁らない */
WORLDS.sumi={name:'すみながし',mood:'しずか',inst:'water',rest:4,bpm:72,key:55,groove:{still:1},
 pal:[V('#F2EFE6','#17233B','#C73A2B','#E3A72F','#3C7A86','#17233B'),V('#14213A','#F2EFE6','#E2614B','#E8B64A','#6FB3BF','#F2EFE6'),V('#C73A2B','#F7EBDD','#1B1518','#F0B63E','#F2A08C','#F7EBDD'),V('#DCE8E4','#1E4F57','#E07A5F','#F2CC8F','#3D405B','#81B29A')],
 init(){this.p=[];this.src=[];this.fr=0;const m=Math.min(G.w,G.h);
   const D=(x,y,r,c)=>{this.src.push({x,y,A:r*r,done:0,c,dur:.001,t:0})};
   const pts=[[.3,.25],[.75,.6],[.35,.8],[.8,.15]];for(let k=0;k<(G.quiet()?1:4);k++)pts.forEach(([x,y],i)=>D(x*G.w,y*G.h,m*(.2+.03*i),k%2?-1:i+(k>>1)));
   for(let i=0;i<3;i++)this.update(.02,1);
   for(let i=0;i<(G.quiet()?2:5);i++){const y=G.h*(i+.5)/5,d=i%2?1:-1;for(let s=0;s<26;s++){this.smudge(G.w*(d>0?s/26:1-s/26),y+Math.sin(s*.4)*G.h*.03,d*G.w/26*.8,Math.cos(s*.4)*9,m*.17);if(s%3===0)this.refine()}}
   this.refine() },
 poly(x,y,c){const a=[],n=72;for(let i=0;i<n;i++)a.push(x+Math.cos(i/n*TAU)*.6,y+Math.sin(i/n*TAU)*.6);const o={a,c,out:0,bg:c<0};this.p.push(o);const live=this.p.filter(q=>!q.out);if(live.length>64)live[0].out=.001;return o},
 drop(x,y,r,c,delay=0,dur=.9){this.src.push({x,y,A:r*r,done:0,c,t:-delay,dur})},
 grow(x,y,dA){for(const o of this.p){const a=o.a;for(let i=0;i<a.length;i+=2){const dx=a[i]-x,dy=a[i+1]-y,q=Math.sqrt(1+dA/Math.max(.2,dx*dx+dy*dy));a[i]=x+dx*q;a[i+1]=y+dy*q}}},
 smudge(x,y,dx,dy,s){const L=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(L/(s*.22)));dx/=n;dy/=n;const i2=1/(s*s);for(let k=0;k<n;k++){const cx=x+dx*k,cy=y+dy*k;for(const o of this.p){const a=o.a;for(let i=0;i<a.length;i+=2){const X=a[i]-cx,Y=a[i+1]-cy,r=(X*X+Y*Y)*i2;if(r>7)continue;const g=Math.exp(-r),m=2*i2*(dx*Y-dy*X);a[i]+=g*(dx-Y*m);a[i+1]+=g*(dy+X*m)}}}},
 twist(x,y,an,s){const i2=1/(s*s);for(const o of this.p){const a=o.a;for(let i=0;i<a.length;i+=2){const X=a[i]-x,Y=a[i+1]-y,r=(X*X+Y*Y)*i2;if(r>7)continue;const q=an*Math.exp(-r),c=Math.cos(q),s2=Math.sin(q);a[i]=x+X*c-Y*s2;a[i+1]=y+X*s2+Y*c}}},
 refine(){let tot=0;for(const o of this.p)tot+=o.a.length/2;const mx=tot>17000?16:tot>11000?11:7,mn=tot>14000?3.2:1.6;
  for(const o of this.p){const a=o.a,b=[],n=a.length;let lx=a[n-2],ly=a[n-1];for(let i=0;i<n;i+=2){const x=a[i],y=a[i+1],d=Math.hypot(x-lx,y-ly),off=x<-80||y<-80||x>G.w+80||y>G.h+80;
     if(d<(off?mx*2:mn)&&n>80)continue;if(d>mx*(off?6:1)&&b.length<2600){const k=Math.min(8,Math.ceil(d/mx));for(let j=1;j<k;j++)b.push(lx+(x-lx)*j/k,ly+(y-ly)*j/k)}b.push(x,y);lx=x;ly=y}
     if(b.length>40)o.a=b}
  while(tot>24000&&this.p.length>6){tot-=this.p[0].a.length/2;this.p.shift()}},
 down(p){p.d.tap=1},
 tapDrops(x,y,q=1){const r=G.U*.085*q,k=G.nextS(5),c=G.nextC();
   if(k===0)for(let i=0;i<5;i++)this.drop(x,y,r*(1.15-i*.05),i%2?-1:c+(i>>1),i*.13);
   else if(k===1){this.drop(x,y,r*1.9,c);this.drop(x,y,r*.9,c+1,.25)}
   else if(k===2)for(let i=0;i<6;i++){const a=i/6*TAU;this.drop(x+Math.cos(a)*r*2.1,y+Math.sin(a)*r*2.1,r*.8,c+i%2,.06*i);if(i===5)this.drop(x,y,r*.9,c+2,.4)}
   else if(k===3)for(let i=0;i<9;i++)this.drop(x,y,r*.62,i%2?-1:c,i*.08);
   else for(let i=0;i<14;i++){const a=rnd(TAU),d=Math.sqrt(Math.random())*r*4;this.drop(x+Math.cos(a)*d,y+Math.sin(a)*d,r*rnd(.18,.5),c+i%3,i*.035,.4)} },
 move(p){if(p.dist<10)return;const s=G.U*.12;let dx=p.x-p.px,dy=p.y-p.py;if(!p.d.s0){p.d.s0=1;if(G.cfg.color)G.nextC()}this.smudge(p.px,p.py,dx,dy,s);
   p.d.q=(p.d.q||0)+Math.hypot(dx,dy);if(p.d.q>G.U*.3){p.d.q=0;const a=rnd(TAU);this.drop(p.x+Math.cos(a)*s*.5,p.y+Math.sin(a)*s*.5,G.U*rnd(.02,.045),G.ci+irnd(2),0,.4)}},
 hold(p){p.d.w=1;this.tw=p},
 up(p){if(p.d.w){this.tw=null;const r=Math.hypot(G.w,G.h)*.42*(.6+p.charge*.5);if(G.cfg.bg){G.vi++}for(let i=0;i<5;i++)this.drop(p.x,p.y,r*[.5,.32,.5,.3,.4][i],i%2?-1:G.nextC(),i*.16,1.3)}else if(p.dist<14)this.tapDrops(p.x,p.y)},
 update(dt){
  this.fr++;for(const s of this.src){s.t+=dt;if(s.t<0)continue;if(!s.o){s.o=this.poly(s.x,s.y,s.c)}const k=E.out(s.t/s.dur),A=s.A*k-s.done;if(A>0){this.grow(s.x,s.y,A);s.done+=A}if(s.t>=s.dur)s.dead=1}
  this.src=this.src.filter(s=>!s.dead);
  if(this.tw){const p=this.tw;this.twist(p.x,p.y,dt*(1.1+p.age*.7)*1.7,G.U*.42)}
  const T=G.t*.13;for(let i=0;i<2;i++){const a=T*(i?-1.3:1)+i*2.4;this.smudge(G.w*(.5+.38*Math.sin(a*1.7+i)),G.h*(.5+.38*Math.cos(a)),Math.cos(a*2.1)*dt*9,Math.sin(a*1.6)*dt*9,G.U*.4)}
  for(const o of this.p)if(o.out)o.out+=dt*.8;this.p=this.p.filter(o=>o.out<1);if(this.fr%4===0)this.refine();
 },
 draw(c){c.fillStyle=G.V().bg;c.fillRect(0,0,G.w,G.h);const bg=G.V().bg;
  for(const o of this.p){const a=o.a,n=a.length;c.globalAlpha=1-o.out;c.fillStyle=o.bg?bg:G.C(o.c);c.beginPath();c.moveTo((a[n-2]+a[0])/2,(a[n-1]+a[1])/2);for(let i=0;i<n;i+=2){const j=(i+2)%n;c.quadraticCurveTo(a[i],a[i+1],(a[i]+a[j])/2,(a[i+1]+a[j+1])/2)}c.fill()}c.globalAlpha=1}
};
