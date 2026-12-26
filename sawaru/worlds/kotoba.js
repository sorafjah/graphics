/* ことば：さわると音のことばが生まれ、文字がころがって積もる */
WORLDS.kotoba={name:'ことば',mood:'にぎやか',inst:'voice',bpm:104,key:57,
 pal:[V('#E8331F','#FFF6E8','#FFC83A','#17120F','#FFB3C7','#FFFFFF'),V('#FFC83A','#17120F','#E8331F','#FFFFFF','#0B6FB8','#C21F5B'),V('#0B5FB0','#FFFFFF','#FFD23F','#FF7A9C','#0A1C33','#9FE0F5'),V('#FF9DB8','#17120F','#E8331F','#FFFFFF','#0B5FB0','#FFE36B')],
 words:[['ぽん','pop'],['ぴょん','jump'],['ころん','roll'],['どん','drop'],['ぱっ','spread'],['ぷに','squash'],['くるん','spin'],['とんとん','jump'],['きらっ','spin'],['ぽこ','pop'],['ばん','spread'],['もちっ','squash']],
 trails:['しゅーーーっ','すいーーー','びゅーーーん','にょろにょろ','てくてく','ころころ'],
 init(){this.b=[];this.lastBeat=0;this.tr=new Map()},
 title(){ const wide=G.w>G.h*1.05,L=wide?['さわると、','おどる。']:['さわ','ると、','おどる。'],ad=ch=>'、。'.includes(ch)?.52:1,wd=s=>[...s].reduce((a,c)=>a+ad(c),0),n=Math.max(...L.map(wd)),s=Math.min(G.w*.93/n,G.h*.72/L.length);
  let k=0;L.forEach((ln,j)=>{let q=0;[...ln].forEach((ch,i)=>{this.add(ch,(G.w-s*n)/2+s*(q+ad(ch)/2),G.h*.44+(j-(L.length-1)/2)*s*1.0,s*.98,k%5===3?1:0,{act:'title',i:k++,life:1e9});q+=ad(ch)})}) },
 add(ch,x,y,s,c,o={}){const b={ch,x,y,hx:x,hy:y,s,c,vx:0,vy:0,a:0,va:0,age:0,act:null,i:0,n:1,sx:1,sy:1,out:0,hop:0,...o};this.b.push(b);
  let alive=this.b.filter(q=>!q.out&&q.act!=='trail').length;if(alive>Math.round(28*G.amt()))for(const q of this.b){if(alive<=Math.round(28*G.amt()))break;if(!q.out&&q.act!=='trail'){q.out=.001;alive--}}return b},
 free(){for(const b of this.b)if(b.act==='title'){b.act=null;b.vx=0;b.vy=0}},
 down(p){
  this.free();for(const b of this.b){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)+1,R=G.U*.75;if(d<R&&!b.act){const q=(1-d/R)*G.U*3.2;b.vx+=dx/d*q;b.vy+=dy/d*q-G.U*.5;b.va+=rnd(-7,7)}}
  p.d.sp=0;p.d.k=0;
  const [w,act]=this.words[G.nextS(this.words.length)],n=w.length,s=clamp(G.U*.3,40,Math.min(G.w*.9/n,260)),c=G.nextC();
  const cx=clamp(p.x,s*n/2,G.w-s*n/2),cy=clamp(p.y,s*.6,G.h-s*.6);p.d.mine=[...w].map((ch,i)=>this.add(ch,cx+(i-(n-1)/2)*s*.92,cy,s,c,{act,i,n}));
 },
 move(p){
  for(const b of this.b){if(b.act)continue;const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)+1,R=b.s*.75;if(d<R){b.vx+=(p.vx*.9-b.vx)*.35+dx/d*90;b.vy+=(p.vy*.9-b.vy)*.35+dy/d*90;b.va+=rnd(-3,3)}}
  if(p.dist<18)return; if(!p.d.tw){p.d.tw=this.trails[G.nextS(this.trails.length)];p.d.tc=G.nextC();p.d.k=0;p.d.sp=1e9}
  const s=clamp(G.U*(.11+Math.min(p.sp,1800)/1800*.12),24,170);p.d.sp+=Math.hypot(p.x-p.px,p.y-p.py);
  if(p.d.sp>s*.86){p.d.sp=0;const w=p.d.tw,i=p.d.k++%w.length;let a=Math.atan2(p.y-p.py,p.x-p.px);if(Math.abs(a)>Math.PI/2)a+=Math.PI;this.add(w[i],p.x,p.y,s,p.d.tc,{act:'trail',a,vx:p.vx*.12,vy:p.vy*.12})}
 },
 hold(p){(p.d.mine||[]).forEach(b=>b.out=.001);p.d.big=this.add('む',p.x,p.y,G.U*.3,G.nextC(),{act:'charge'})},
 up(p){ if(p.d.big){const b=p.d.big;b.out=.001;G.flood(p.x,p.y);const s=Math.min(G.w*.5,G.h*.42),w='どん！';
    [...w].forEach((ch,i)=>this.add(ch,G.w/2+(i-1)*Math.min(s,G.w*.32),G.h*.45,s*(.8+p.charge*.3),i===2?1:0,{act:'drop',i:0,n:1}));
    for(const q of this.b)if(!q.act&&!q.out){const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)+30;q.vx+=dx/d*G.U*3;q.vy+=dy/d*G.U*2-G.U*3;q.va+=rnd(-12,12)} } },
 update(dt){
  const B=this.b,g=G.U*5.4,floor=G.h-8;
  if(!G.quiet()&&Math.floor(G.beat)!==this.lastBeat){this.lastBeat=Math.floor(G.beat);const r=B.filter(b=>!b.act&&!b.out&&Math.abs(b.vy)<40);for(let i=0;i<2&&r.length;i++){const b=pick(r);b.vy-=G.U*rnd(1,1.7);b.va+=rnd(-3,3);b.hop=.3}}
  for(const b of B){
   b.age+=dt;b.sx+=(1-b.sx)*Math.min(1,dt*12);b.sy+=(1-b.sy)*Math.min(1,dt*12);if(b.out)b.out+=dt*3;
   if(b.act==='title'){const k=G.t*2.2-b.i*.55,j=Math.max(0,Math.sin(k))**3;b.y=b.hy-j*b.s*.13;b.sy=1+j*.1-Math.max(0,Math.sin(k-1.2))**8*.16;b.sx=2-b.sy;b.a=Math.sin(k)*.035;continue}
   if(b.act==='trail'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.97;b.vy*=.97;if(b.age>.85&&!b.out)b.out=.001;continue}
   if(b.act==='charge'){b.s=G.U*.3+Math.min(b.age,2.4)*G.U*.33;b.x=b.hx+rnd(-1,1)*b.age*3;b.y=b.hy+rnd(-1,1)*b.age*3;continue}
   if(b.act){ if(b.age>.62+b.i*.05){b.y=b.oy??b.y;b.act=null;b.ts=b.s*(b.s>G.U*.34?.5:.74);b.vx=(b.i-(b.n-1)/2)*G.U*.35+rnd(-30,30);b.vy=-G.U*rnd(.8,1.5);b.va=rnd(-4,4)} continue }
   if(b.ts)b.s+=(b.ts-b.s)*Math.min(1,dt*5);b.vy+=g*dt;b.vx*=1-dt*.5;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;b.va*=1-dt*1.2;const r=b.s*.42;
   if(b.y>floor-r){b.y=floor-r;if(b.vy>120){b.sy=1-clamp(b.vy/3000,0,.35);b.sx=2-b.sy}b.vy*=-.42;if(Math.abs(b.vy)<60)b.vy=0;b.va=lerp(b.va,b.vx/r,.3);b.vx*=.93}
   if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)*.6}if(b.x>G.w-r){b.x=G.w-r;b.vx=-Math.abs(b.vx)*.6} if(b.y<-G.h)b.vy=Math.max(b.vy,0);
  }
  for(let it=0;it<3;it++)for(let i=0;i<B.length;i++){const a=B[i];if(a.act||a.out)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.act||b.out)continue;
    const dx=b.x-a.x,dy=b.y-a.y,R=(a.s+b.s)*.41;if(Math.abs(dx)>R||Math.abs(dy)>R)continue;const d=Math.hypot(dx,dy)||1;if(d<R){const nx=dx/d,ny=dy/d,q=(R-d)*.5,ma=b.s/(a.s+b.s),mb=1-ma;a.x-=nx*q*2*ma;a.y-=ny*q*2*ma;b.x+=nx*q*2*mb;b.y+=ny*q*2*mb;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const J=-v*.65;a.vx-=nx*J*ma*2*.8;a.vy-=ny*J*ma*2*.8;b.vx+=nx*J*mb*2*.8;b.vy+=ny*J*mb*2*.8}}}}
  this.b=B.filter(b=>b.out<1);
 },
 draw(c){
  G.drawBg(c);c.textAlign='center';c.textBaseline='middle';c.font='200px Dela';
  const D=b=>{ let x=b.x,y=b.y,a=b.a,k=1,sx=b.sx,sy=b.sy;const t=b.age-b.i*.055,q=b.s;
   switch(b.act){
    case'pop':k=E.elastic(t/.55);break;
    case'jump':{const u=clamp(t/.6);k=E.back(t/.16);y-=Math.sin(u*Math.PI)*q*1.1;sy=1+Math.cos(u*TAU)*-.18;sx=2-sy;b.oy=b.y;break}
    case'roll':{const u=E.out(t/.6);k=clamp(t/.1);x-=(1-u)*q*2.2;a=-(1-u)*TAU*.9;break}
    case'drop':{const u=clamp(t/.2);k=t<0?0:lerp(3.4,1,E.in(u));if(u>=1){const w=(t-.2)*30;x+=Math.sin(w*1.3)*q*.06*Math.exp(-(t-.2)*9);y+=Math.cos(w)*q*.06*Math.exp(-(t-.2)*9)}break}
    case'spread':{const u=E.back(t/.4);k=u;x+=(b.i-(b.n-1)/2)*q*.25*u;a=(1-u)*(b.i?1:-1);break}
    case'squash':{k=E.back(t/.18);const w=Math.exp(-Math.max(0,t)*4)*Math.cos(t*22);sx=1+w*.55;sy=1-w*.5;break}
    case'spin':{const u=E.out(t/.55);k=E.back(t/.4);sx=Math.cos((1-u)*TAU*1.5);break}
    case'trail':k=E.back(b.age/.16);break;
   }
   if(b.out)k*=1-E.in(b.out);if(k<=.002)return;
   c.save();c.translate(x,y);c.rotate(a);c.scale(k*sx*q/200,k*sy*q/200);c.fillStyle=G.C(b.c);c.fillText(b.ch,0,6);c.restore() };
  for(const b of this.b)if(!b.act)D(b);for(const b of this.b)if(b.act)D(b);
 }};
