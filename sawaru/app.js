/* 進行・指の入力・設定 */
(()=>{
const $=s=>document.querySelector(s),cv=$('#cv'),ctx=cv.getContext('2d',{alpha:false}),snap=document.createElement('canvas'),Q=new URLSearchParams(location.search);
const ORDER=['nijimi','kotoba','katachi','sumi','gen','puni','hikari','haeru','tile'],GEST={nijimi:'おすとにじむ。なぞると筆。長おしで水',kotoba:'おすと音のことば。なぞると文字がつづく',katachi:'おすと図形。なぞるとリボン',sumi:'おすと墨がひろがる。なぞるとまざる',gen:'おすと玉が落ちる。なぞると弦がひびく',puni:'おすとふえる。なぞるとついてくる',hikari:'おすと散る。はなすと形にあつまる',haeru:'おすと花がさく。なぞるとつるがのびる',tile:'おすと波になって柄が変わる'};
const off=document.createElement('canvas'),octx=off.getContext('2d',{alpha:false});
const LS='sawaru-2',DEF={...G.cfg};
try{Object.assign(G.cfg,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
if(!WORLDS[G.cfg.world])G.cfg.world='auto';if(!PAL_NAMES[G.cfg.pal])G.cfg.pal='auto';
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(G.cfg))}catch(e){}};
let cur='kotoba',wAge=0,last=0,trans=null,loops=[],ghosts=[],idleT=0,nextIdle=0,wasRun=false,slowN=0,frames=0,errN=0,ema=.0167,lvT=0,gid=-1;
G.look={x:0,y:0};G.started=false;G.world=WORLDS.kotoba;

const mv=()=>({auto:G.quiet()?.55:1,slow:.6,mid:1,fast:1.5})[G.cfg.nori],bpm=()=>({auto:G.world.bpm,slow:70,mid:96,fast:130})[G.cfg.nori];
function size(){
  const w=innerWidth,h=innerHeight,first=!G.w,ch=Math.abs(w-G.w)>2||Math.abs(h-G.h)>2;if(!ch&&!first)return;
  G.w=w;G.h=h;G.dpr=Math.min(devicePixelRatio||1,G.low?1.25:2);setU();resizeCanvas();G.look={x:w/2,y:h/2};
  G.world.init();if(cur==='kotoba'&&!G.started)G.world.title();
}
function resizeCanvas(){cv.width=Math.round(G.w*G.dpr);cv.height=Math.round(G.h*G.dpr)}
function setU(){G.U=clamp(Math.min(G.w,G.h),300,760)*({s:.7,m:1,l:1.4})[G.cfg.size]}
function go(k,x=G.w/2,y=G.h/2,quiet){
  if(!WORLDS[k])return;snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);trans={x,y,t:0};
  for(const p of G.pointers.values())if(p.held)S.swellOff(0);G.pointers.clear();ghosts=[];
  cur=k;G.world=WORLDS[k];G.floods.length=0;if(G.cfg.pal==='auto')G.vi=0;G.world.init();wAge=0;S.tempo(bpm(),G.world.key);if(!quiet)toast(G.world.name,GEST[k]);mark();
}
const nextWorld=()=>ORDER[mod(ORDER.indexOf(cur)+1,ORDER.length)];

