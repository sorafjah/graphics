/* はえる：指のあとから草花が育つ。切り紙のような平らな形 */
WORLDS.haeru={name:'はえる',mood:'のどか',inst:'mallet',bpm:84,key:60,
 pal:[V('#123B34','#FF7F66','#FFD27A','#7CC49A','#FDF3E0','#F7A6C1'),V('#BFE3EA','#E4513D','#FFFFFF','#1F6B55','#F7B32B','#23405E'),V('#F6B08B','#A3243B','#FFF1DC','#24594A','#FFD95A','#5B2A54'),V('#23264F','#F58FB2','#FFE08A','#5FB4A2','#FFFFFF','#8FA8FF')],
 init(){this.pl=[];this.bits=[];this.wind=0;this.sun={x:G.w*.72,y:G.h*.24,r:G.U*.17,tr:G.U*.17};for(let i=0;i<Math.round(9*G.amt());i++)this.sprout(G.w*(.08+.105*i+rnd(-.02,.02)),G.h*(.42+.36*Math.abs(Math.sin(i*2.1+.4))),i,i*.07)},
 leafC(){return 2},
 col(i){const m=[0,1,3,4];return m[mod(i,4)]},
 sprout(x,y,k,delay=0,c){const by=G.h+10,bx=x+rnd(-.12,.12)*G.w,n=Math.max(2,Math.min(9,Math.round((by-y)/(G.U*.13))));this.add({type:'stem',x,y,bx,by,k:k%9,c:this.col(c??k),t:-delay,s:G.U*rnd(.085,.13),n,ph:rnd(TAU),lk:irnd(3),out:0,bop:0})},
 add(p){this.pl.push(p);const l=this.pl.filter(q=>!q.out);if(l.length>Math.round(20*G.amt())){l[0].out=.001;this.petals(l[0])}},
 petals(p,n=8){const e=this.tip(p);for(let i=0;i<n;i++)this.bits.push({x:e[0],y:e[1],vx:rnd(-1,1)*G.U*.5,vy:-rnd(.1,.7)*G.U*.6,a:rnd(TAU),va:rnd(-4,4),c:p.c,t:0,s:p.s*.3,k:irnd(2)});if(this.bits.length>220)this.bits.splice(0,this.bits.length-220)},
 tip(p){if(p.type==='vine'){const e=p.pts[p.pts.length-1];return[e.x,e.y]}const w=this.sw(p);return[p.x+w,p.y+Math.abs(w)*.1]},
 sw(p){return(Math.sin(G.t*1.1+p.ph)*.035+this.wind*.22*Math.sin(G.t*7+p.ph)*.4+this.wind*.12)*(G.h-p.y)*.35+p.bop*Math.sin(G.t*16)*G.U*.05},
 down(p){for(const q of this.pl){const e=this.tip(q),d=Math.hypot(e[0]-p.x,e[1]-p.y);if(d<q.s*1.6){q.bop=1;q.t=Math.min(q.t,.75);if(G.cfg.color)q.c=this.col(G.nextC());this.petals(q,5)}}},
 move(p){if(p.dist<16)return;this.wind=clamp(this.wind+Math.abs(p.vx)/26000,0,1);if(!p.d.v){p.d.v={type:'vine',pts:[],len:0,t:0,c:this.col(G.nextC()),k:G.nextS(9),lk:irnd(3),s:G.U*.1,ph:rnd(TAU),out:0,bop:0,done:0,lv:[]};this.add(p.d.v);p.d.v.pts.push({x:p.x0,y:p.y0,t:G.t})}
   const v=p.d.v,l=v.pts[v.pts.length-1],d=Math.hypot(p.x-l.x,p.y-l.y);if(d>7){v.len+=d;v.pts.push({x:p.x,y:p.y,t:G.t});if(v.len-(v.ll||0)>G.U*.085){v.ll=v.len;v.lv.push({i:v.pts.length-1,s:v.lv.length%2?1:-1,t:G.t,f:v.lv.length%4===3})}}},
 hold(p){this.sun.p=p},
 up(p){const v=p.d.v;if(v){v.done=G.t}if(this.sun.p===p){this.sun.p=null;G.flood(p.x,p.y);this.wind=1;for(const q of this.pl){q.t=Math.min(q.t,.55)-Math.hypot(q.x-p.x||0,0)/G.w*.4;q.bop=.6;this.petals(q,6);if(G.cfg.color&&q.c!==undefined)q.c=this.col(q.c+1+irnd(2));if(G.cfg.shape)q.k=irnd(9)}}
   else if(!v&&p.dist<16){this.sprout(p.x,Math.min(p.y,G.h-40),G.nextS(9),0,G.nextC())}},
 update(dt){this.wind*=Math.exp(-dt*.9);const s=this.sun;if(s.p){s.x=lerp(s.x,s.p.x,dt*6);s.y=lerp(s.y,s.p.y,dt*6);s.tr=G.U*(.17+.3*s.p.charge)}else s.tr=G.U*.17;s.r+=(s.tr-s.r)*Math.min(1,dt*5);
  for(const p of this.pl){p.t+=dt;p.bop*=Math.exp(-dt*3.4);if(p.out)p.out+=dt*1.1}this.pl=this.pl.filter(p=>p.out<1);
  for(const b of this.bits){b.t+=dt;b.vy+=G.U*.35*dt;b.vx*=1-dt;b.vy*=1-dt*1.5;b.vx+=Math.sin(G.t*3+b.a)*30*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt}this.bits=this.bits.filter(b=>b.t<3&&b.y<G.h+20)},
 leaf(c,x,y,a,L,k){if(L<=.5)return;c.save();c.translate(x,y);c.rotate(a);c.beginPath();if(k===0){c.moveTo(0,0);c.quadraticCurveTo(L*.5,-L*.42,L,0);c.quadraticCurveTo(L*.5,L*.42,0,0)}else if(k===1){c.moveTo(0,0);c.arc(L*.55,0,L*.42,Math.PI*.9,Math.PI*1.1+Math.PI*2-.63);c.closePath()}else{c.moveTo(0,0);c.arc(0,0,L*.95,-.55,.55);c.closePath()}c.fill();c.restore()},
 bloom(c,p,x,y,t,a){const s=p.s*(1+G.pulse*.05),A=G.C(p.c),B=G.C(this.col(p.c===0?1:p.c===1?0:p.c===3?0:1)),K=u=>E.back((t-u)/.45);c.save();c.translate(x,y);c.rotate(a);
  const pet=(n,r,w,u,col,off=0)=>{c.fillStyle=col;for(let i=0;i<n;i++){const k=t>u+i*.02?K(u+i*.02):0;if(k<=0)continue;c.save();c.rotate(i/n*TAU+off);c.beginPath();c.ellipse(0,-r*.55*k,w*k,r*.55*k,0,0,TAU);c.fill();c.restore()}};
  const dot=(r,u,col)=>{const k=t>u?K(u):0;if(k>0){c.fillStyle=col;circ(c,0,0,r*k);c.fill()}};
  switch(p.k){
   case 0:pet(12,s,s*.19,0,A);dot(s*.36,.18,B);break;
   case 1:{const k=t>0?K(0):0;c.fillStyle=A;c.scale(k,k);c.beginPath();c.moveTo(-s*.62,-s*.75);c.lineTo(-s*.3,-s*.35);c.lineTo(0,-s*.95);c.lineTo(s*.3,-s*.35);c.lineTo(s*.62,-s*.75);c.arc(0,-s*.05,s*.63,0,Math.PI);c.closePath();c.fill();break}
   case 2:{c.strokeStyle=G.C(2);c.lineWidth=s*.05;for(let i=0;i<9;i++){const q=-Math.PI/2+(i-4)*.27,k=t>i*.03?K(i*.03):0;if(k<=0)continue;const r=s*1.05*k;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(q)*r,Math.sin(q)*r);c.stroke();c.fillStyle=i%2?A:B;circ(c,Math.cos(q)*r,Math.sin(q)*r,s*.16*k);c.fill()}break}
   case 3:{for(let i=0;i<3;i++){const k=t>i*.08?K(i*.08):0;if(k<=0)continue;c.fillStyle=[A,B,A][i];c.beginPath();c.arc(0,0,s*(1-i*.3)*k,Math.PI,TAU);c.fill()}break}
   case 4:pet(6,s*1.05,s*.36,0,A);pet(6,s*.6,s*.2,.15,B,.52);dot(s*.16,.3,A);break;
   case 5:{for(let i=0;i<7;i++){const k=t>i*.04?K(i*.04):0;if(k<=0)continue;c.fillStyle=i%2?B:A;circ(c,(i%2?1:-1)*s*.24*(1-i*.07),s*.3-i*s*.24,s*(.25-i*.02)*k);c.fill()}break}
   case 6:{const k=t>0?K(0):0;c.fillStyle=A;c.beginPath();c.moveTo(0,s*.2);c.arc(0,s*.2,s*1.15*k,-Math.PI/2-.95*k,-Math.PI/2+.95*k);c.closePath();c.fill();c.strokeStyle=B;c.lineWidth=s*.045;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(0,s*.2);c.lineTo(Math.sin(i*.34*k)*s*.95*k,s*.2-Math.cos(i*.34*k)*s*.95*k);c.stroke()}break}
   case 7:dot(s*.85,0,A);dot(s*.58,.1,B);dot(s*.3,.2,A);break;
   default:{for(let i=0;i<5;i++){const k=t>i*.05?K(i*.05):0;if(k<=0)continue;c.save();c.rotate(i/5*TAU);c.fillStyle=A;circ(c,0,-s*.5*k,s*.36*k);c.fill();c.restore()}dot(s*.26,.22,B)}
  }c.restore()},
 draw(c){G.drawBg(c);const s=this.sun;c.fillStyle=G.C(1);circ(c,s.x,s.y,s.r*(1+G.pulse*.03));c.fill();if(s.p){c.strokeStyle=G.C(1);c.lineWidth=G.U*.012;c.lineCap='round';for(let i=0;i<16;i++){const a=i/16*TAU+G.t,q=s.r*(1.15+.05*Math.sin(G.t*18+i*2));c.beginPath();c.moveTo(s.x+Math.cos(a)*q,s.y+Math.sin(a)*q);c.lineTo(s.x+Math.cos(a)*(q+s.r*.22),s.y+Math.sin(a)*(q+s.r*.22));c.stroke()}}
  c.lineCap='round';c.lineJoin='round';
  for(const p of this.pl){const o=p.out?1-E.io(p.out):1;c.strokeStyle=c.fillStyle=G.C(2);
   if(p.type==='stem'){const g=E.out(p.t/.6)*o;if(p.t<=0||g<=0)continue;const w=this.sw(p),mx=p.bx,my=lerp(p.by,p.y,.55),ex=p.x+w,ey=p.y+Math.abs(w)*.1,B=u=>{const v=1-u;return[v*v*p.bx+2*v*u*mx+u*u*ex,v*v*p.by+2*v*u*my+u*u*ey]};
     c.lineWidth=G.U*.0115;c.beginPath();c.moveTo(p.bx,p.by);for(let i=1;i<=16;i++){const q=B(i/16*g);c.lineTo(q[0],q[1])}c.stroke();
     for(let i=1;i<p.n;i++){const u=i/p.n*.86;if(u>g)continue;const q=B(u),r=B(u+.02),a=Math.atan2(r[1]-q[1],r[0]-q[0])+(i%2?.95:-.95)+Math.sin(G.t*1.4+i+p.ph)*.07;this.leaf(c,q[0],q[1],a,p.s*(1.05-.35*u)*E.back((p.t-u*.6)/.4)*o,p.lk)}
     if(p.t>.45){const e=B(g),q=B(Math.max(0,g-.03));c.save();this.bloom(c,p,e[0],e[1],(p.t-.45)*o+(p.out?0:0),Math.atan2(e[1]-q[1],e[0]-q[0])+Math.PI/2);c.restore()}
   }else{const P=p.pts,n=P.length;if(n<2)continue;const m=Math.max(2,Math.round(n*o)),X=i=>P[i].x+Math.sin(G.t*1.3+i*.16+p.ph)*(1.5+this.wind*7),Y=i=>P[i].y+Math.cos(G.t*1.1+i*.13+p.ph)*(1.5+this.wind*4);
     c.lineWidth=G.U*.013;c.beginPath();for(let i=0;i<m;i++)c[i?'lineTo':'moveTo'](X(i),Y(i));c.stroke();
     for(const l of p.lv){if(l.i>=m-1)continue;const a=Math.atan2(Y(l.i+1)-Y(l.i-1),X(l.i+1)-X(l.i-1)),k=E.back((G.t-l.t)/.4);c.fillStyle=G.C(2);if(l.f){const L=p.s*.75*k,q=a+l.s*1.3;c.lineWidth=G.U*.008;c.beginPath();c.moveTo(X(l.i),Y(l.i));c.lineTo(X(l.i)+Math.cos(q)*L,Y(l.i)+Math.sin(q)*L);c.stroke();this.bloom(c,{...p,s:p.s*.5},X(l.i)+Math.cos(q)*L,Y(l.i)+Math.sin(q)*L,G.t-l.t-.2,q+Math.PI/2)}else this.leaf(c,X(l.i),Y(l.i),a+l.s*.85,p.s*.95*k*o,p.lk)}
     if(p.done)this.bloom(c,p,X(m-1),Y(m-1),G.t-p.done,Math.atan2(Y(m-1)-Y(Math.max(0,m-4)),X(m-1)-X(Math.max(0,m-4)))+Math.PI/2)}
  }
  for(const b of this.bits){c.save();c.translate(b.x,b.y);c.rotate(b.a);c.fillStyle=G.C(b.c);const k=b.s*(1-seg(b.t,2,3));c.beginPath();if(b.k)c.arc(0,0,k,0,Math.PI);else c.ellipse(0,0,k,k*.5,0,0,TAU);c.fill();c.restore()}
 }};
