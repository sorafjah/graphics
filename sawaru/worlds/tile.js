/* タイル：一枚さわると、波になって全体の柄が変わる */
WORLDS.tile={name:'タイル',mood:'きっちり',inst:'wood',bpm:100,key:62,
 pal:[V('#F7F4EC','#1D4E9E','#F08A24','#F7F4EC','#8FC1E3','#10294F'),V('#10294F','#F7F4EC','#F08A24','#5B9BD5','#F2C14E','#D6483B'),V('#F2C14E','#A82A2A','#FFF7E3','#1E6F6A','#F2C14E','#5A1A1A'),V('#1E6F6A','#F7F4EC','#F2A65A','#F2C14E','#0F3B39','#E4572E')],
 init(){const s=Math.ceil(G.w/Math.max(4,Math.round(G.w/(G.U*(.19/Math.sqrt(G.amt()))))));this.s=s;this.nx=Math.ceil(G.w/s);this.ny=Math.ceil(G.h/s);this.oy=Math.round((G.h-this.ny*s)/2);this.waves=[];this.k0=0;this.T=[];for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const a=(i+j)%2;this.T.push({i,j,x:(i+.5)*s,y:this.oy+(j+.5)*s,k:0,c:0,a,ta:a,f:1,nk:0,nc:0,sw:1,p:0,pt:0})}this.lb=0},
 at(x,y){const i=Math.floor(x/this.s),j=Math.floor((y-this.oy)/this.s);return i<0||j<0||i>=this.nx||j>=this.ny?null:this.T[j*this.nx+i]},
 flip(t,k,c,n=1){t.nk=k;t.nc=c;t.a=t.ta;t.ta+=n;t.f=0;t.sw=0},
 wave(x,y,k,c,n,sp=1){this.waves.push({x,y,r:0,k,c,n,sp,hit:new Set()})},
 down(p){const t=this.at(p.x,p.y);if(!t)return;this.k0=G.nextS(9);p.d.last=t;p.d.c=G.nextC();this.wave(t.x,t.y,this.k0,p.d.c,1+irnd(2))},
 move(p){if(p.dist<14)return;const n=Math.ceil(Math.hypot(p.x-p.px,p.y-p.py)/(this.s*.4));for(let q=0;q<=n;q++){const t=this.at(lerp(p.px,p.x,q/n||0),lerp(p.py,p.y,q/n||0));if(t&&t!==p.d.last){if(!p.d.k){p.d.k=1+G.nextS(9);p.d.c=G.nextC()}p.d.last=t;this.flip(t,p.d.k-1,p.d.c,3);t.pt=1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=this.at(t.x+a*this.s,t.y+b*this.s);if(u&&u.f>=1){u.a=u.ta;u.ta+=1;u.f=-.12;u.sw=1}}}}},
 hold(p){this.press=p},
 up(p){if(this.press===p){this.press=null;const b=G.cfg.bg;for(let i=0;i<4;i++)setTimeout(()=>{if(G.world===this){if(i===0&&b)G.vi++;this.wave(p.x,p.y,G.nextS(9),G.nextC(),2,1.15)}},i*230)}},
 update(dt){const s=this.s;for(const w of this.waves){w.r+=dt*G.U*2.3*w.sp;for(const t of this.T){if(w.hit.has(t))continue;if(Math.hypot(t.x-w.x,t.y-w.y)<=w.r){w.hit.add(t);this.flip(t,w.k,w.c,w.n);t.big=clamp(1-w.r/(G.U*2))}}}
  this.waves=this.waves.filter(w=>w.hit.size<this.T.length);const p=this.press;
  for(const t of this.T){if(t.f<1){t.f=Math.min(1,t.f+dt*2.1);if(!t.sw&&t.f>.32){t.k=t.nk;t.c=t.nc;t.sw=1}}t.pt=p?Math.max(0,1-Math.hypot(t.x-p.x,t.y-p.y)/(G.U*(.35+.7*p.charge))):0;t.p+=(t.pt-t.p)*Math.min(1,dt*10)}
  if(!G.quiet()&&Math.floor(G.beat)!==this.lb){this.lb=Math.floor(G.beat);for(let i=0;i<2;i++){const t=pick(this.T);if(t.f>=1){t.a=t.ta;t.ta++;t.f=0;t.sw=1}}}},
 motif(c,k,s,A,B,D){const h=s/2;c.fillStyle=A;c.strokeStyle=A;switch(k){
  case 0:c.lineWidth=s*.3;c.beginPath();c.arc(-h,-h,h,0,Math.PI/2);c.stroke();c.beginPath();c.arc(h,h,h,Math.PI,Math.PI*1.5);c.stroke();break;
  case 1:c.beginPath();c.moveTo(-h,-h);c.arc(-h,-h,s,0,Math.PI/2);c.fill();c.fillStyle=B;c.beginPath();c.moveTo(-h,-h);c.arc(-h,-h,s*.62,0,Math.PI/2);c.fill();c.fillStyle=D;c.beginPath();c.moveTo(-h,-h);c.arc(-h,-h,s*.28,0,Math.PI/2);c.fill();break;
  case 2:c.beginPath();c.moveTo(-h,-h);c.quadraticCurveTo(h*.9,-h*.9,h,h);c.quadraticCurveTo(-h*.9,h*.9,-h,-h);c.fill();c.fillStyle=B;circ(c,h*.62,-h*.62,s*.12);c.fill();circ(c,-h*.62,h*.62,s*.12);c.fill();break;
  case 3:c.beginPath();c.moveTo(-h,-h);c.lineTo(h,-h);c.lineTo(-h,h);c.fill();c.fillStyle=B;c.beginPath();c.moveTo(h,h);c.lineTo(h,0);c.lineTo(0,h);c.fill();break;
  case 4:c.beginPath();c.arc(0,-h,h,0,Math.PI);c.fill();c.fillStyle=B;c.beginPath();c.arc(0,h,h,Math.PI,TAU);c.fill();break;
  case 5:for(let i=4;i>0;i--){c.fillStyle=i%2?D:A;c.beginPath();c.moveTo(-h,-h);c.arc(-h,-h,s*i/4,0,Math.PI/2);c.fill()}break;
  case 6:circ(c,0,0,s*.36);c.fill();c.fillStyle=B;circ(c,0,0,s*.17);c.fill();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.beginPath();c.moveTo(a*h,b*h);c.arc(a*h,b*h,s*.2,Math.atan2(-b,-a)-Math.PI/4,Math.atan2(-b,-a)+Math.PI/4);c.fill()}break;
  case 7:for(let i=0;i<4;i++){c.fillStyle=i%2?A:B;c.save();c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(0,0);c.lineTo(h,-h);c.lineTo(h,0);c.closePath();c.fill();c.restore()}break;
  default:c.fillRect(-h,-h,s*.25,s);c.fillRect(0,-h,s*.25,s);c.fillStyle=B;c.fillRect(-h,-s*.12,s,s*.24)}},
 draw(c){const v=G.V();c.fillStyle=G.C(4);c.fillRect(0,0,G.w,G.h);const s=this.s;const D=t=>{const f=clamp(t.f),z=E.back(f),a=lerp(t.a,t.ta,f<1?z:1)*Math.PI/2,k=(1-.3*Math.sin(f*Math.PI))*(1+(t.big||0)*.3*Math.sin(f*Math.PI))*(1-t.p*.42);c.save();c.translate(t.x,t.y);c.scale(k,k);c.rotate(a+t.p*Math.sin(G.t*22+t.i+t.j)*.12);
   c.beginPath();c.rect(-s/2,-s/2,s,s);c.fillStyle=v.bg;c.fill();const m=mod(t.c,3);this.motif(c,t.k,s,G.C([0,2,1][m]===2&&G.C(2)===v.bg?3:[0,2,1][m]),G.C([1,0,3][m]),v.bg);c.restore()};
  for(const t of this.T)if(t.f>=1)D(t);for(const t of this.T)if(t.f<1)D(t)}
};