/* ---- 指。本物も「くりかえし」も同じ道を通る ---- */
function down(id,x,y,ghost){
  const p={id,x,y,px:x,py:y,x0:x,y0:y,vx:0,vy:0,sp:0,age:0,dist:0,charge:0,held:false,ghost,d:{},acc:0,tm:performance.now(),rec:ghost?null:[[0,x/G.w,y/G.h]],b0:G.beat};
  G.pointers.set(id,p);G.look={x,y};G.energy=Math.min(1,G.energy+(ghost?.02:.075));G.world.down(p);if(!G.world.silentTap)S.note(x,y,{vel:ghost?.34:G.quiet()?.42:.55});return p;
}
function move(id,x,y){
  const p=G.pointers.get(id);if(!p)return;const n=performance.now(),dt=Math.max(.004,(n-p.tm)/1000),dx=x-p.x,dy=y-p.y,L=Math.hypot(dx,dy);if(L<.5)return;
  p.px=p.x;p.py=p.y;p.x=x;p.y=y;p.tm=n;p.dist+=L;const k=.45;p.vx+=(clamp(dx/dt,-3500,3500)-p.vx)*k;p.vy+=(clamp(dy/dt,-3500,3500)-p.vy)*k;p.sp=Math.hypot(p.vx,p.vy);G.look={x,y};
  if(p.rec&&p.rec.length<400)p.rec.push([p.age,x/G.w,y/G.h]);if(p.held)return;G.world.move(p);
  p.acc+=L;const st=G.U*.17;if(p.acc>st*(G.quiet()?3.5:1)&&!G.world.silentTap&&p.dist>20){p.acc=0;G.energy=Math.min(1,G.energy+.012);S.note(x,y,{vel:(p.ghost?.14:.24)+Math.min(p.sp,2000)/2000*.14})}
}
function up(id,cancel){
  const p=G.pointers.get(id);if(!p)return;G.pointers.delete(id);G.world.up(p);if(p.held)S.swellOff(.3+p.charge,p.x,p.y);
  if(p.rec&&!p.held&&!cancel&&G.cfg.loop!=='none'){loops.push({next:Math.round(p.b0*4)/4+8,pts:p.rec,left:G.cfg.loop==='few'?2:1e9});if(loops.length>10)loops.shift()}
}
const real=()=>{for(const p of G.pointers.values())if(!p.ghost)return true;return false};
function start(x,y){
  if(G.started)return;G.started=true;document.body.classList.add('on');$('#hint').hidden=true;$('#ui').hidden=false;
  wAge=0;S.tempo(bpm(),G.world.key);if(!G.quiet())toast(G.world.name,GEST[cur]);mark()
}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!$('#sheet').hidden&&innerWidth<700&&e.clientY>innerHeight)return;S.resume();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  idleT=0;for(const g of ghosts)if(g.idle&&g.p)up(g.p.id);ghosts=ghosts.filter(g=>!g.idle);start(e.clientX,e.clientY);down(e.pointerId,e.clientX,e.clientY)});
cv.addEventListener('pointermove',e=>{if(!G.pointers.has(e.pointerId)){if(e.pointerType==='mouse')G.look={x:e.clientX,y:e.clientY};return}const l=e.getCoalescedEvents?e.getCoalescedEvents():[e];const a=l.length>4?[l[l.length>>1],l[l.length-1]]:l.length?[l[l.length-1]]:[e];for(const q of a)move(e.pointerId,q.clientX,q.clientY)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{S.resume();up(e.pointerId,n!=='pointerup')});
for(const n of['touchstart','touchmove'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
addEventListener('touchend',()=>S.resume(),{passive:true});
for(const n of['contextmenu','gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const id of[...G.pointers.keys()])up(id,true);S.wind(0);S.suspend()}else if(G.started)S.resume();last=0});
addEventListener('resize',size);

/* 休んでいるとき、画面がひとりで遊ぶ */
function idlePlay(){
  const x=rnd(.15,.85),y=rnd(.15,.75),r=Math.random();let pts;
  if(r<.6)pts=[[0,x,y]];else{pts=[];const a=rnd(TAU),n=26,L=rnd(.35,.6),b=rnd(-2.4,2.4);let X=x,Y=y,q=a;for(let i=0;i<n;i++){pts.push([i*.032,X,Y]);X=clamp(X+Math.cos(q)*L/n*1.3,.04,.96);Y=clamp(Y+Math.sin(q)*L/n*G.w/G.h*1.3,.06,.86);q+=b/n}}
  ghosts.push({pts,t:0,i:0,p:null,idle:1});
}
function stepGhosts(dt){
  if(G.started)for(const l of loops){if(G.beat>=l.next){l.next+=8;while(l.next<G.beat)l.next+=8;if(l.left-->0&&ghosts.length<8)ghosts.push({pts:l.pts,t:0,i:0,p:null})}}
  loops=loops.filter(l=>l.left>0);
  for(const g of ghosts){g.t+=dt;if(!g.p){const q=g.pts[0];g.p=down(gid--,q[1]*G.w,q[2]*G.h,true);g.i=1}
    while(g.i<g.pts.length&&g.pts[g.i][0]<=g.t){const q=g.pts[g.i++];move(g.p.id,q[1]*G.w,q[2]*G.h)}
    if(g.i>=g.pts.length&&g.t>g.pts[g.pts.length-1][0]+.06){up(g.p.id);g.end=1}}
  ghosts=ghosts.filter(g=>!g.end);
}
function frame(now){
  if(!G.manual)requestAnimationFrame(frame);const raw=last?(now-last)/1000:1/60;last=now;try{tick(clamp(raw,.001,1/30));errN=0}catch(e){console.error(e);trans=null;G.pointers.clear();ghosts=[];if(++errN<4)try{G.world.init()}catch(_){}else if(errN===4){G.cfg.style='flat';if(cur==='nijimi')go('katachi');mark()}}
  /* コマの間隔がのびてきたら、線の数と細かさを一段ずつ下げる */
  if(raw<.25){ema+=(raw-ema)*.03;if(ema>.024&&now-lvT>2500&&Strokes.k&&Strokes.lv<2){Strokes.lv++;lvT=now;ema=.0167}}
  if(++frames>90&&!G.low&&raw<.25){slowN=raw>.027?slowN+1:Math.max(0,slowN-1);if(slowN>80){G.low=true;G.dpr=Math.min(devicePixelRatio||1,1.25);resizeCanvas();trans=null;if(cur==='nijimi')G.world.init()}}
}
function tick(dt){
  const run=S.running();if(run&&!wasRun)S.sync();wasRun=run;const c=run?S.clock():null;G.beat=c!==null&&c>=G.beat-.5?c:G.beat+dt*bpm()/60;G.pulse=Math.exp(-mod(G.beat,1)*5);
  const m=dt*mv();G.t+=m;G.energy*=Math.exp(-dt*.09);wAge+=dt;idleT+=dt;if(real())idleT=0;
  let sp=0;for(const p of G.pointers.values()){p.age+=dt;if(performance.now()-p.tm>70){p.vx*=.7;p.vy*=.7;p.sp*=.7}sp=Math.max(sp,p.dist>20&&!p.held?p.sp:0);if(!p.held&&!p.ghost&&p.age>.42&&p.dist<14){p.held=true;G.world.hold(p);S.swellOn(p.x,p.y)}if(p.held)p.charge=clamp((p.age-.42)/2)}
  S.wind(sp);stepGhosts(dt);
  if(G.started&&G.cfg.idle&&idleT>7&&G.beat>nextIdle){nextIdle=Math.floor(G.beat)+(G.world.rest||pick([1,2,2,3]));idlePlay()}
  if(G.started&&G.cfg.world==='auto'&&!Q.get('w')&&wAge>50&&idleT>1.4&&$('#sheet').hidden)go(nextWorld(),G.look.x,G.look.y);
  G.stepFlood(m);G.world.update(Math.min(m,.05));
  const pen=G.cfg.style==='crayon'||G.cfg.style==='oil';if(!pen&&Strokes.k)Strokes.free();
  /* もとの絵は、仕上げに使うぶんだけの細かさにする（端末への負担が大きいところ） */
  const os=pen?1:Math.min(G.dpr,1.35),ow=Math.round(G.w*os),oh=Math.round(G.h*os);
  const paint=G.cfg.style!=='flat'&&(cur!=='nijimi'||G.cfg.style==='crayon'||G.cfg.style==='oil'),dc=paint?octx:ctx,ds=paint?os:G.dpr;if(paint&&(off.width!==ow||off.height!==oh)){off.width=ow;off.height=oh}dc.setTransform(ds,0,0,ds,0,0);dc.globalAlpha=1;G.world.draw(dc);
  ctx.setTransform(G.dpr,0,0,G.dpr,0,0);ctx.globalAlpha=1;if(paint)Paint.draw(ctx,off,G.V().bg,cur==='nijimi'&&!G.world.live.length&&!G.world.water?'n'+G.V().bg+G.world.gen:'');
  if(trans){trans.t+=dt/.85;if(trans.t>=1){trans=null;snap.width=snap.height=1}else{const o=trans,R=Math.hypot(Math.max(o.x,G.w-o.x),Math.max(o.y,G.h-o.y))*E.io(o.t);ctx.save();ctx.beginPath();ctx.rect(0,0,G.w,G.h);ctx.arc(o.x,o.y,R,0,TAU,true);ctx.clip('evenodd');ctx.drawImage(snap,0,0,G.w,G.h);ctx.restore()}}
  for(const g of ghosts)if(g.p&&!g.idle&&!g.end){const a=g.p;ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.35)';circ(ctx,a.x,a.y,20);ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke()}
}

/* ---- 設定 ---- */
let tt=0;function toast(a,b){if(G.quiet())b='';$('#toast b').textContent=a;$('#toast span').textContent=b||'';$('#toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('show'),b&&b.length>24?5200:3400)}
const W=$('#worlds');W.innerHTML=[['auto','おまかせ','つぎつぎ変わる'],...ORDER.map(k=>[k,WORLDS[k].name,WORLDS[k].mood])].map(([k,n,m])=>`<button data-w="${k}">${k==='auto'?`<i class="mix">${['katachi','sumi','hikari','haeru'].map(t=>`<img src="thumb/${t}.webp" alt="">`).join('')}</i>`:`<img src="thumb/${k}.webp?v=4" alt="">`}<b>${n}</b><small>${m}</small></button>`).join('');
$('#pals').innerHTML=Object.keys(PAL_NAMES).map(k=>`<button data-v="${k}"><i>${k==='auto'?'<u style="background:conic-gradient(#E5322D 0 20%,#FFC21A 0 40%,#17A673 0 60%,#1747C9 0 80%,#FF8FB8 0)"></u>':[PALETTES[k][0].bg,...PALETTES[k][0].c.slice(0,3)].map(c=>`<u style="background:${c}"></u>`).join('')}</i>${PAL_NAMES[k]}</button>`).join('');
function theme(){document.body.classList.toggle('quiet',G.quiet())}
const PRESET={quiet:{style:'water',amount:'few',world:'nijimi',pal:'auto',nori:'auto',back:false,bg:false,loop:'none',idle:false},lively:{style:'flat',amount:'mid',world:'auto',pal:'auto',nori:'auto',back:true,bg:true,loop:'few',idle:true}};
function mark(){theme();
  W.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.w===G.cfg.world);b.classList.toggle('now',G.cfg.world==='auto'&&b.dataset.w===cur&&G.started)});
  document.querySelectorAll('[data-k]').forEach(g=>{const k=g.dataset.k;if(g.dataset.t!==undefined)g.setAttribute('aria-pressed',G.cfg[k]);else g.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===G.cfg[k]))});
}
W.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Q.delete('w');G.cfg.world=b.dataset.w;save();if(b.dataset.w!=='auto')go(b.dataset.w);else{wAge=0;toast('おまかせ','世界がつぎつぎ変わります')}mark()});
document.querySelectorAll('[data-k]').forEach(g=>g.addEventListener('click',e=>{const k=g.dataset.k;
  if(k==='mood'){const b=e.target.closest('[data-v]');if(!b)return;Object.assign(G.cfg,PRESET[b.dataset.v],{mood:b.dataset.v});loops=[];ghosts=[];Q.delete('w');G.vi=0;S.mute();save();go(G.cfg.world==='auto'?'kotoba':G.cfg.world,G.w/2,G.h/2,true);return}
  if(g.dataset.t!==undefined)G.cfg[k]=!G.cfg[k];else{const b=e.target.closest('[data-v]');if(!b)return;G.cfg[k]=b.dataset.v}
  if(k==='size'||k==='amount'){setU();G.world.init()}if(k==='style'&&cur!=='nijimi')G.world.first=1;if(k==='pal'){G.vi=0;G.floods.length=0;if(cur==='sumi'||cur==='hikari')G.world.first=1;if(cur==='nijimi'||cur==='puni')G.world.init()}if(k==='nori')S.tempo(bpm(),G.world.key);if(k==='sound')S.mute();if(k==='loop')loops=[];if(k==='voice')[4,7,9].forEach((d,i)=>S.note(G.w/2,0,{deg:d,delay:i*.13}));save();mark()}));
