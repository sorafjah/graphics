/* かたち：はっきりした図形が、さわるたびに違う振り付けで開く */
WORLDS.katachi={name:'かたち',mood:'ポップ',inst:'pop',bpm:108,key:60,
 pal:PALETTES.vivid,
 init(){this.it=[];this.rest=[];this.rib=[];this.ch=[];for(let i=0;i<Math.round(6*G.amt());i++)this.settle(rnd(.12,.88)*G.w,rnd(.1,.85)*G.h,i,i)},
 settle(x,y,c,k){this.rest.push({x,y,vx:0,vy:0,hx:x,hy:y,c,k:k%7,a:pick([0,1,2,3])*Math.PI/2,ta:0,s:G.U*rnd(.07,.15),age:0,out:0});const live=this.rest.filter(r=>!r.out);if(live.length>Math.round(15*G.amt()))live[0].out=.001},
 down(p){const k=G.nextS(12);this.it.push({x:p.x,y:p.y,k,c:G.nextC(),t:0,life:1.5,r:G.U*rnd(.26,.38),a:rnd(TAU),sd:Math.random()});this.push(p.x,p.y,1);
   if(this.it.length>18)this.it.shift()},
 push(x,y,q){for(const r of this.rest){const dx=r.x-x,dy=r.y-y,d=Math.hypot(dx,dy)+10,R=G.U*.8;if(d<R){const v=(1-d/R)*G.U*4*q;r.vx+=dx/d*v;r.vy+=dy/d*v}r.ta+=Math.PI/2}},
 move(p){ if(p.dist<14)return;if(!p.d.rib){p.d.rib={pts:[],c:G.nextC(),t:0,st:G.nextS(4),done:0};this.rib.push(p.d.rib)}
   const P=p.d.rib.pts,l=P[P.length-1];if(!l||Math.hypot(l.x-p.x,l.y-p.y)>5)P.push({x:p.x,y:p.y,t:G.t});
   for(const r of this.rest){const dx=r.x-p.x,dy=r.y-p.y,d=Math.hypot(dx,dy)+1;if(d<G.U*.17){r.vx+=p.vx*.12;r.vy+=p.vy*.12}} },
 hold(p){p.d.h={x:p.x,y:p.y,t:0,c:G.nextC(),p};this.ch.push(p.d.h)},
 up(p){ if(p.d.rib)p.d.rib.done=1; if(p.d.h){this.ch=this.ch.filter(h=>h!==p.d.h);G.flood(p.x,p.y);this.push(p.x,p.y,3);for(let i=0;i<3;i++)this.it.push({x:p.x,y:p.y,k:[0,5,3][i],c:p.d.h.c+i+1,t:-i*.07,life:1.5,r:G.U*(.5+.15*i),a:rnd(TAU),sd:Math.random()})}
   else if(p.age<.35&&p.dist<18)this.settle(p.x,p.y,G.ci+1,G.si) },
 update(dt){
  for(const i of this.it)i.t+=dt;this.it=this.it.filter(i=>i.t<i.life);for(const h of this.ch){h.t+=dt;h.x=h.p.x;h.y=h.p.y}
  for(const r of this.rest){r.age+=dt;if(r.out)r.out+=dt*3;r.vx+=(r.hx-r.x)*9*dt;r.vy+=(r.hy-r.y)*9*dt;const q=Math.exp(-dt*2.4);r.vx*=q;r.vy*=q;r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=(r.ta-r.a)*Math.min(1,dt*7)}
  this.rest=this.rest.filter(r=>r.out<1);
  for(const r of this.rib){while(r.pts.length&&G.t-r.pts[0].t>1.1)r.pts.shift();if(!r.pts.length&&r.done)r.dead=1}this.rib=this.rib.filter(r=>!r.dead);
 },
 rs(c,r){const s=r.s;c.beginPath();switch(r.k){case 0:c.arc(0,0,s,0,TAU);break;case 1:c.arc(0,0,s*1.15,0,Math.PI);break;case 2:c.rect(-s*.85,-s*.85,s*1.7,s*1.7);break;case 3:c.moveTo(-s,s*.8);c.lineTo(s,s*.8);c.lineTo(0,-s);c.closePath();break;case 4:c.moveTo(-s*.8,-s*.8);c.arc(-s*.8,-s*.8,s*1.7,0,Math.PI/2);c.closePath();break;case 5:c.rect(-s*1.3,-s*.3,s*2.6,s*.6);break;case 6:c.arc(0,0,s,0,TAU);c.arc(0,0,s*.5,0,TAU,true);break}c.fill()},
 draw(c){
  G.drawBg(c);const bt=1+G.pulse*.09;
  for(const r of this.rest){c.save();c.translate(r.x,r.y);c.rotate(r.a);const k=E.back(r.age/.4)*(r.out?1-r.out:1)*bt;c.scale(k,k);c.fillStyle=G.C(r.c);this.rs(c,r);c.restore()}
  for(const r of this.rib)this.ribbon(c,r);
  for(const i of this.it)if(i.t>0){c.save();c.translate(i.x,i.y);this.fx(c,i,i.t/i.life);c.restore()}
  for(const h of this.ch){const R=G.U*(.1+.3*E.out(h.t/2.2));for(let k=3;k>=0;k--){c.fillStyle=G.C(h.c+k);const w=R*(1-k*-.2)*(1+.05*Math.sin(h.t*22+k*2));circ(c,h.x+Math.sin(h.t*31+k)*h.t*1.5,h.y+Math.cos(h.t*27+k)*h.t*1.5,w*(1+.25*(k%2?Math.sin(h.t*6):0)));c.fill()}}
 },
 ribbon(c,r){const P=r.pts;if(P.length<3)return;const w=G.U*.045,L=r.st===1?1:3;
  for(let j=0;j<L;j++){const of=(j-(L-1)/2)*w;let qx,qy;c.beginPath();for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+2)],d=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d,z=r.st===2?Math.sin(i*.55+j*2.1)*w*1.1:of;const X=P[i].x+nx*z,Y=P[i].y+ny*z;if(!i)c.moveTo(X,Y);else c.quadraticCurveTo(qx,qy,(qx+X)/2,(qy+Y)/2);qx=X;qy=Y}c.lineTo(qx,qy);
   c.lineJoin=c.lineCap='round';c.strokeStyle=G.C(r.c+j);c.lineWidth=r.st===1?w*2.6:r.st===2?w*.6:w*1.03;c.stroke();if(r.st===1){c.strokeStyle=G.C(r.c+2);c.lineWidth=w*.7;c.setLineDash([0,w*1.7]);c.stroke();c.setLineDash([])}}
  if(r.st===3){for(let i=0;i<P.length;i+=5){const k=clamp((G.t-P[i].t)/.2)*(1-seg(G.t-P[i].t,.8,1.1));c.fillStyle=G.C(r.c+i);circ(c,P[i].x,P[i].y,w*1.7*k);c.fill()}}},
 fx(c,o,t){
  const R=o.r,A=G.C(o.c),B=G.C(o.c+1),D=G.C(o.c+2);c.lineCap='butt';
  switch(o.k){
   case 0:{const n=14,a=E.expo(t*1.5),b=E.expo(seg(t,.22,1)*1.3);c.lineWidth=R*.11;for(let i=0;i<n;i++){c.strokeStyle=i%2?A:B;const q=o.a+i/n*TAU,m=i%2?1:.7,r1=R*(.2+1*b)*m,r2=R*(.2+1*a)*m;if(r2-r1<1)continue;c.beginPath();c.moveTo(Math.cos(q)*r1,Math.sin(q)*r1);c.lineTo(Math.cos(q)*r2,Math.sin(q)*r2);c.stroke()}break}
   case 1:{for(let k=0;k<3;k++){const u=t*1.35-k*.14;if(u<=0)continue;const ro=R*(1.05-k*.28)*E.expo(u*1.2),ri=ro*E.io(seg(u,.18,.95));c.fillStyle=[A,B,D][k];c.beginPath();c.arc(0,0,ro,0,TAU);c.arc(0,0,ri,0,TAU,true);c.fill()}break}
   case 2:{const k=E.back(t*2.6)*(1-E.in(seg(t,.72,1)));c.rotate(o.a+E.io(t)*Math.PI*1.5);for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);const g=R*.05+R*.25*E.io(seg(t,.5,.95));c.translate(g,g);c.fillStyle=i%2?A:B;c.beginPath();c.moveTo(0,0);c.arc(0,0,R*.8*k,0,Math.PI/2);c.fill();c.restore()}break}
   case 3:{for(let i=0;i<20;i++){const q=i*2.399+o.a,v=.45+.75*((i*.618+o.sd)%1),d=R*1.35*v*E.expo(t*1.4),s=R*.12*(1-E.in(seg(t,.35,1)))*(.6+v*.6);c.save();c.translate(Math.cos(q)*d,Math.sin(q)*d+R*.5*t*t);c.rotate(q+t*9*v);c.fillStyle=[A,B,D][i%3];c.beginPath();if(i%3===0)c.rect(-s,-s*.5,s*2,s);else if(i%3===1)c.arc(0,0,s,0,Math.PI);else{c.moveTo(-s,s);c.lineTo(s,s);c.lineTo(0,-s)}c.fill();c.restore()}break}
   case 4:{const n=5,g=R*.4;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const dx=i-2,dy=j-2,u=t*2-Math.hypot(dx,dy)*.16;const k=E.back(u*1.7)*(1-E.in(seg(u,.75,1.3)));if(u<=0||k<=0)continue;c.fillStyle=(i+j)%2?A:B;circ(c,dx*g,dy*g,g*.36*k);c.fill()}break}
   case 5:{const k=E.back(t*3)*(1-E.in(seg(t,.75,1)));c.rotate(E.io(seg(t,.1,.5))*Math.PI/2);const sp=R*.62*E.io(seg(t,.35,.75)),s=R*.5*k;for(let i=0;i<4;i++){const x=(i%2?1:-1),y=(i>1?1:-1);c.save();c.translate(x*(s*.5+sp),y*(s*.5+sp));c.rotate(E.io(seg(t,.45,.9))*Math.PI*x);c.fillStyle=i%3?A:B;c.fillRect(-s*.505,-s*.505,s*1.01,s*1.01);c.restore()}break}
   case 6:{const n=9,st=G.w/n,y0=-o.y,ph=E.io(t*1.4)*1,pe=E.io(seg(t,.35,1));c.strokeStyle=A;c.lineWidth=R*.17;c.lineJoin='miter';const L=n+2,f=pe*L,g=ph*L;c.beginPath();for(let q=f,first=1;q<=g+.001;q+=.05){const i=Math.floor(q),u=q-i,y=(i%2?1-u:u)*R*.8-R*.4;c[first?'moveTo':'lineTo'](-o.x+(q-1)*st,y);first=0}c.stroke();break}
   case 7:{for(let i=-3;i<=3;i++){const u=t*1.25-Math.abs(i)*.05,dir=i%2?1:-1,a=E.expo(seg(u,0,.6))*G.w*1.2,b=E.io(seg(u,.35,.95))*G.w*1.2;if(a-b<1)continue;c.fillStyle=mod(i,2)?A:B;c.fillRect(dir>0?b:-a,i*R*.2-R*.06,a-b,R*.12)}break}
   case 8:{for(let k=0;k<5;k++){const r=R*(.22+k*.2),u=seg(t,k*.05,1);c.strokeStyle=[A,B,D][k%3];c.lineWidth=R*.12;const st=o.a+E.io(u)*TAU*(k%2?1:-1),len=Math.PI*Math.sin(Math.PI*E.io(u))*1.2;if(len<.01)continue;c.beginPath();c.arc(0,0,r,st,st+len);c.stroke()}break}
   case 9:{const n=8;c.rotate(o.a+t*1.2);for(let i=0;i<n;i++){const u=t*1.9-i*.06,k=E.back(u*1.5)*(1-E.in(seg(t,.65+i*.02,.98)));if(k<=0||u<=0)continue;c.save();c.rotate(i/n*TAU);c.fillStyle=i%2?A:B;c.beginPath();c.ellipse(R*.5*k,0,R*.42*k,R*.19*k,0,0,TAU);c.fill();c.restore()}c.fillStyle=D;circ(c,0,0,R*.17*E.back(t*4)*(1-seg(t,.8,1)));c.fill();break}
   case 10:{const k=E.back(t*3)*(1-E.in(seg(t,.78,1))),sl=R*.75*Math.sin(Math.PI*2*E.io(t));c.rotate(o.a);c.fillStyle=A;c.beginPath();c.arc(sl,0,R*.7*k,0,Math.PI);c.fill();c.fillStyle=B;c.beginPath();c.arc(-sl,0,R*.7*k,Math.PI,TAU);c.fill();break}
   default:{const k=E.expo(t*2.4),z=E.io(seg(t,.4,1));c.rotate(o.a+E.io(t)*Math.PI);const L=R*1.05*k,W=R*.32*(1-z);c.fillStyle=A;c.fillRect(-L,-W/2,L*2,W);c.fillRect(-W/2,-L,W,L*2);c.fillStyle=B;for(let i=0;i<4;i++){c.rotate(Math.PI/2);circ(c,L*.72,L*.72,R*.17*Math.sin(Math.PI*clamp(t*1.1)));c.fill()}}
  }
 }};
