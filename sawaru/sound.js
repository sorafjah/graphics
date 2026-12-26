/* 音。録音は使わず、すべてその場で合成する */
const S=(()=>{
  let ac=null,master,wet,whoosh,wg,t0=0,b0=0,bpm=96,timer=0,nextStep=0,live=0,lastN=0;
  const ks=new Map(), PENTA=[0,2,4,7,9];
  const PROG=[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,16]];
  let key=57;
  const f=m=>440*Math.pow(2,(m-69)/12);
  function init(){
    if(ac)return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    ac=new AC({latencyHint:'interactive'});
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;
    master=ac.createGain();master.gain.value=level();master.connect(comp);comp.connect(ac.destination);
    const conv=ac.createConvolver(),n=Math.floor(ac.sampleRate*2.2),b=ac.createBuffer(2,n,ac.sampleRate);
    for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const q=i/n;l+=((Math.random()*2-1)-l)*(.75-.6*q);d[i]=l*Math.pow(1-q,3.2)}}
    conv.buffer=b;wet=ac.createGain();wet.gain.value=.5;wet.connect(conv);conv.connect(master);
    const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    S.noise=nb;whoosh=ac.createBiquadFilter();whoosh.type='bandpass';whoosh.Q.value=1.4;whoosh.frequency.value=600;wg=ac.createGain();wg.gain.value=0;
    const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;ns.connect(whoosh);whoosh.connect(wg);wg.connect(master);wg.connect(wet);ns.start();
    t0=ac.currentTime;b0=G.beat;nextStep=Math.ceil(b0*4);timer=setInterval(seq,30);
  }
  const level=()=>G.cfg.sound?(G.quiet()?.34:.85):0;
  const resume=()=>{init();if(ac&&ac.state!=='running')ac.resume().catch(()=>{})};
  const running=()=>ac&&ac.state==='running';
  function clock(){return running()?b0+(ac.currentTime-t0)*bpm/60:null}
  function tempo(n,k){ if(ac){b0=b0+(ac.currentTime-t0)*bpm/60;t0=ac.currentTime} bpm=n; if(k)key=k }
  const sync=()=>{if(ac){t0=ac.currentTime;b0=G.beat}};
  function out(vel,pan,send,t){
    const g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;g.gain.value=vel;
    if(p){p.pan.value=clamp(pan,-1,1)*.7;g.connect(p);p.connect(master);const s=ac.createGain();s.gain.value=send;p.connect(s);s.connect(wet)}else{g.connect(master);g.connect(wet)}
    return g;
  }
  function osc(type,fr,t,dur,peak,dest,atk=.003,fr2){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(fr2)o.frequency.exponentialRampToValueAtTime(fr2,t+dur*.6);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02);live++;o.onended=()=>{live=Math.max(0,live-1);g.disconnect()};return o;
  }
  function nz(t,dur,peak,fr,q,dest,type='bandpass'){
    const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=S.noise;b.type=type;b.frequency.value=fr;b.Q.value=q;
    g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+dur+.02);s.onended=()=>g.disconnect();
  }
  function karplus(m){
    if(ks.has(m))return ks.get(m);const sr=ac.sampleRate,N=Math.max(2,Math.round(sr/f(m))),n=Math.floor(sr*1.7),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);
    let l=0;for(let i=0;i<N;i++){l+=((Math.random()*2-1)-l)*.55;d[i]=l}
    const dc=m>70?.4985:.4972;for(let i=N;i<n;i++)d[i]=(d[i-N]+d[Math.max(0,i-N-1)])*dc;
    for(let i=0;i<n;i++)d[i]*=Math.min(1,(n-i)/2000)*1.5;ks.set(m,b);return b;
  }
  const INST={
    mallet(m,t,v,p){const o=out(v,p,.25,t),q=f(m);osc('sine',q,t,.55,.55,o);osc('sine',q*3.93,t,.11,.22,o);nz(t,.02,.25,2400,.8,o)},
    glass(m,t,v,p){const o=out(v,p,.55,t),q=f(m+12);osc('sine',q,t,1.5,.3,o);osc('sine',q*2.756,t,.7,.1,o);osc('sine',q*5.4,t,.25,.05,o)},
    string(m,t,v,p){const o=out(v*1.7,p,.35,t),s=ac.createBufferSource();s.buffer=karplus(m);s.connect(o);s.start(t);live++;s.onended=()=>{live=Math.max(0,live-1);o.disconnect()}},
    voice(m,t,v,p){const o=out(v,p,.2,t),q=f(m-12),a=ac.createBiquadFilter(),b=ac.createBiquadFilter();a.type=b.type='bandpass';a.Q.value=5;b.Q.value=8;
      a.frequency.setValueAtTime(360,t);a.frequency.exponentialRampToValueAtTime(pick([520,680,430]),t+.07);b.frequency.value=pick([900,1150,820]);const g=ac.createGain();g.gain.value=1.9;a.connect(g);b.connect(g);g.connect(o);
      osc('sawtooth',q*.86,t,.3,.8,a,.008,q);osc('sawtooth',q*.86,t,.26,.5,b,.008,q);nz(t,.018,.5,1300,1,o)},
    water(m,t,v,p){const o=out(v,p,.5,t),q=f(m);osc('sine',q*.8,t,.22,.6,o,.004,q*1.9);osc('sine',q*2,t+.05,.35,.13,o,.004,q*2.02)},
    wood(m,t,v,p){const o=out(v,p,.12,t),q=f(m);osc('triangle',q,t,.13,.7,o,.002);osc('sine',q*2.6,t,.05,.4,o,.001);nz(t,.025,.5,3200,1.5,o)},
    pop(m,t,v,p){const o=out(v,p,.15,t),q=f(m);osc('sine',q*.55,t,.16,.8,o,.003,q*1.5);osc('triangle',q,t+.04,.3,.25,o)}
  };
  const degMidi=d=>key+12*Math.floor(d/5)+PENTA[mod(d,5)];
  /* 高さは画面の上ほど高い。5音だけを使うので、どこをさわっても濁らない */
  function note(x,y,o={}){
    if(!ac||!G.cfg.sound)return;const T=performance.now();if(T-lastN>4000)live=0;if(live>46)return;lastN=T; const d=o.deg!==undefined?o.deg:Math.round((1-clamp(y/G.h))*12);
    const nm=G.cfg.voice==='auto'?(o.inst||G.world.inst||'mallet'):G.cfg.voice;
    INST[nm](degMidi(d)+(o.oct||0)*12,ac.currentTime+.002+(o.delay||0),(o.vel===undefined?.5:o.vel),x/G.w*2-1);
  }
  let swell=null;
  function swellOn(x,y){ if(!ac||!G.cfg.sound||swell||G.quiet())return;const t=ac.currentTime,g=ac.createGain(),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(200,t);l.frequency.exponentialRampToValueAtTime(3200,t+3);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+1.6);l.connect(g);g.connect(master);g.connect(wet);
    const m=degMidi(Math.round((1-y/G.h)*5)),os=[0,7,12.06].map(k=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f(m+k-12),t);o.frequency.exponentialRampToValueAtTime(f(m+k),t+3.2);o.connect(l);o.start(t);return o});swell={g,os} }
  function swellOff(power,x,y){ if(!ac||!swell)return;const t=ac.currentTime,s=swell;swell=null;s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.05);s.os.forEach(o=>o.stop(t+.4));
    if(power>0&&G.cfg.sound){const o=out(.9,0,.3,t);osc('sine',150,t,.7,.9,o,.003,38);nz(t,.5,.35,500,.4,o,'lowpass');for(let i=0;i<6;i++)note(x,y,{deg:3+i*2,delay:.05+i*.055,vel:.32})} }
  const wind=(sp)=>{ if(!ac)return;const t=ac.currentTime,v=clamp(sp/1900);wg.gain.setTargetAtTime(G.cfg.sound&&!G.quiet()?v*.11:0,t,.05);whoosh.frequency.setTargetAtTime(350+v*2200,t,.06) };
  function seq(){
    if(!running())return; const now=clock(); if(nextStep<now*4-2||nextStep>now*4+6)nextStep=Math.ceil(now*4);
    while(nextStep<now*4+.6){ const t=t0+(nextStep/4-b0)*60/bpm; if(t>=ac.currentTime-.01)step(nextStep,Math.max(t,ac.currentTime));nextStep++ }
  }
  /* 伴奏は、さわるほど楽器が増える */
  function step(n,t){
    if(!G.cfg.back||!G.cfg.sound||!G.started)return; const s=mod(n,16),bar=Math.floor(n/16),ch=PROG[mod(bar,4)],e=G.energy,g=G.world.groove||{};
    if(s===0){const len=60/bpm*4,o=out(.055,0,.6,t),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=700+e*900;l.connect(o);
      ch.forEach((k,i)=>{const os=ac.createOscillator(),a=ac.createGain();os.type='triangle';os.detune.value=(i%2?5:-5);os.frequency.value=f(key+k);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.55,t+len*.3);a.gain.linearRampToValueAtTime(0,t+len*1.12);os.connect(a);a.connect(l);os.start(t);os.stop(t+len*1.15);os.onended=()=>a.disconnect()})}
    if(g.still)return;
    if(e>.22&&(s===0||s===8||(e>.6&&s===11))){const o=out(.34,0,.04,t);osc('sine',130,t,.26,.9,o,.002,46)}
    if(e>.3&&(s===0||s===6||s===10)){const o=out(.17,0,.05,t);osc('triangle',f(key+ch[0]-24+(s===10?7:0)),t,.32,.8,o,.008)}
    if(e>.45&&s%4===2)nz(t,.05,.045,8000,1,master,'highpass');
    if(e>.6&&(s===4||s===12)){nz(t,.13,.09,1900,.9,master);nz(t,.13,.05,1900,.9,wet)}
    if(e>.8&&s%2===1)nz(t,.03,.022,9500,1,master,'highpass');
  }
  return {resume,sync,note,swellOn,swellOff,wind,clock,tempo,running,mute(){if(ac)master.gain.setTargetAtTime(level(),ac.currentTime,.03)},suspend(){if(ac)ac.suspend()},bpm:()=>bpm};
})();