const sheet=o=>{$('#sheet').hidden=!o;$('#open').setAttribute('aria-expanded',o);document.body.classList.toggle('sheet',o);if(o)$('#close').focus({preventScroll:true})};
$('#open').onclick=()=>{S.resume();sheet($('#sheet').hidden)};$('#close').onclick=()=>sheet(false);addEventListener('keydown',e=>{if(e.key==='Escape')sheet(false)});
$('#next').onclick=()=>{S.resume();const k=nextWorld();if(G.cfg.world!=='auto'){G.cfg.world=k;save()}Q.delete('w');go(k,40,G.h-40)};
$('#reset').onclick=()=>{Object.assign(G.cfg,DEF);save();setU();S.mute();loops=[];ghosts=[];go(G.cfg.world,G.w/2,G.h/2,true);toast('はじめの設定にもどしました')};
$('#photo').onclick=()=>cv.toBlob(async b=>{const f=new File([b],'sawaru.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sawaru.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png');
$('#hideui').onclick=()=>{sheet(false);document.body.classList.add('bare');toast('ボタンをかくしました','右下のすみを2秒おすと、もどります')};
let cn=0;cv.addEventListener('pointerdown',e=>{clearTimeout(cn);if(document.body.classList.contains('bare')&&e.clientX>innerWidth-90&&e.clientY>innerHeight-90)cn=setTimeout(()=>{document.body.classList.remove('bare');toast('ボタンを出しました')},2000)});
cv.addEventListener('pointerup',()=>clearTimeout(cn));

if(G.cfg.world!=='auto'){cur=G.cfg.world}if(Q.get('w')&&WORLDS[Q.get('w')])cur=Q.get('w');if(G.cfg.world==='auto'&&!Q.get('w'))cur='kotoba';G.world=WORLDS[cur];
mark();const boot=()=>{size();document.body.classList.add('ready');if(!Q.has('manual'))requestAnimationFrame(frame);else G.manual=true};
Promise.race([document.fonts?document.fonts.load('200px Dela','さわると、おどる。ぽん'):Promise.resolve(),new Promise(r=>setTimeout(r,2500))]).then(boot,boot);
window.__G={G,S,WORLDS,go,tick,down,move,up,start,ghosts:()=>ghosts.length,loops:()=>loops.length,cur:()=>cur};
})();
