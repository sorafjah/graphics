# 線は、息をする。の音（1拍1秒・90秒）。music.py の楽器を借りて、呼吸4秒と心拍1秒に合わせる
import os,sys
src=open(os.path.join(os.path.dirname(__file__),'music.py')).read().split('CH=[[')[0].replace('T=72.6','T=90.6'); exec(src)
def glass(m,d=3.2):
    t=tm(d);f=hz(m);return fade(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,1.5),(2.76,.42,2.6),(5.4,.2,4.5),(8.93,.08,8))),.002,.3)
def thump(): 
    t=tm(.5);return fade(np.sin(2*np.pi*(44*t+2.2*(1-np.exp(-t*26))))*np.exp(-t*9),.003)
def tick(f=5000): t=tm(.03);return fade(filt(rng.normal(size=len(t)),[f*.7,min(f*1.4,19000)],'band')*np.exp(-t*220),.0005)
def drone(t0,ms,d,g=.05,lo=300,hi=1500):  # 4秒の呼吸で明るさがひらく低い和音
    t=tm(d);x=np.zeros((len(t),2))
    for m in ms:
        for j in(0,1):
            f=hz(m+(.05 if j else -.05));p=rng.random()*6;x[:,j]+=sum(np.sin(2*np.pi*f*k*t+p*k)/k for k in range(1,14) if f*k<6000)
    b=.5-.5*np.cos(2*np.pi*(t+t0)/4);a=np.stack([filt(x[:,j],lo) for j in(0,1)],1);c=np.stack([filt(x[:,j],hi) for j in(0,1)],1)
    y=(a*(1-b)[:,None]+c*b[:,None])*(np.minimum(1,t/1.6)*np.minimum(1,(d-t)/1.6))[:,None]*g*(.6+.4*b)[:,None];i=int(t0*SR);n=min(len(y),N-i);dry[i:i+n]+=y[:n];wet[i:i+n]+=y[:n]*.7
def air(t0,d,g=.05): # 息の音
    t=tm(d);x=filt(rng.normal(size=len(t)),[500,2600],'band')*(.5-.5*np.cos(2*np.pi*(t+t0)/4))**2*np.minimum(1,t)*np.minimum(1,d-t);put(t0,x,g,0,.6)
S=[50,52,53,57,60,62,64,65,69,72,74,76,77,81,84,86,88]
air(0,90,.11)
for t in list(range(1,9))+list(range(85,90)): put(t,thump(),.8,0,.25); put(t+.24,thump(),.35,0,.25); put(t,glass([74,74,81,81,77,77,84,86][(t-1)%8]),.09,0,.8)
for t0,ms,d,hi in((6.5,[38,45,53],13,900),(17.5,[34,41,53,57],11.5,1500),(27.5,[36,43,55,58],11.5,1800),(37.5,[38,45,57,64],11,1500),(47,[41,48,57,64],14,2000),(59,[34,46,53,62,69],12,2200),(69,[38,45,53,60,64],16.5,1800)): drone(t0,ms,d,.042,260,hi)
for t in(8,18,28,38,48,60,70,84):   # 線の移りかわり
    put(t-1.35,whoosh(2.7,.5,200,3200),.16,0,.5); up=t not in(84,)
    for k in range(16): put(t-1.2+k*.15,tick(1500+k*420 if up else 8000-k*420),.35,-.8+k*.1,.5)
    for m in(62,69,76): put(t,glass(m,4),.09,(m-69)/9,.9)
for k in range(9): put(9+k,glass(S[[3,8,5,9,4,8,6,10,7][k]]+0),.11,[-.5,.5][k%2],.8)
for k in range(36): put(18.5+k*.25,glass(S[(k*3)%7+7],1.2),.035+.02*(k%4==0),-.7 if k%2 else .7,.8)          # 円：2組が左右でずれる
for k in range(30): put(18.6+k*.3,glass(S[(k*3)%7+7],1.2),.032,.7 if k%2 else -.7,.8)
for k in range(76):                                                                                            # 多角形：機械の歯
    t=28.6+k*.125; put(t,tick([3200,5200,4200,7000][k%4]),.4 if k%4 else .8,[-.6,.2,.6,-.2][k%4],.15)
    if k%8==0: put(t,thump(),.6,0,.1)
    if k%6==0: put(t,pluck(S[(k//6)%6]-12,.5,1800),.24,.3,.5)
for k in range(112): put(38.8+k*.08,pluck(S[(k*(2+k//28))%15]+0,.35,3200),.085,np.sin(k*.4)*.8,.6)               # 糸：はじく
for k in range(21): put(49+k*.5,glass([65,72,69,77,76,72,81][k%7],2),.1,-.6+(k%5)*.3,.7); put(49+k*.5+.25,tick(6500),.3,.4,.2)
for t in(51.2,54.6,57): put(t,thump(),.8,0,.3); [put(t+j*.06,glass(69+j*3+(j%2),1.5),.05,-.8+j*.2,.8) for j in range(9)]
for k in range(5):
    for j,m in enumerate((62,65,69,74,77,81)): put(61+k*2+j*.11,glass(m+(0 if k%2 else -2 if m in(65,) else 0),3),.075,-.6+j*.24,.9)
for k in range(5):                                                                                             # くらげ：2.8秒の拍動
    t=70+k*2.8; put(t,thump(),.75,0,.5); put(t,slide(38,50,.8,.6,.1),.12,0,.8); put(t+.1,whoosh(1.4,.3,250,1800),.17,0,.7)
    for j,m in enumerate(([74,81],[72,79],[76,84],[77,86],[81,88])[k]): put(t+.3+j*.7,glass(m,4),.12,-.4+j*.8,1)
n=int(SR*3.2); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*2.1)[:,None]; ir=np.stack([filt(ir[:,j],[220,5200],'band') for j in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rv=np.stack([fftconvolve(wet[:,j],ir[:,j])[:N] for j in(0,1)],1); x=dry+rv*.9; x=np.stack([filt(x[:,j],28,'high') for j in(0,1)],1)
x=np.tanh(x/np.percentile(np.abs(x),99.8)*.95)*.85; e=np.ones(N); k=int(1.2*SR); e[-k:]=np.linspace(1,0,k)
wavfile.write(sys.argv[1],SR,(x*e[:,None]*32767).astype(np.int16)); print([round(20*np.log10(np.sqrt((x[a*SR:(a+6)*SR]**2).mean())),1) for a in range(0,90,6)])
