/* にじみ：紙に水彩。絵の具は「光の吸い込み量」として重ねるので、重ねた所は本当に混色する */
const NOISE_GLSL=`
float hs(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*ns(p)+.3*ns(p*2.13+7.1)+.15*ns(p*4.7+3.3);}`;
const glfree=k=>{const e=k&&k.g.getExtension('WEBGL_lose_context');if(e)e.loseContext()};
function glkit(){
  const cv=document.createElement('canvas'),g=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g||g.isContextLost())return null;
  const prog=(vs,fs)=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(P,o)}
    g.bindAttribLocation(P,0,'a');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))console.error(g.getProgramInfoLog(P));const u={},n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(P,i).name;u[k]=g.getUniformLocation(P,k)}return{P,u}};
  const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
  return{cv,g,prog,tex};
}
WORLDS.nijimi={name:'にじみ',mood:'水彩',inst:'water',bpm:66,key:60,groove:{still:1},rest:6,
 pal:[V('#F6F2E8','#6E97C4','#D9838F','#E3B25C','#7FAE96','#9C8CC0')],
 gen:0,
 init(){this.dirty=1;this.gen++;
  if(!this.k||this.k.g.isContextLost()){this.k=(this.lost||0)<3?glkit():null;if(this.k)this.build()}
  this.live=[];this.fadeT=0;this.water=null;this.fb=null;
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
  this.dry=fbo();this.wet=fbo();const me=this.k;me.cv.addEventListener('webglcontextlost',()=>{if(this.k===me){this.k=null;this.lost=(this.lost||0)+1}});
 },
 flat(x,b,u){if(b.t<0)return;const r=b.r*(.42+.58*E.out(u));x.fillStyle=b.col;x.globalAlpha=Math.min(.75,b.d*.55);
  for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,q=r*(1-k*.05)*(1+.09*Math.sin(a*5+b.sd+k)+.05*Math.sin(a*11+b.sd*3+k*2));x.lineTo(b.x+Math.cos(a)*q,b.y+Math.sin(a)*q)}x.globalAlpha=Math.min(.4,b.d*.28);x.fill()}x.globalAlpha=1},
 dark(){return lum(G.V().bg)<.45},
 pig(i){const c=rgb(G.C(i)),d=this.dark();return c.map(v=>-Math.log(clamp(d?1-v:v,.06,.97))*1.25)},
 blot(x,y,r,c,o={}){const b={x,y,r,col:G.C(c),c:this.pig(c),sd:rnd(100),d:o.d??.8,rim:o.rim??.85,soft:o.soft??.07,t:-(o.delay||0),dur:o.dur??2.6};this.live.push(b);if(this.live.length>90)this.settle(this.live.shift())},
 settle(b){this.dirty=1;this.gen++;if(this.k)this.bake(b,1);else this.flat(this.fx,b,1)},
 stamp(b,u){if(u<=0&&b.t<0)return;const{g}=this.k,q=this.pb;const e=E.out(u);g.useProgram(q.P);g.uniform2f(q.u.S,G.w,G.h);g.uniform4f(q.u.Q,b.x,b.y,b.r*(.42+.58*e),b.sd);g.uniform3fv(q.u.C,b.c);g.uniform4f(q.u.O,b.d*(.3+.7*E.out(u*3)),b.rim*e,b.soft,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 into(f){const{g}=this.k;g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,this.W,this.H)},
 bake(b,u){const{g}=this.k;this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ONE,g.ONE);this.stamp(b,u)},
 /* 水をたらす：まんなかの絵の具が押し流される */
 lift(x,y,r,amt){this.dirty=1;const{g}=this.k,q=this.pb;this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ZERO,g.ONE_MINUS_SRC_COLOR);g.useProgram(q.P);g.uniform2f(q.u.S,G.w,G.h);g.uniform4f(q.u.Q,x,y,r,this.water.sd);g.uniform3f(q.u.C,1,1,1);g.uniform4f(q.u.O,amt,0,.3,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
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
 fadeAll(){this.dirty=1;this.gen++;const{g,prog}=this.k;if(this.pfg!==g){this.pfg=g;this.pf=prog('attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}','precision mediump float;void main(){gl_FragColor=vec4(1./255.);}')}
  this.into(this.dry);g.enable(g.BLEND);g.blendEquation(g.FUNC_REVERSE_SUBTRACT);g.blendFunc(g.ONE,g.ONE);g.useProgram(this.pf.P);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 draw(c){
  /* 端末が描画の場所を取り上げたら、作り直す。3回続いたら簡単な描き方にする */
  if(this.k&&this.k.g.isContextLost()){this.k=null;this.lost=(this.lost||0)+1}
  if(!this.k&&!this.fb){this.init()}
  if(!this.k){G.drawBg(c);c.drawImage(this.fb,0,0,G.w,G.h);for(const b of this.live)this.flat(c,b,clamp(b.t/b.dur));return}const{g,cv}=this.k;
  /* 何も変わっていなければ、前の絵をそのまま使う */
  const ky=G.cfg.style+G.V().bg;if(!this.dirty&&!this.live.length&&this.ky===ky){c.drawImage(cv,0,0,G.w,G.h);return}this.dirty=0;this.ky=ky;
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
  void main(){vec2 p=v*C;vec3 col;
   {vec2 px=v*S;vec2 w=(vec2(ns(px*.045),ns(px*.045+31.))-.5)*7./S+(vec2(ns(px*.25),ns(px*.25+11.))-.5)*3./S;
    vec2 e=2.6/S;vec3 c=texture2D(T,v+w).rgb,l=texture2D(T,v+w-vec2(e.x,0)).rgb,r=texture2D(T,v+w+vec2(e.x,0)).rgb,u=texture2D(T,v+w+vec2(0,e.y)).rgb,d=texture2D(T,v+w-vec2(0,e.y)).rgb;
    vec3 m=(c*2.+l+r+u+d)/6.;float grain=ns(px*.55)*.6+ns(px*.23+5.)*.4;float ink=inkOf(m);
    col=mix(m,B,.14);col=mix(col,B,ink*smoothstep(.45,.8,fb(px*.011))*.34);col*=1.+(grain-.5)*.17*ink;
    col*=1.+(ns(px*.31)-.5)*.045;
    if(style>1.5&&style<2.5){float y=dot(col,vec3(.3,.59,.11));col=vec3(y)*vec3(1.,.985,.95);}}
   gl_FragColor=vec4(col,1.);}`);
  this.t=tex()},
 draw(dst,src,bg,still){if(this.k&&this.k.g.isContextLost()){this.k=null;this.lost=(this.lost||0)+1}if((G.cfg.style==='crayon'||G.cfg.style==='oil')&&Strokes.draw(dst,src,bg,still))return;if(!this.k&&(this.lost||0)<3)this.init();if(!this.k){dst.drawImage(src,0,0,G.w,G.h);return}
  const{g,cv}=this.k,s=Math.min(G.dpr,G.low?.9:1.35),W=Math.round(G.w*s),H=Math.round(G.h*s);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  g.viewport(0,0,W,H);const q=this.p;g.useProgram(q.P);g.bindTexture(g.TEXTURE_2D,this.t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  g.uniform1i(q.u.T,0);g.uniform2f(q.u.S,W,H);g.uniform2f(q.u.C,G.w,G.h);g.uniform3fv(q.u.B,rgb(bg));g.uniform1f(q.u.style,{water:0,crayon:1,sumi:2,oil:3}[G.cfg.style]||0);g.drawArrays(g.TRIANGLE_STRIP,0,4);dst.drawImage(cv,0,0,G.w,G.h)}
};
