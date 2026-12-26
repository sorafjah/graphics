/* ぷに：くっついたり、ちぎれたりする生き物。画面の各点で、近くの玉の重なりを計算している */
WORLDS.puni={name:'ぷに',mood:'かわいい',inst:'voice',bpm:96,key:62,
 pal:[V('#FFE4EC','#FF6F8E','#FFC94A','#6CC7E8','#FF9F6B','#A78BE8'),V('#CDEFE4','#2FB38F','#FFD25E','#FF8A7A','#5FB7F0','#F29AC4'),V('#3A2A6B','#FF7FB0','#FFD25E','#63D8D0','#B394FF','#FF9A62'),V('#FFD874','#F2573F','#FFFFFF','#3FA9D8','#F78FB3','#5CC08A')],
 MAX:26,
 gl(){ if(this.g!==undefined)return this.g;if((this.lost||0)>2)return this.g=null;const cv=document.createElement('canvas'),g=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g||g.isContextLost())return this.g=null;
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',fs=`precision highp float;const int N=26;uniform vec4 B[N];uniform vec3 C[N];uniform vec2 R;uniform vec3 bg,bg2;uniform vec3 F;uniform float px;uniform float K;
  void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*px;float f=0.,s=0.,w=0.;vec2 g=vec2(0.);vec3 c=vec3(0.);vec2 so=vec2(-.03,-.085)*K;
   for(int i=0;i<N;i++){float r=B[i].z;if(r<=0.)continue;vec2 d=q-B[i].xy;float r2=r*r,l=dot(d,d)+r2*.12;float v=r2/l;v=v*v;f+=v;g-=4.*v*d/l;float cw=v*v+1e-5;c+=C[i]*cw;w+=cw;vec2 e=d+so;float u=r2/(dot(e,e)+r2*.12);s+=u*u;}
   c/=w;vec3 base=mix(bg,bg2,smoothstep(F.z+px,F.z-px,length(q-F.xy)));
   base*=1.-.13*smoothstep(.62,1.05,s);
   float gl=length(g)+1e-5;float e=(f-1.)/gl;float a=smoothstep(-px*.8,px*.8,e);
   float h=1.-exp(-max(0.,e)/(K*.07));vec2 nn=-g/gl*(1.-h);vec3 n=normalize(vec3(nn,.35+h));
   float dl=dot(n,normalize(vec3(-.45,-.75,.62)));vec3 col=c*(.80+.26*smoothstep(-.2,.9,dl));col=mix(col,c*c*1.02,.42*(1.-smoothstep(-.35,.25,dl)));
   float sp=smoothstep(.984,.993,dot(n,normalize(vec3(-.40,-.56,.72))));col=mix(col,vec3(1.),sp*.85);
   gl_FragColor=vec4(mix(base,col,a),1.);}`;
  const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,vs));g.attachShader(P,mk(g.FRAGMENT_SHADER,fs));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return this.g=null;g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.vertexAttribPointer(g.getAttribLocation(P,'p'),2,g.FLOAT,false,0,0);
  const u={};['B','C','R','bg','bg2','F','px','K'].forEach(k=>u[k]=g.getUniformLocation(P,k));cv.addEventListener('webglcontextlost',()=>{this.g=undefined;this.lost=(this.lost||0)+1});return this.g={cv,g,u}},
 init(){this.b=[];for(let i=0;i<Math.round(9*G.amt());i++)this.add(G.w*rnd(.2,.8),G.h*rnd(.2,.75),G.U*rnd(.07,.14),i)},
 add(x,y,r,c,vx=0,vy=0){if(this.b.length>=Math.min(this.MAX,Math.round(26*G.amt()))){const o=this.b.reduce((a,b)=>b.r<a.r&&!b.out?b:a,this.b[0]);this.b.splice(this.b.indexOf(o),1)}const q={x,y,r:0,tr:r,c,col:rgb(G.C(c)),vx,vy,bl:rnd(1,5),sq:0,wow:0,eye:irnd(3)};this.b.push(q);return q},
 down(p){let h=null;for(const b of this.b)if(Math.hypot(b.x-p.x,b.y-p.y)<b.r*1.05&&(!h||b.r>h.r))h=b;p.d.h=h;
   if(h){h.wow=.9;if(G.cfg.color)h.c=G.nextC();const n=h.tr>G.U*.075&&this.b.length<this.MAX?2:1;if(n===2){const r=h.tr*.74,a=rnd(TAU);h.tr=r;const v=G.U*1.5;h.vx+=Math.cos(a)*v;h.vy+=Math.sin(a)*v;const k=this.add(h.x,h.y,r,G.cfg.color?h.c+1:h.c,-Math.cos(a)*v,-Math.sin(a)*v);k.wow=.9;k.r=r*.6}else{h.vx+=(h.x-p.x)*18;h.vy+=(h.y-p.y)*18-G.U}}
   else{const z=[.1,.07,.14,.055,.12][G.nextS(5)];const k=this.add(p.x,p.y,G.U*z,G.nextC());k.wow=.7}
   for(const b of this.b){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)+20;if(d<G.U*.7&&b!==h){const v=(1-d/(G.U*.7))*G.U*1.3;b.vx+=dx/d*v;b.vy+=dy/d*v}}},
 move(p){for(const b of this.b){const d=Math.hypot(b.x-p.x,b.y-p.y),R=G.U*.24+b.r;if(d<R){const q=(1-d/R);b.vx+=(p.vx*1.05-b.vx)*q*.55+(p.x-b.x)*q*5;b.vy+=(p.vy*1.05-b.vy)*q*.55+(p.y-b.y)*q*5}}},
 hold(p){this.pull=p},
 up(p){if(this.pull===p){this.pull=null;G.flood(p.x,p.y);for(const b of this.b){const a=rnd(TAU),v=G.U*rnd(2.5,5.5);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.wow=1.4;if(G.cfg.color)b.c=G.nextC()}for(let i=0;i<5;i++){const a=rnd(TAU);this.add(p.x,p.y,G.U*rnd(.04,.07),G.nextC(),Math.cos(a)*G.U*4,Math.sin(a)*G.U*4)}}},
 update(dt){const B=this.b,p=this.pull;for(const b of B){b.r+=(b.tr-b.r)*Math.min(1,dt*9);b.bl-=dt;if(b.bl<-.13)b.bl=rnd(1.5,5);b.wow=Math.max(0,b.wow-dt);const t=rgb(G.C(b.c));for(let k=0;k<3;k++)b.col[k]+=(t[k]-b.col[k])*Math.min(1,dt*6);
   const T=G.t*.5+b.eye*2+b.r;b.vx+=(Math.sin(T*1.3+b.y*.006)*G.U*.22+(G.w/2-b.x)*.45)*dt;b.vy+=(Math.cos(T+b.x*.008)*G.U*.22+(G.h*.47-b.y)*.28)*dt;
   if(p){const dx=p.x-b.x,dy=p.y-b.y;b.vx+=dx*34*dt-dy*7*dt;b.vy+=dy*34*dt+dx*7*dt;b.vx*=1-dt*5;b.vy*=1-dt*5}
   const q=Math.exp(-dt*1.7);b.vx*=q;b.vy*=q;b.x+=b.vx*dt;b.y+=b.vy*dt;const r=b.r*1.05;if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)*.8}if(b.x>G.w-r){b.x=G.w-r;b.vx=-Math.abs(b.vx)*.8}if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)*.8}if(b.y>G.h-r){b.y=G.h-r;b.vy=-Math.abs(b.vy)*.8}}
  if(!p)for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,R=(a.r+b.r)*1.02;if(d<R){const f=(R-d)*26*dt,m=a.r+b.r;a.vx-=dx/d*f*b.r/m*2;a.vy-=dy/d*f*b.r/m*2;b.vx+=dx/d*f*a.r/m*2;b.vy+=dy/d*f*a.r/m*2}}},
 draw(c){const z=this.gl(),B=this.b,f=G.floods[G.floods.length-1],bg=f?f.from:G.V().bg,bg2=G.V().bg;
  if(z&&!z.g.isContextLost()){const s=Math.min(G.dpr,G.low?1:1.5),W=Math.round(G.w*s),H=Math.round(G.h*s);if(z.cv.width!==W||z.cv.height!==H){z.cv.width=W;z.cv.height=H}const g=z.g,u=z.u;g.viewport(0,0,W,H);const a=new Float32Array(this.MAX*4),k=new Float32Array(this.MAX*3);B.forEach((b,i)=>{a.set([b.x,b.y,b.r*(1+G.pulse*.035),0],i*4);k.set(b.col,i*3)});
   g.uniform4fv(u.B,a);g.uniform3fv(u.C,k);g.uniform2f(u.R,W,H);g.uniform3fv(u.bg,rgb(bg));g.uniform3fv(u.bg2,rgb(bg2));const R=f?Math.hypot(G.w,G.h)*E.io(f.t/.85):1e5;g.uniform3f(u.F,f?f.x:0,f?f.y:0,R);g.uniform1f(u.px,1/s);g.uniform1f(u.K,G.U);g.drawArrays(g.TRIANGLES,0,3);c.drawImage(z.cv,0,0,G.w,G.h)}
  else{G.drawBg(c);for(const b of B){c.fillStyle=G.C(b.c);circ(c,b.x,b.y,b.r*1.05);c.fill()}}
  let L=G.look;for(const b of B){if(b.r<G.U*.05||B.some(o=>(o.r>b.r||(o.r===b.r&&B.indexOf(o)<B.indexOf(b)))&&Math.hypot(o.x-b.x,o.y-b.y)<o.r*.85))continue;const w=b.r*.3,e=b.r*(b.wow>0?.16:.12),dx=clamp((L.x-b.x)/G.U,-1,1)*b.r*.22,dy=clamp((L.y-b.y)/G.U,-1,1)*b.r*.2,bl=b.bl<0?.12:1,dk=b.col[0]*.3+b.col[1]*.59+b.col[2]*.11<.3,ey=dk?'#F6F4F8':'#1B1726',hi=dk?'#1B1726':'#fff';c.fillStyle=ey;for(const s of[-1,1]){c.beginPath();c.ellipse(b.x+dx+s*w,b.y+dy-b.r*.05,e,e*bl*(b.wow>0?1.15:1.25),0,0,TAU);c.fill();if(bl===1){c.fillStyle=hi;circ(c,b.x+dx+s*w-e*.3,b.y+dy-b.r*.05-e*.42,e*.32);c.fill();c.fillStyle=ey}}
   const y=b.y+dy+b.r*.24;c.beginPath();if(b.wow>0){c.ellipse(b.x+dx,y+b.r*.03,b.r*.075,b.r*.1,0,0,TAU);c.fill()}else{c.strokeStyle=ey;c.lineWidth=b.r*.045;c.lineCap='round';c.arc(b.x+dx,y-b.r*.08,b.r*.11,.25,Math.PI-.25);c.stroke()}}
 }};
