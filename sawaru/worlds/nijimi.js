/* にじみ：紙に水彩。絵の具は「光の吸い込み量」として重ねるので、重ねた所は本当に混色する */
const NOISE_GLSL=`
float hs(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*ns(p)+.3*ns(p*2.13+7.1)+.15*ns(p*4.7+3.3);}`;
function glkit(){
  const cv=document.createElement('canvas'),g=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)return null;
  const prog=(vs,fs)=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(P,o)}
    g.bindAttribLocation(P,0,'a');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))console.error(g.getProgramInfoLog(P));const u={},n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(P,i).name;u[k]=g.getUniformLocation(P,k)}return{P,u}};
  const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
  return{cv,g,prog,tex};
}
WORLDS.nijimi={name:'にじみ',mood:'水彩',inst:'water',bpm:66,key:60,groove:{still:1},rest:6,
 pal:[V('#F6F2E8','#6E97C4','#D9838F','#E3B25C','#7FAE96','#9C8CC0')],
 init(){
  if(this.k===undefined||!this.k||this.k.g.isContextLost()){this.k=glkit();if(this.k)this.build()}
  this.live=[];this.fadeT=0;this.water=null;
  if(!this.k){const f=this.fb=document.createElement('canvas');f.width=G.w;f.height=G.h;this.fx=f.getContext('2d');this.first2();return}
  const{g,cv}=this.k,s=Math.min(G.dpr,G.low?.8:1.1);this.W=cv.width=Math.round(G.w*s);this.H=cv.height=Math.round(G.h*s);
  for(const f of[this.dry,this.wet]){g.bindTexture(g.TEXTURE_2D,f.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,this.W,this.H,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,this.W,this.H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}
  this.first2();
 },
 /* はじめから一つ二つ、淡い色を置いておく */
 first2(){this.blot(G.w*.34,G.h*.36,G.U*.24,0,{d:.5,dur:4});this.blot(G.w*.66,G.h*.55,G.U*.18,1,{d:.45,dur:5,delay:.6});
 },
 build(){const{g,prog,tex}=this.k;
  this.pb=prog(`attribute vec2 a;uniform highp vec4 Q;uniform highp vec2 S;varying vec2 p;void main(){p=a*1.45;vec2 q=Q.xy+p*Q.z;gl_Position=vec4(q.x/S.x*2.-1.,1.-q.y/S.y*2.,0,1);}`,
  `precision highp float;varying vec2 p;uniform vec4 Q;uniform vec3 C;uniform vec4 O;${NOISE_GLSL}
  void main(){float sd=Q.w;float l=length(p)+1e-4;vec2 dir=p/l;
   float r=1.+(fb(dir*1.7+sd)-.5)*.55+(fb(dir*6.+sd*3.)-.5)*.17+(ns(p*22.+sd)-.5)*.07;float d=l/r;
   float soft=O.z*(.4+1.6*smoothstep(.45,.75,fb(dir*1.3-sd)));
   float m=1.-smoothstep(1.-soft,1.+soft*.35,d);
   float body=.72+.45*fb(p*1.9+sd*2.);
   gl_FragColor=vec4(C*O.x*m*body/3.,1.);}`);
  this.pd=prog(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`,
  `precision highp float;varying vec2 v;uniform sampler2D D,L;uniform vec2 S;uniform vec3 P;uniform float dark,style,plain;${NOISE_GLSL}
  void main(){vec2 px=v*S;vec2 w=(vec2(ns(px*.09),ns(px*.09+31.))-.5)*5./S+(vec2(ns(px*.4),ns(px*.4+11.))-.5)*2./S;
   vec3 A=(texture2D(D,v+w).rgb+texture2D(L,v+w).rgb)*3.;
   float grain=ns(px*.55)*.6+ns(px*.23+5.)*.4;float fiber=ns(px*vec2(.05,.35))*.5+ns(px*vec2(.35,.05)+9.)*.5;
   float gr=.72+.56*grain;if(plain>.5)gr=1.;A*=gr;A=1.55*(1.-exp(-A/1.55));
   vec3 paper=P*(1.+((fiber-.5)*.035+(grain-.5)*.045)*(1.-plain));
   vec3 col=dark>.5?paper+(1.-paper)*(1.-exp(-A))*.9:paper*exp(-A);
   if(style>1.5&&style<2.5){float y=dot(col,vec3(.3,.59,.11));col=vec3(y)*vec3(1.,.985,.95);}
   gl_FragColor=vec4(col,1.);}`);
  const fbo=()=>{const t=tex(),f=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,4,4,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}};
  this.dry=fbo();this.wet=fbo();this.k.cv.addEventListener('webglcontextlost',()=>{this.k=null});
 },
 flat(x,b,u){if(b.t<0)return;const r=b.r*(.42+.58*E.out(u));x.fillStyle=b.col;x.globalAlpha=Math.min(.75,b.d*.55);
  for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,q=r*(1-k*.05)*(1+.09*Math.sin(a*5+b.sd+k)+.05*Math.sin(a*11+b.sd*3+k*2));x.lineTo(b.x+Math.cos(a)*q,b.y+Math.sin(a)*q)}x.globalAlpha=Math.min(.4,b.d*.28);x.fill()}x.globalAlpha=1},
 dark(){return lum(G.V().bg)<.45},
 pig(i){const c=rgb(G.C(i)),d=this.dark();return c.map(v=>-Math.log(clamp(d?1-v:v,.06,.97))*1.25)},
 blot(x,y,r,c,o={}){const b={x,y,r,col:G.C(c),c:this.pig(c),sd:rnd(100),d:o.d??.8,rim:o.rim??.85,soft:o.soft??.07,t:-(o.delay||0),dur:o.dur??2.6};this.live.push(b);if(this.live.length>90)this.settle(this.live.shift())},
 settle(b){if(this.k)this.bake(b,1);else this.flat(this.fx,b,1)},
 stamp(b,u){if(u<=0&&b.t<0)return;const{g}=this.k,q=this.pb;const e=E.out(u);g.useProgram(q.P);g.uniform2f(q.u.S,G.w,G.h);g.uniform4f(q.u.Q,b.x,b.y,b.r*(.42+.58*e),b.sd);g.uniform3fv(q.u.C,b.c);g.uniform4f(q.u.O,b.d*(.3+.7*E.out(u*3)),b.rim*e,b.soft,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 into(f){const{g}=this.k;g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,this.W,this.H)},
 bake(b,u){const{g}=this.k;this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ONE,g.ONE);this.stamp(b,u)},
 /* 水をたらす：まんなかの絵の具が押し流される */
 lift(x,y,r,amt){const{g}=this.k,q=this.pb;this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ZERO,g.ONE_MINUS_SRC_COLOR);g.useProgram(q.P);g.uniform2f(q.u.S,G.w,G.h);g.uniform4f(q.u.Q,x,y,r,this.water.sd);g.uniform3f(q.u.C,1,1,1);g.uniform4f(q.u.O,amt,0,.3,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 down(p){p.d.c=G.nextC()},
 move(p){if(p.dist<9)return;const sp=Math.min(p.sp,1600)/1600,r=G.U*lerp(.062,.022,sp)*(1+rnd(-.1,.1));const L=Math.hypot(p.x-p.px,p.y-p.py),n=Math.max(1,Math.ceil(L/(r*.42)));
  p.d.rest=(p.d.rest||0)+L;if(p.d.rest<r*.42)return;p.d.rest=0;for(let i=1;i<=n;i++){const t=i/n;this.blot(lerp(p.px,p.x,t),lerp(p.py,p.y,t),r,p.d.c,{d:.17,rim:.25,soft:.16,dur:.7})}
  if(Math.random()<.05)this.blot(p.x+rnd(-1,1)*r*3,p.y+rnd(-1,1)*r*3,r*rnd(.2,.5),p.d.c,{d:.5,dur:1.5})},
 hold(p){this.water={p,r:0,sd:rnd(100)}},
 up(p){if(this.water&&this.water.p===p){const w=this.water;this.water=null;this.blot(p.x,p.y,w.r*1.1,p.d.c,{d:.07,dur:2.2,soft:.25});return}
  if(p.dist<14){const k=G.nextS(4),r=G.U*[.15,.11,.2,.09][k],c=p.d.c;
   this.blot(p.x,p.y,r,c,{d:k===2?.55:.8});
   if(k===1)for(let i=0;i<5;i++){const a=rnd(TAU);this.blot(p.x+Math.cos(a)*r*rnd(1.2,2),p.y+Math.sin(a)*r*rnd(1.2,2),r*rnd(.1,.28),c,{d:.7,delay:.2+i*.12,dur:1.5})}
   if(k===3)this.blot(p.x+rnd(-1,1)*r,p.y+rnd(-1,1)*r,r*1.5,G.cfg.color?c+1:c,{d:.4,delay:.35,dur:3.5})}},
 update(dt){
  for(const b of this.live)b.t+=dt;for(let i=0;i<this.live.length;i++){const b=this.live[i];if(b.t>=b.dur){this.settle(b);this.live.splice(i--,1)}}
  const w=this.water;if(w){w.r=G.U*(.07+.2*E.out(w.p.age/3));w.acc=(w.acc||0)+dt;if(w.acc>.13){w.acc=0;if(this.k)this.lift(w.p.x,w.p.y,w.r,.34);else this.erase(.12,w.p.x,w.p.y,w.r)}}
  if(G.cfg.fade){this.fadeT+=dt;if(this.fadeT>1.1){this.fadeT=0;if(this.k)this.fadeAll();else this.erase(.02)}}},
 erase(a,x,y,r){const c=this.fx;c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=a;c.beginPath();if(r)c.arc(x,y,r,0,TAU);else c.rect(0,0,G.w,G.h);c.fill();c.restore()},
 /* 画面全体を、ほんの1段だけ薄くする */
 fadeAll(){const{g,prog}=this.k;if(this.pfg!==g){this.pfg=g;this.pf=prog('attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}','precision mediump float;void main(){gl_FragColor=vec4(1./255.);}')}
  this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_REVERSE_SUBTRACT);g.blendFunc(g.ONE,g.ONE);g.useProgram(this.pf.P);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 draw(c){
  if(!this.k){G.drawBg(c);c.drawImage(this.fb,0,0,G.w,G.h);for(const b of this.live)this.flat(c,b,clamp(b.t/b.dur));return}const{g,cv}=this.k;
  this.into(this.wet);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ONE,g.ONE);for(const b of this.live)this.stamp(b,clamp(b.t/b.dur));
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.W,this.H);g.disable(g.BLEND);const q=this.pd;g.useProgram(q.P);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.dry.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.wet.t);g.activeTexture(g.TEXTURE0);
  g.uniform1i(q.u.D,0);g.uniform1i(q.u.L,1);g.uniform2f(q.u.S,this.W,this.H);g.uniform3fv(q.u.P,rgb(G.V().bg));g.uniform1f(q.u.dark,this.dark()?1:0);const pl=G.cfg.style==='crayon'||G.cfg.style==='oil';g.uniform1f(q.u.plain,pl?1:0);g.uniform1f(q.u.style,G.cfg.style==='sumi'?2:0);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);c.drawImage(cv,0,0,G.w,G.h);
 }};
/* ほかの世界を、水彩・色えんぴつ・すみの絵に見せる仕上げ */
const Paint={k:null,
 init(){const k=this.k=glkit();if(!k)return;const{g,prog,tex}=k;
  this.p=prog('attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}',
  `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 S,C;uniform vec3 B;uniform float style;${NOISE_GLSL}
  vec3 at(vec2 p){return texture2D(T,p/C).rgb;}
  float inkOf(vec3 c){return clamp(distance(c,B)*2.,0.,1.);}
  /* 色えんぴつ：斜めの細い線を重ねて、紙の目を残す */
  float lines(vec2 p,float a,float seed){vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
   q.y+=(ns(q*.03+seed)-.5)*5.;
   return ns(vec2(q.x*.045+seed,q.y*.36))*.72+ns(vec2(q.x*.11,q.y*.8+seed))*.28;}
  vec3 pencil(vec2 p){vec2 w=(vec2(ns(p*.09),ns(p*.09+31.))-.5)*3.5;vec3 c=at(p+w);float k=inkOf(c);
   float tooth=ns(p*.75)*.6+ns(p*.38+9.)*.4;
   /* 角度は固定の2つを場所で混ぜる（少しずつ回すと、縞のゆがみが出る） */
   float s1=smoothstep(.34,.66,mix(lines(p,-.85,1.),lines(p,-.6,5.),smoothstep(.4,.6,ns(p*.012)))*.78+tooth*.22);
   float s2=smoothstep(.5,.75,lines(p,-.25,17.)*.75+tooth*.25);
   float y=dot(c,vec3(.3,.59,.11));vec3 pig=clamp(mix(vec3(y),c,1.25),0.,1.);
   vec3 paper=B*(1.+(tooth-.5)*.06);
   vec3 col=mix(paper,pig,(s1*.68+.22+(tooth-.5)*.2)*smoothstep(0.,.22,k));
   col*=mix(vec3(1.),mix(vec3(1.),pig,.55),s2*k*.7);
   return col;}
  /* 油絵：向きのそろった筆あとを置いていき、絵の具の盛り上がりに光を当てる */
  vec4 daub(vec2 p,float cs,float seed){vec2 base=floor(p/cs);float top=-1.;vec4 res=vec4(0.);
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=base+vec2(float(i),float(j));
    float r1=hs(id+seed),r2=hs(id+seed+19.3),r3=hs(id+seed+41.7);vec2 o=(id+vec2(.2+.6*r1,.2+.6*r2))*cs;
    float a=ns(o*.006+seed)*5.+(r3-.5)*.7;vec2 d=p-o;vec2 q=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));
    float br=ns(vec2(q.x*.07,q.y*.75)+r1*50.);
    float e=length(q/vec2(cs*1.25,cs*.72))+(br-.5)*.45;
    if(e<1.&&r3>top){top=r3;vec3 c=at(o);float k=inkOf(c);
     float y=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(y),c,1.3),0.,1.);
     c*=1.+(r2-.5)*.16*(.25+k);
     float h=(br-.5)*.2+(q.y/(cs*.72))*.09+smoothstep(.55,1.,e)*(q.y>0.?.08:-.07);
     res=vec4(c+h*(.1+.9*k),1.);}}
   return res;}
  vec3 oil(vec2 p){float cs=clamp(min(C.x,C.y)*.033,11.,22.);
   vec3 here=at(p);vec4 big=daub(p,cs,3.);vec3 col=big.a>.5?big.rgb:here;
   if(distance(here,col)>.16){vec4 sm=daub(p,cs*.45,71.);col=sm.a>.5?sm.rgb:here;if(distance(here,col)>.16)col=mix(col,here,.85);}
   float weave=(sin(p.x*1.7)+sin(p.y*1.7))*.5*(ns(p*.2)*.6+.4);
   return col*(1.+weave*.028*(1.-inkOf(col)*.7));}
  void main(){vec2 p=v*C;vec3 col;
   if(style>2.5)col=oil(p);
   else if(style>.5&&style<1.5)col=pencil(p);
   else{vec2 px=v*S;vec2 w=(vec2(ns(px*.045),ns(px*.045+31.))-.5)*7./S+(vec2(ns(px*.25),ns(px*.25+11.))-.5)*3./S;
    vec2 e=2.6/S;vec3 c=texture2D(T,v+w).rgb,l=texture2D(T,v+w-vec2(e.x,0)).rgb,r=texture2D(T,v+w+vec2(e.x,0)).rgb,u=texture2D(T,v+w+vec2(0,e.y)).rgb,d=texture2D(T,v+w-vec2(0,e.y)).rgb;
    vec3 m=(c*2.+l+r+u+d)/6.;float grain=ns(px*.55)*.6+ns(px*.23+5.)*.4;float ink=inkOf(m);
    col=mix(m,B,.14);col=mix(col,B,ink*smoothstep(.45,.8,fb(px*.011))*.34);col*=1.+(grain-.5)*.17*ink;
    col*=1.+(ns(px*.31)-.5)*.045;
    if(style>1.5){float y=dot(col,vec3(.3,.59,.11));col=vec3(y)*vec3(1.,.985,.95);}}
   gl_FragColor=vec4(col,1.);}`);
  this.t=tex();k.cv.addEventListener('webglcontextlost',()=>{this.k=null})},
 draw(dst,src,bg){if(!this.k||this.k.g.isContextLost())this.init();if(!this.k){dst.drawImage(src,0,0,G.w,G.h);return}
  const{g,cv}=this.k,s=Math.min(G.dpr,G.low?.9:1.35),W=Math.round(G.w*s),H=Math.round(G.h*s);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  g.viewport(0,0,W,H);const q=this.p;g.useProgram(q.P);g.bindTexture(g.TEXTURE_2D,this.t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  g.uniform1i(q.u.T,0);g.uniform2f(q.u.S,W,H);g.uniform2f(q.u.C,G.w,G.h);g.uniform3fv(q.u.B,rgb(bg));g.uniform1f(q.u.style,{water:0,crayon:1,sumi:2,oil:3}[G.cfg.style]||0);g.drawArrays(g.TRIANGLE_STRIP,0,4);dst.drawImage(cv,0,0,G.w,G.h)}
};
