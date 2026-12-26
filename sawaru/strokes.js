/* 色えんぴつと油絵。もとの絵に模様をかぶせるのではなく、
   もとの絵の色を見ながら、線や筆を一本ずつ紙に置いて描く。
   一本の長さは「同じ色が続くところまで」。だから形のふちは、線の端でできる */
const Strokes={k:null,off:false,lv:0,
 init(){
  const k=this.k=glkit();if(!k)return;const{g,prog,tex}=k;
  if(!g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS)){this.off=true;return}
  const HEAD=`precision highp float;precision highp int;`;
  const VS=`${HEAD}attribute vec2 a;attribute vec2 o;attribute vec4 r;
  uniform sampler2D T;uniform vec2 C;uniform vec3 B;uniform float U,layer;
  varying vec2 q;varying vec4 R;varying vec3 col;varying vec3 dim;varying float amt;
  ${NOISE_GLSL}
  vec3 at(vec2 p){return texture2D(T,clamp(p/C,.001,.999)).rgb;}
  float val(vec3 c){return dot(c,vec3(.55,.75,-.45))+distance(c,B)*.8;}
  vec2 grad(vec2 p,float e){return vec2(val(at(p+vec2(e,0.)))-val(at(p-vec2(e,0.))),val(at(p+vec2(0.,e)))-val(at(p-vec2(0.,e))));}
  /* 同じ色が続く長さ */
  float reach(vec2 p,vec2 d,float L,vec3 c,float th){float ok=1.,l=0.;for(int i=1;i<=9;i++){float s=L*float(i)/9.;vec2 z=p+d*s;ok*=step(distance(at(z),c),th);l=mix(l,s,ok);}return l;}
  void hide(){gl_Position=vec4(2.,2.,0.,1.);q=vec2(0.);R=r;col=vec3(1.);dim=vec3(1.);amt=0.;}
  void put(vec2 p,vec2 d,float l0,float l1,float w,float bend){
   vec2 n=vec2(-d.y,d.x);float half_=(l0+l1)*.5;vec2 m=p+d*(l1-l0)*.5;float W=w+abs(bend)+1.;
   vec2 z=m+d*a.x*(half_+1.)+n*a.y*W;q=vec2(a.x*(half_+1.),a.y*W);dim=vec3(half_,w,bend);R=r;
   gl_Position=vec4(z.x/C.x*2.-1.,1.-z.y/C.y*2.,0.,1.);}
  `;
  const COMMON='varying vec2 q;varying vec4 R;varying vec3 col;varying vec3 dim;varying float amt;';
  this.pen=prog(VS+`void main(){vec2 p=o;vec3 c=at(p);float ink=distance(c,B);
   if(ink<.09){hide();return;}
   col=c;
   if(layer<1.5){
    /* ぬる線。手首の動きに合わせて、色ごと・場所ごとに少し向きが変わる */
    float an=-.92+.38*sin(dot(c,vec3(5.,-4.,3.)))+(ns(p/U*.012)-.5)*.5+(r.x-.5)*.2;if(layer>.5)an+=.42;
    vec2 d=vec2(cos(an),sin(an));float L=(layer<.5?30.:22.)*U*(.55+.75*r.y);
    float l0=reach(p,-d,L,c,.13),l1=reach(p,d,L,c,.13);
    /* はみ出したり、届かなかったり */
    l0+=(r.z*r.z*r.z*5.-1.3)*U;l1+=(r.w*r.w*r.w*5.-1.3)*U;if(l0+l1<2.*U){l0=l1=1.6*U;}
    amt=(layer<.5?.25:.15)*(.55+.75*r.x)*(.75+.5*ns(p/U*.03+7.));
    put(p,d,l0,l1,(layer<.5?1.5:1.15)*U*(.8+.5*r.y),(r.w-.5)*.09*(l0+l1));
   }else{
    /* 形をなぞる線。ふちの近くだけ */
    vec2 g=grad(p,2.6*U);if(length(g)<.16){hide();return;}
    vec2 n=normalize(g),d=vec2(-n.y,n.x);float s=r.z<.5?-1.:1.;d*=s;
    float an=(r.x-.5)*.22;d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;
    float L=11.*U*(.6+.8*r.y);float l0=reach(p,-d,L,c,.2),l1=reach(p,d,L,c,.2);
    amt=.21*(.5+.8*r.w);put(p,d,l0+1.*U,l1+1.*U,1.05*U,0.);
   }}`,
  `${HEAD}${COMMON}uniform vec3 B;uniform vec2 C,S;uniform float U,mul;${NOISE_GLSL}
  void main(){float t=q.x/max(dim.x,.5);float at_=abs(t);if(at_>1.06)discard;
   float y=q.y-dim.z*(1.-t*t)*.5;
   vec2 px=gl_FragCoord.xy/S.x*C.x/U;
   float press=(1.-smoothstep(.55,1.05,at_)*.75)*(.8+.4*ns(vec2(q.x*.09/U,R.y*90.)));
   float w=dim.y*(.7+.45*press);float body=1.-smoothstep(w*.35,w+.35,abs(y));
   /* 紙のでこぼこの山にだけ、芯がのる */
   float tooth=ns(px*1.25)*.55+ns(px*.62+13.)*.45;
   float k=body*press*(.3+.95*smoothstep(.62-.4*press,.95-.3*press,tooth+.18*body));
   k=clamp(k*amt,0.,1.);
   if(mul>.5){vec3 ra=clamp(col/B,.06,1.);float mn=min(ra.r,min(ra.g,ra.b));ra=mix(ra,clamp((ra-mn*.18)/(1.-mn*.18),.05,1.),.3);gl_FragColor=vec4(pow(ra,vec3(k*1.25)),1.);}
   else gl_FragColor=vec4(col,min(1.,k*1.5));}`);
  this.oil=prog(VS+`void main(){vec2 p=o;vec3 c=at(p);float e=(layer<.5?15.:layer<1.5?9.:4.)*U;vec2 g=grad(p,e);float ed=length(g);
   float ink=distance(c,B);
   if(layer>1.5){float z=5.*U;float v=max(max(distance(at(p+vec2(z,0.)),c),distance(at(p-vec2(z,0.)),c)),max(distance(at(p+vec2(0.,z)),c),distance(at(p-vec2(0.,z)),c)));if(v<.1){hide();return;}}
   else if(layer>.5&&ink<.05&&ed<.08&&r.z>.35){hide();return;}
   /* 筆は形にそって動く。広いところは、ゆるい流れにそう */
   float fl=(ns(p/U*.0065+3.)-.5)*3.4+.5;vec2 d=vec2(cos(fl),sin(fl));
   vec2 tg=ed>.001?vec2(-g.y,g.x)/ed:d;if(dot(tg,d)<0.)tg=-tg;d=normalize(mix(d,tg,smoothstep(.08,.3,ed))+vec2(1e-4));
   float an=(r.x-.5)*(layer>1.5?.15:.45);d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;
   float L=(layer<.5?46.:layer<1.5?27.:11.)*U*(.6+.7*r.y),w=(layer<.5?13.:layer<1.5?6.6:2.5)*U*(.75+.5*r.w);
   vec2 n=vec2(-d.y,d.x);
   if(layer<1.5){w=min(w,1.5*U+min(reach(p,n,w,c,.11),reach(p,-n,w,c,.11)));}
   float l0=reach(p,-d,L,c,.11)+1.2*U,l1=reach(p,d,L,c,.11)+1.2*U;
   /* となりあう筆で、色がほんの少しちがう */
   float big=ns(p/U*.011+21.)-.5;float amp=ink<.05?.35:1.;
   c*=1.+(big*.2+(r.z-.5)*.13)*amp*(ink<.05?.5:1.);c+=vec3(.035,.004,-.04)*(r.x-.5+big)*1.5*amp;
   col=clamp(c,0.,1.);amt=ink<.05?.4:1.;put(p,d,l0,l1,w,(r.w-.5)*.07*(l0+l1));}`,
  `${HEAD}${COMMON}uniform float U;${NOISE_GLSL}
  void main(){float t=q.x/dim.x,s=(q.y-dim.z*(1.-t*t)*.5)/dim.y;
   float br=ns(vec2(q.x*.035/U+R.x*40.,s*4.5+R.y*60.))*.6+ns(vec2(q.x*.06/U+R.z*40.,s*11.+R.w*60.))*.4;
   float r=dim.y/max(dim.x,1.);
   /* 描きはじめは丸く、終わりはかすれる */
   float st=(t+1.)/max(r,.05);float cap=st<1.?sqrt(max(0.,1.-(1.-st)*(1.-st))):1.;
   if(abs(s)>cap*(.86+.2*(br-.5))||t>1.-(.1+.75*br)*min(r*1.6,.6))discard;
   float ridge=smoothstep(.45,.9,abs(s))*.16;
   float h=.45+(br-.5)*.42+ridge+smoothstep(.4,1.,t)*.1;
   gl_FragColor=vec4(clamp(col*(1.+(br-.5)*.1),0.,1.),.5+(h-.5)*amt);}`);
  this.light=prog('attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}',
  `${HEAD}varying vec2 v;uniform sampler2D T;uniform vec2 S;uniform float px;
  void main(){vec2 e=px/S;vec4 c=texture2D(T,v);vec3 m=(c.rgb*2.+texture2D(T,v+vec2(e.x,0.)*.6).rgb+texture2D(T,v+vec2(0.,e.y)*.6).rgb)/4.;
   float dx=texture2D(T,v+vec2(e.x,0.)).a-texture2D(T,v-vec2(e.x,0.)).a,dy=texture2D(T,v+vec2(0.,e.y)).a-texture2D(T,v-vec2(0.,e.y)).a;
   float l=dx*.6-dy*.8;m*=1.+clamp(l,-.35,.35)*.42;m+=pow(max(0.,l),2.)*.22;gl_FragColor=vec4(m,1.);}`);
  this.src=tex();this.ft=tex();this.fb=g.createFramebuffer();
  this.quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  this.sets={};this.key='';
  this.idx=g.createBuffer();const I=new Uint16Array(16383*6);for(let i=0;i<16383;i++)I.set([0,1,2,2,1,3].map(v=>v+i*4),i*6);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.idx);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);
 },
 /* 線を置く場所。少しずつずらし、順番もまぜる */
 seeds(sp){const{g}=this.k,P=[];for(let y=-sp/2;y<G.h+sp;y+=sp)for(let x=-sp/2;x<G.w+sp;x+=sp)P.push([x+rnd(-.6,.6)*sp,y+rnd(-.6,.6)*sp]);
  for(let i=P.length-1;i>0;i--){const j=irnd(i+1);[P[i],P[j]]=[P[j],P[i]]}
  if(P.length>16383)P.length=16383;
  const F=new Float32Array(P.length*32);let n=0;for(const[x,y]of P){const r=[rnd(),rnd(),rnd(),rnd()];for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){F[n++]=a;F[n++]=b;F[n++]=x;F[n++]=y;for(const v of r)F[n++]=v}}
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,F,g.STATIC_DRAW);return{b,n:P.length*6}},
 pass(p,set,layer,bg){const{g}=this.k,u=p.u;g.uniform1f(u.layer,layer);g.bindBuffer(g.ARRAY_BUFFER,set.b);
  for(const[n,s,o]of[['a',2,0],['o',2,8],['r',4,16]]){const l=p.loc[n];g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,32,o)}g.drawElements(g.TRIANGLES,set.n,g.UNSIGNED_SHORT,0)},
 /* 使わない画風のぶんは返す */
 free(){if(this.k){glfree(this.k);this.k=null}},
 draw(dst,src,bg,still){
  if(this.k&&this.k.g.isContextLost()){this.k=null;this.lost=(this.lost||0)+1;this.lv=2}
  if(!this.k&&(this.lost||0)<3)this.init();if(!this.k||this.off)return false;
  const{g,cv}=this.k,oil=G.cfg.style==='oil',U=clamp(Math.min(G.w,G.h)/390,.95,1.7),lv=this.lv,s=Math.min(devicePixelRatio||1,(oil?[1.5,1.2,1]:[1.75,1.35,1])[lv]),W=Math.round(G.w*s),H=Math.round(G.h*s),key=[W,H,oil,lv].join();
  /* 手描きアニメのように、1秒に24こまで描く。軽くもなる */
  const now=performance.now(),calm=!G.pointers.size&&now-(this.touch||0)>4000;if(G.pointers.size)this.touch=now;
  /* 絵が止まっていれば、描き直さない */
  if(still&&this.key===key&&this.sk===still&&!G.pointers.size){dst.drawImage(cv,0,0,G.w,G.h);return true}
  if(this.key===key&&now-(this.last||0)<([38,48,62][lv])*(calm?2.4:1)){dst.drawImage(cv,0,0,G.w,G.h);return true}this.last=now;this.sk=still;
  for(const p of[this.pen,this.oil])if(!p.loc)p.loc={a:g.getAttribLocation(p.P,'a'),o:g.getAttribLocation(p.P,'o'),r:g.getAttribLocation(p.P,'r')};
  if(this.key!==key){this.key=key;cv.width=W;cv.height=H;for(const q of this.sets.l||[])g.deleteBuffer(q.b);const lo=[1,1.22,1.5][lv];
   this.sets.l=(oil?[13,9,4.6]:[5.8,8,5]).map(v=>this.seeds(v*U*lo));
   if(oil){g.bindTexture(g.TEXTURE_2D,this.ft);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,W,H,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.ft,0)}}
  g.bindTexture(g.TEXTURE_2D,this.src);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  g.bindFramebuffer(g.FRAMEBUFFER,oil?this.fb:null);g.viewport(0,0,W,H);const b=rgb(bg),p=oil?this.oil:this.pen,u=p.u,mul=lum(bg)>.8;
  g.clearColor(b[0],b[1],b[2],oil?.5:1);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(p.P);g.uniform1i(u.T,0);g.uniform2f(u.C,G.w,G.h);g.uniform3fv(u.B,b);g.uniform1f(u.U,U);if(u.S)g.uniform2f(u.S,W,H);if(u.mul)g.uniform1f(u.mul,mul?1:0);
  if(oil)g.disable(g.BLEND);else{g.enable(g.BLEND);if(mul)g.blendFunc(g.DST_COLOR,g.ZERO);else g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}
  this.sets.l.forEach((q,i)=>this.pass(p,q,i));
  if(oil){g.bindFramebuffer(g.FRAMEBUFFER,null);const q=this.light;g.useProgram(q.P);for(let i=0;i<3;i++)g.disableVertexAttribArray(i);g.bindBuffer(g.ARRAY_BUFFER,this.quad);const l=g.getAttribLocation(q.P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
   g.bindTexture(g.TEXTURE_2D,this.ft);g.uniform1i(q.u.T,0);g.uniform2f(q.u.S,W,H);g.uniform1f(q.u.px,s*.75);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
  dst.drawImage(cv,0,0,G.w,G.h);return true;
 }};
