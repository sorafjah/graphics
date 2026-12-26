/* ひかり：3000の粒。さわると散り、ほうっておくと次の形に集まる */
WORLDS.hikari={name:'ひかり',mood:'うっとり',inst:'glass',rest:13,bpm:80,key:52,
 pal:PALETTES.night,
 init(){const N=this.N=Math.round((G.low?1700:Math.min(3400,Math.round(G.w*G.h/110)))*Math.min(1.2,G.amt()));this.x=new Float32Array(N);this.y=new Float32Array(N);this.vx=new Float32Array(N);this.vy=new Float32Array(N);this.c=new Uint8Array(N);this.f=0;this.calm=2;this.w=[];this.first=1;
  for(let i=0;i<N;i++){this.x[i]=rnd(G.w);this.y[i]=rnd(G.h);this.c[i]=i/N*5|0}},
 /* 形ごとの目的地 */
 goal(i){const N=this.N,u=i/N,m=Math.min(G.w,G.h*.8)*.41,T=G.t*.25;let x,y;switch(this.f%6){
   case 0:{const r=Math.sqrt(u)*1.05,a=i*2.39996+T;x=Math.cos(a)*r;y=Math.sin(a)*r;break}
   case 1:{const a=u*TAU,k=1+(i%3)*-.045;x=16*Math.sin(a)**3/16*k;y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*k;break}
   case 2:{const arm=i%5,q=(i/5|0)/(N/5),a=arm/5*TAU+q*4.4+T,r=.08+q*1.1;x=Math.cos(a)*r;y=Math.sin(a)*r;break}
   case 3:{const a=u*TAU*3,k=i%3;x=Math.sin(3*a/3+T)*1.02;y=Math.sin(4*a/3+k*.05)*1.02;break}
   case 4:{const a=u*TAU,r=(.62+.4*Math.cos(5*a+T*2))*(1-(i%4)*.13);x=Math.cos(a)*r;y=Math.sin(a)*r;break}
   default:{const L=i%9,q=(i/9|0)/(N/9);return[G.w*(q*1.1-.05),G.h*(.18+.07*L)+Math.sin(q*7+L*.5+T*4)*m*.24]}}
   return[G.w/2+x*m,G.h*.46+y*m]},
 kick(x,y,R,v,sw,c){const N=this.N,R2=R*R;for(let i=0;i<N;i++){const dx=this.x[i]-x,dy=this.y[i]-y,d2=dx*dx+dy*dy;if(d2>R2)continue;const d=Math.sqrt(d2)+4,q=(1-d/(R+4))*v*rnd(.4,1.2);this.vx[i]+=dx/d*q-dy/d*q*sw;this.vy[i]+=dy/d*q+dx/d*q*sw;if(c!==undefined&&G.cfg.color)this.c[i]=mod(c+(Math.random()<.12?1:0),5)}},
 down(p){this.kick(p.x,p.y,G.U*.55,G.U*3.4,.4,G.nextC());this.calm=0;this.w.push({x:p.x,y:p.y,t:0,c:G.ci})},
 move(p){const N=this.N,R=G.U*.2,c=p.d.c??(p.d.c=G.nextC());this.calm=0;const X=(p.x+p.px)/2,Y=(p.y+p.py)/2;for(let i=0;i<N;i++){const dx=this.x[i]-X,dy=this.y[i]-Y,q=1-Math.hypot(dx,dy)/R;if(q>0){this.vx[i]+=(p.vx*.85-this.vx[i])*q*.4;this.vy[i]+=(p.vy*.85-this.vy[i])*q*.4;if(G.cfg.color&&Math.random()<.4)this.c[i]=mod(c,5)}}
   for(let k=0;k<10;k++){const i=irnd(N);this.x[i]=p.x+rnd(-6,6);this.y[i]=p.y+rnd(-6,6);this.vx[i]=p.vx*.4+rnd(-60,60);this.vy[i]=p.vy*.4+rnd(-60,60);if(G.cfg.color)this.c[i]=mod(c,5)}},
 hold(p){this.pull=p},
 up(p){if(this.pull===p){this.pull=null;G.flood(p.x,p.y);G.floods.length=0;this.kick(p.x,p.y,G.U*1.6,G.U*(3.4+2.6*p.charge),.7,G.nextC());this.w.push({x:p.x,y:p.y,t:0,c:G.ci,big:1})}if(G.cfg.shape)this.f=mod(this.f+1,6)},
 update(dt){this.calm+=dt;const N=this.N,x=this.x,y=this.y,vx=this.vx,vy=this.vy,k=clamp((this.calm-.75)/1.6),T=G.t*.35,s=3.1/G.U,p=this.pull,D=Math.exp(-dt*(1.7+k*2.2));
  for(let i=0;i<N;i++){const a=Math.sin(x[i]*s+T)*2+Math.cos(y[i]*s-T*1.3)*2;let ax=Math.cos(a)*42,ay=Math.sin(a)*42;if(k>0){const g=this.goal(i);const q=k*11;ax=ax*(1-k*.8)+(g[0]-x[i])*q;ay=ay*(1-k*.8)+(g[1]-y[i])*q}
   if(p){const dx=p.x-x[i],dy=p.y-y[i],d=Math.hypot(dx,dy)+20,q=G.U*G.U*9/(d+60);ax=(dx/d-dy/d*.9)*q;ay=(dy/d+dx/d*.9)*q}
   vx[i]=(vx[i]+ax*dt)*D;vy[i]=(vy[i]+ay*dt)*D;x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;if(k<=0){if(x[i]<-10)x[i]=G.w+9;else if(x[i]>G.w+10)x[i]=-9;if(y[i]<-10)y[i]=G.h+9;else if(y[i]>G.h+10)y[i]=-9}}
  for(const w of this.w)w.t+=dt;this.w=this.w.filter(w=>w.t<1);this.dt=dt},
 draw(c){const v=G.V(),light=lum(v.bg)>.5;c.globalAlpha=this.first?1:.16;this.first=0;c.fillStyle=v.bg;c.fillRect(0,0,G.w,G.h);c.globalAlpha=1;c.globalCompositeOperation=light?'source-over':'lighter';c.lineCap='round';
  const N=this.N,x=this.x,y=this.y,vx=this.vx,vy=this.vy,L=.013;for(let q=0;q<5;q++)for(let z=0;z<2;z++){c.strokeStyle=G.C(q);c.globalAlpha=light?.9:.42;c.lineWidth=(z?2.3:1.2)*Math.max(1,G.U/500)*(1+G.pulse*.25);c.beginPath();for(let i=z*5;i<N;i+=10)for(let j=0;j<5;j++){const n=i+j;if(this.c[n]!==q||n>=N)continue;c.moveTo(x[n],y[n]);c.lineTo(x[n]-vx[n]*L-.1,y[n]-vy[n]*L)}c.stroke()}
  for(const w of this.w){const k=E.out(w.t);c.globalAlpha=(1-k)*.8;c.strokeStyle=G.C(w.c);c.lineWidth=G.U*.02*(1-k);circ(c,w.x,w.y,G.U*(w.big?1.3:.45)*k);c.stroke()}
  c.globalAlpha=1;c.globalCompositeOperation='source-over'}
};
