/* さわると、おどる。 — 共通の道具と状態 */
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const irnd=n=>Math.floor(Math.random()*n), pick=a=>a[irnd(a.length)], mod=(n,m)=>((n%m)+m)%m;
const E={
  out:t=>1-Math.pow(1-clamp(t),3), expo:t=>t>=1?1:1-Math.pow(2,-10*clamp(t)), in:t=>clamp(t)**3,
  io:t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},
  back:t=>{t=clamp(t);const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  elastic:t=>{t=clamp(t);return t===0||t===1?t:Math.pow(2,-9*t)*Math.sin((t*8-.75)*TAU/3)+1}
};
const seg=(t,a,b)=>clamp((t-a)/(b-a));

/* 配色。bg=地の色、c=形の色5つ。変化形を4つずつ持ち、長おしで次へ進む */
const V=(bg,...c)=>({bg,c});
const PALETTES={
  vivid:[V('#FFC21A','#E5322D','#1747C9','#111111','#FFFFFF','#FF8FB8'),V('#1747C9','#FFC21A','#FF5A3C','#FFFFFF','#7FD6F2','#0A1B4D'),V('#F2452E','#FFE9D6','#141414','#FFC21A','#1B3FAE','#FF9FC0'),V('#FFFFFF','#E5322D','#1747C9','#FFC21A','#111111','#17A673')],
  soft:[V('#FFD6DE','#F0728F','#FFFFFF','#7EB8E8','#FFE08A','#8A6FC4'),V('#CDE9F7','#F58EA8','#FFFFFF','#4E93C9','#FFDF7E','#7CC7A2'),V('#FFF0B8','#F59A6B','#7CC7A2','#FFFFFF','#6FA8DC','#F0728F'),V('#D9D0F2','#8A6FC4','#FFFFFF','#F58EA8','#FFE08A','#5FA9C9')],
  wa:[V('#F3F1EA','#1F3A5F','#C8372D','#D9A02B','#4F7A5B','#2A2A2E'),V('#1F3A5F','#F3F1EA','#D9A02B','#E2614B','#8DB6C7','#0F1E33'),V('#B8322A','#F3F1EA','#1C1C20','#E0AE3F','#E8A59A','#5B1512'),V('#4F7A5B','#F3F1EA','#E0AE3F','#1D3326','#E58B77','#BFD3B4')],
  night:[V('#0B1026','#FFD166','#5CC8FF','#FF6B8B','#F4F1FF','#7C6BFF'),V('#1A0B2E','#FF9F68','#F56BD0','#6BE0FF','#FFF3D9','#8A5BFF'),V('#04211F','#7CF0B8','#FFE27A','#38BDF0','#F2FFF8','#FF8A6B'),V('#200A12','#FF7B54','#FFD56B','#FF4F81','#FFF1E6','#6FA8FF')],
  mono:[V('#FFFFFF','#111111','#8A8A8A','#111111','#C9C9C9','#444444'),V('#111111','#FFFFFF','#8A8A8A','#FFFFFF','#555555','#D5D5D5'),V('#D0D0D0','#111111','#FFFFFF','#6A6A6A','#111111','#FFFFFF'),V('#4A4A4A','#FFFFFF','#111111','#BBBBBB','#FFFFFF','#111111')]
};
Object.assign(PALETTES,{
  suisai:[V('#F6F2E8','#6E97C4','#D9838F','#E3B25C','#7FAE96','#9C8CC0')],
  umi:[V('#F2F4F1','#3F7FA8','#66B2B0','#8FA9D6','#2F5D7C','#B9CBA0')],
  mori:[V('#F5F2E4','#6F9A5E','#B7B45A','#4F8175','#C08A55','#93B48B')],
  yuyake:[V('#FAF0E4','#E58A63','#D46A7E','#EDB458','#8E78AE','#B5656B')],
  yoru:[V('#1D2436','#8FB6E8','#E7A0B4','#F0CF8A','#96CDB4','#BBA8E0')],
  sumiiro:[V('#F4F1EA','#3A3A40','#6D6D74','#2B3346','#8A8580','#55505A')]
});
const PAL_NAMES={auto:'おまかせ',umi:'うみ',mori:'もり',yuyake:'ゆうやけ',yoru:'よる',sumiiro:'すみ色',vivid:'あざやか',soft:'やさしい',wa:'和の色',mono:'白黒'};

const G={
  w:0,h:0,dpr:1,U:390,t:0,beat:0,pulse:0,energy:0,safeB:84,
  cfg:{mood:'quiet',style:'water',amount:'few',fade:true,world:'nijimi',pal:'auto',nori:'auto',size:'m',voice:'auto',sound:true,back:false,color:true,shape:true,bg:false,loop:'none',idle:false},
  quiet(){return G.cfg.mood==='quiet'}, amt(){return{few:.5,mid:1,many:1.5}[G.cfg.amount]},
  world:null,vi:0,ci:0,si:0,floods:[],pointers:new Map(),
  vars(){const p=G.cfg.pal;return p!=='auto'?PALETTES[p]:G.quiet()?PALETTES.suisai:G.world.pal},
  V(){const a=G.vars();return a[mod(G.vi,a.length)]},
  C(i){const c=G.V().c;return c[mod(i,c.length)]},
  nextC(){return G.cfg.color?++G.ci:0},
  nextS(n){if(!G.cfg.shape)return 0;G.si++;return mod(G.si,n)},
  /* 長おしのあと、指を中心に地の色が入れかわる */
  flood(x,y){ if(!G.cfg.bg)return; const from=G.floods.length?G.floods[G.floods.length-1].col:G.V().bg; G.vi++; G.floods.push({x,y,t:0,from,col:G.V().bg}); if(G.floods.length>3)G.floods.shift(); },
  drawBg(c){
    const f=G.floods; c.fillStyle=f.length?f[0].from:G.V().bg; c.fillRect(0,0,G.w,G.h);
    for(const o of f){const R=Math.hypot(Math.max(o.x,G.w-o.x),Math.max(o.y,G.h-o.y))*E.io(o.t/.85);c.fillStyle=o.col;c.beginPath();c.arc(o.x,o.y,Math.max(0,R),0,TAU);c.fill();}
  },
  stepFlood(dt){for(const o of G.floods)o.t+=dt;while(G.floods.length&&G.floods[0].t>.9)G.floods.shift()}
};
const lum=h=>{const n=parseInt(h.slice(1),16);return ((n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114)/255};
const rgb=h=>{const n=parseInt(h.slice(1),16);return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255]};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU)};
const WORLDS={};
