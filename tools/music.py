# まる、いってくる。の曲と効果音（120BPM・72秒）。映像の動きの時刻にあわせて全部を計算で作る
import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR=44100; T=72.6; N=int(SR*T); rng=np.random.default_rng(7)
dry=np.zeros((N,2)); wet=np.zeros((N,2)); pump=np.ones(N)
hz=lambda m:440*2**((m-69)/12)
tm=lambda d:np.arange(int(SR*d))/SR
def put(t,x,g=1,pan=0,rv=.2):
    i=int(t*SR); x=x[:max(0,N-i)]; 
    if i<0 or not len(x): return
    s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.3
    dry[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*rv
def fade(x,a=.003,r=.02):
    n=len(x);e=np.ones(n);k=max(1,int(a*SR));e[:k]=np.linspace(0,1,k);k=min(n,max(1,int(r*SR)));e[-k:]*=np.linspace(1,0,k);return x*e
def filt(x,f,kind='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),kind,output='sos'),x)
def marimba(m,d=1.1):
    t=tm(d);f=hz(m);return fade(np.sin(2*np.pi*f*t)*np.exp(-t*5.5)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*17)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40),.001)
def pluck(m,d=.5,b=2600):
    t=tm(d);f=hz(m);x=sum(np.sin(2*np.pi*f*k*t+k)/k*np.exp(-t*(4+k*2.2)) for k in range(1,12) if f*k<12000);return fade(filt(x,b),.002)
def bass(m,d=.4):
    t=tm(d);f=hz(m);x=np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*7)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*12);return fade(np.tanh(x*1.2)*np.exp(-t*2.2),.004,.05)
def pad(ms,d,b=1500):
    t=tm(d);x=np.zeros((len(t),2))
    for m in ms:
        for j,dt in enumerate((-.07,.06)):
            f=hz(m+dt);ph=rng.random()*6
            x[:,j]+=sum(np.sin(2*np.pi*f*k*t+ph*k)/k**1.5 for k in range(1,9) if f*k<9000)
    e=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5);return np.stack([filt(x[:,j],b)*e for j in(0,1)],1)
def putpad(t,ms,d,g=.05,b=1500):
    x=pad(ms,d,b)*g;i=int(t*SR);n=min(len(x),N-i);x=x[:n]*pump[i:i+n,None];dry[i:i+n]+=x;wet[i:i+n]+=x*.5
def whistle(m,d,frm=None):
    t=tm(d);f0=hz(frm or m);f=hz(m)+(f0-hz(m))*np.exp(-t*30);f=f*(1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.25));ph=2*np.pi*np.cumsum(f)/SR
    return fade(np.sin(ph)+.18*np.sin(2*ph)+.05*filt(rng.normal(size=len(t)),[1200,5000],'band'),.02,.06)
def kick(g=1): t=tm(.32);return fade(np.sin(2*np.pi*(48*t+5.2*(1-np.exp(-t*32))))*np.exp(-t*11)+.25*np.exp(-t*260)*rng.normal(size=len(t)),.0008)
def clap():
    t=tm(.22);e=sum(np.exp(-np.maximum(0,t-o)*(60 if o<.02 else 22))*(t>=o) for o in(0,.011,.022));return filt(rng.normal(size=len(t))*e,[900,5200],'band')*.6
def hat(d=.05): t=tm(d*4);return filt(rng.normal(size=len(t))*np.exp(-t/d*1.6),7500,'high')*.5
def slide(a,b,d,curve=1,h=.25):
    t=tm(d);u=(t/d)**curve;f=hz(a+(b-a)*u);ph=2*np.pi*np.cumsum(f)/SR;return fade(np.sin(ph)+h*np.sin(2*ph),.005,.05)
def boing(m,d=.45): t=tm(d);f=hz(m)*(1+.35*np.sin(2*np.pi*11*t)*np.exp(-t*7));return fade(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7),.002)
def whoosh(d,peak=.75,lo=300,hi=6000):
    t=tm(d);x=rng.normal(size=len(t));u=t/d;out=np.zeros(len(t));B=6
    for k in range(B):
        c=lo*(hi/lo)**(k/(B-1));w=np.exp(-((u/peak if peak else u)*(B-1)-k)**2/1.2) if True else 1;out+=filt(x,[c*.7,min(c*1.4,20000)],'band')*w
    e=np.where(u<peak,(u/peak)**2,((1-u)/(1-peak))**2);return out*e
def pop(m): t=tm(.12);return fade(np.sin(2*np.pi*np.cumsum(hz(m)*(1+1.2*np.exp(-t*60)))/SR)*np.exp(-t*38),.001)
CH=[[53,57,60,64],[50,57,60,65],[46,53,57,62],[48,55,58,64]]; RT=[41,38,34,36]
TH=[[(0,72,.5),(.5,77,.5),(1,81,1),(2,79,.5),(2.5,77,.5),(3,74,1)],[(0,74,.5),(.5,77,.5),(1,79,1),(2,77,.5),(2.5,74,.5),(3,72,1)],[(0,70,.5),(.5,74,.5),(1,77,1),(2,81,.5),(2.5,79,.5),(3,77,1)],[(0,79,1),(1,76,.5),(1.5,79,.5),(2,84,2)]]
KICKS=[]
def drums(a,b,k=1,cl=1,h=1,sk=()):
    t=a
    while t<b-1e-6:
        if not any(x<=t<y for x,y in sk):
            n=round((t-a)*2)
            if k: KICKS.append((t,.62*k))
            if cl and n%2: put(t,clap(),.34*cl,.05,.3)
            if h: put(t+.25,hat(.06),.3*h,.25,.1); put(t+.125,hat(.025),.12*h,-.3,.1); put(t+.375,hat(.025),.14*h,-.3,.1)
        t+=.5
def groove(bar,style='run'):
    r=RT[bar%4];t=bar*2
    if style=='run':
        for k,o in enumerate([0,0,12,0,0,12,7,12]): put(t+k*.25,bass(r+o,.26),.34,0,.02)
    else:
        for k,o in enumerate([0,7,12,7]): put(t+k*.5,bass(r+o,.3),.36,0,.05)
# --- 太鼓の位置を先に決めて、和音を拍でへこませる
drums(8,14,1,1,1,((13,14),)); drums(14,20,1,1,1,((19.4,20),)); drums(31,34.9,.8,.6,.7); drums(36,39,.6,0,.6); drums(44,49,.75,.6,.8); drums(53.5,57,.95,.9,1); drums(67,70,1,1,1); drums(6,8,.5,0,.5)
for t,g in KICKS:
    put(t,kick(),g,0,.02); i=int(t*SR); n=int(.3*SR); pump[i:i+n]=np.minimum(pump[i:i+n],.35+.65*np.linspace(0,1,n)**1.5)
# 1 点
for k,(t,m) in enumerate(zip([1,2,3,3.5,4],[53,57,60,62,65])):
    put(t,kick(),.75); put(t,marimba(m+12),.42,0,.6); put(t,marimba(m),.3,0,.5)
    for j in range(3 if k<3 else 0): put(t+.02+j*.06,pop(77+j*4+k*2),.16,-.3+j*.3,.4)
put(.35,slide(96,72,.62,1.4,.05),.05,0,.6); put(4.45,slide(76,52,.6,1.3),.09,.2,.4); put(5,whoosh(1.1,.85),.26,0,.3)
# 2 線
for b in(3,4,5,6):
    groove(b); putpad(b*2,CH[b%4],2.2,.042,1900)
    for q,m,d in TH[b%4]:
        if b*2+q*.5<13.2: put(b*2+q*.5,pluck(m,.5),.25,.15,.35); put(b*2+q*.5+.25,pluck(m,.4,1500),.08,-.5,.5)
    for k in range(16): put(b*2+k*.125,pluck(CH[b%4][[0,2,1,3][k%4]]+12,.2,1800),.07,(-1)**k*.5,.25)
for t in(8.05,11): put(t,slide(72,91,.45,1),.05,0,.5); put(t+.45,slide(91,74,.45,1),.05,0,.5)
put(12.6,slide(65,96,.9,1.6),.07,0,.6); put(12.4,whoosh(1.5,.6),.2,0,.3)
# 3 形
for k in range(12):
    t=14+k*.5;b=int(t//2);c=CH[b%4];top=[65,69,72,74,77,79,81,84,86,81,77,72][k]
    for m in c[1:]: put(t,pluck(m+12,.42,3400),.13,0,.3)
    put(t,marimba(top),.3,.1,.4); put(t+.25,marimba(top+(5 if k%2 else 7)),.13,-.35,.4); put(t-.06,whoosh(.3,.3,800,5000),.07,(-1)**k*.6,.2)
for b in(7,8,9): groove(b); putpad(b*2,CH[b%4],2.1,.04,1700)
# 4 文字
for k in range(3): put(20.16+k*.13,kick(),.5+.1*k); put(20.16+k*.13,marimba(65-k*4),.3,-.3+k*.3,.3)
for k in range(6): put(21+k*.166,boing(65+[0,4,7,5,9,12][k]),.22,-.4+k*.16,.3)
for k in range(9): put(22+.62*(1-(1-k/9)**1.6),pluck(60+k%3*4+k,.12,3000),.17,-.8+k*.18,.2)
put(22.62,clap(),.3); put(23,slide(60,56,.26),.12,0,.2); put(23.27,slide(56,84,.3,.6),.16,0,.4); put(23.85,slide(84,60,.16),.1,0,.2)
put(24,sum(slide(70+j*.4,71+j*.4,.3) for j in(0,1))*np.linspace(.2,1,int(SR*.3)),.06); put(24.3,slide(82,48,.3,.7),.16,0,.3); put(24.58,pop(84),.35,0,.4)
for k in range(4): put(25+k*.25,marimba([69,76,69,76][k],.8),.2,[-.7,.7][k%2],.5)
put(26,filt(rng.normal(size=int(SR*.4)),[200,900],'band')*np.linspace(0,1,int(SR*.4))**2,.22); put(26.4,kick(),.9); put(26.4,filt(rng.normal(size=int(SR*.7))*np.exp(-tm(.7)*7),2200,'high'),.3,0,.5)
for k in range(14): put(26.42+k*.035+rng.random()*.03,marimba(84+int(rng.integers(0,14)),.4),.09,rng.random()*2-1,.5)
put(27,whoosh(.28,.8),.3); put(27.28,clap(),.6); put(27.28,kick(),.9); put(27.65,slide(60,77,.3),.08,0,.3); put(27.95,pop(77),.3,0,.4)
for t in np.arange(20,27,1): put(t,bass(29 if int(t)%2 else 41,.3),.3)
# 5 立体
for b in(14,15,16,17):
    putpad(b*2,[m-12 for m in CH[b%4]]+[CH[b%4][3]+12],2.3,.06,1100+350*(b-14)); put(b*2,bass(RT[b%4]-0,1.4),.36)
for k,t in enumerate([30.5,31,31.5,32,32.5,33,33.5,34]):
    m=[65,72,69,76,74,77,81,84][k]; put(t,marimba(m),.34,[0,.4,.2,-.4,-.6,-.1,.4,0][k],.6)
    for j in range(1,6): put(t+j*.07,marimba(m+[0,7,12,16,19,24][j],.6),.12/j**.6,(-1)**j*.6,.7)
put(28,whoosh(1.7,.55,200,3000),.2,0,.5); put(29.5,slide(67,79,.45),.04,0,.5); put(33.9,slide(72,60,1.6,1),.035,0,.6)
for k in range(24): put(32.7+k*.045,pop(65+[0,4,7,12][k%4]+k//2),.08,rng.random()*2-1,.3)
for k in range(13): put(34.4+k*.075,pluck([53,55,57,58,60,62,64,65,67,69,70,72,74][k],.2),.11,-.7+k*.11,.3)
# 6 数：棒の高さ＝音の高さ
SC=[53,55,57,58,60,62,64,65,67,69]; NT=[2,3,4,3,5,4,6,5,4,6,7,6,8]
for k,n in enumerate(NT): put(36+k*.25,marimba(SC[n]+12),.4,-.7+k*.11,.45); put(36+k*.25,pluck(SC[n],.3),.13,-.7+k*.11,.2)
putpad(36,CH[0],2.1,.035);putpad(38,CH[2],2.1,.035);putpad(40,CH[3],2,.035); 
for t,m in((36,41),(37,41),(38,34),(39,34),(40,36),(40.9,48)): put(t,bass(m,.6),.34)
for k in range(24): put(39.9+k*.042,pop(65+k),.07+k*.004,-.5+k*.04,.3)
put(40.92,marimba(84),.35,0,.6); put(41.1,whoosh(.95,.8),.24,0,.3)
# 7 いのち
put(42.4,pop(72),.3,-.2,.3); put(42.5,pop(76),.3,.2,.3); put(42.8,boing(69,.3),.1); put(43.2,slide(77,60,.5),.06,0,.3); put(43.7,kick(),.6); put(43.7,boing(57),.2)
for b in(22,23,24):
    groove(b,'walk'); putpad(b*2,CH[b%4],2.1,.03)
    for q,m,d in TH[b%4]: put(b*2+q*.5,whistle(m,d*.46,m-1),.15,.1,.5)
    for k in range(4): put(b*2+k*.5+.25,pluck(CH[b%4][1]+12,.14,2500),.13,-.4,.2); put(b*2+k*.5+.25,pluck(CH[b%4][3]+12,.14,2500),.13,.4,.2)
for t,m in((44.9,69),(45.4,65),(45.9,72)): put(t,pop(m),.25,-.6,.3)
for t in(46.5,47.5): put(t,slide(65,81,.25),.08); put(t+.25,slide(81,65,.25),.08); put(t+.5,boing(60,.3),.14)
putpad(48.2,[53,60,64,69],2.2,.05,900); put(48.75,slide(62,55,.25),.1,0,.3); put(49.15,slide(55,79,.7,.7),.08,0,.6)
for k in range(7): put(48.8+k*.17,marimba(89+[0,4,7,12,2,9,14][k],.8),.07,rng.random()*2-1,.9)
# 8 むれ
P5=[53,57,60,65,69,72,77,81,84,89,93,96]
for k in range(12):
    t=50+k*.25; put(t,marimba(P5[k]),.36-.012*k,(-1)**k*.3,.5); put(t,kick(),.25+.03*k)
    for j in range(min(6,k)): put(t+j*.03,pop(P5[k]+[0,4,7,12,16,19][j]),.07,rng.random()*2-1,.4)
put(52,whoosh(1.3,.8,300,8000),.22,0,.4); put(53.5,kick(),.8)
for b,(t,d) in enumerate(((53.3,1.9),(55,2.1))): putpad(t,CH[[0,2][b]]+[m+12 for m in CH[[0,2][b]]],d,.05,3200)
for k in range(14): put(53.5+k*.25,bass((41 if k<6 else 34)+[0,0,12,0,7,12][k%6],.26),.34); put(53.5+k*.25,pluck(CH[0 if k<6 else 2][k%4]+24,.4,4000),.16,(-1)**k*.6,.5)
for m in(65,72,77,81): put(55.9,marimba(m+12),.2,0,.7)
put(57,slide(88,52,.85,1.5),.09,0,.4); x=whoosh(.95,.5,300,7000)[::-1]; put(57,x,.22,0,.3); put(57.9,pop(65),.4,0,.4)
# 9 奥：1秒に1世界
for k in range(6):
    t=58+k; put(t,whoosh(1.05,.7,250,5000+k*600),.2,(-1)**k*.2,.3); r=[41,43,45,46,48,48][k]; put(t,bass(r,.8),.38); put(t+.5,kick(),.7)
    putpad(t,[r+12,r+16 if k not in(1,2) else r+15,r+19,r+24],1.15,.05,1200+500*k)
    for j in range(8): put(t+j*.125,pluck(r+24+[0,7,12,7,16,12,19,12][j],.25,2200+400*k),.12,(-1)**j*.5,.4)
put(61,slide(53,89,2.95,1.6,.4),.045,0,.4); put(62,whoosh(2,.97,300,10000),.25,0,.3)
# 10 ただいま
put(64,slide(84,60,.62,.8),.09,0,.5); put(64,filt(rng.normal(size=int(SR*1.2))*np.exp(-tm(1.2)*4),3500,'high'),.14,0,.5)
put(65,kick(),.9)
for m in(53,60,65,69): put(65,marimba(m+12),.2,0,.6)
for t,m in((65.5,72),(66,74),(66.25,77),(66.5,81)): put(t,boing(m-12,.3),.16); put(t,marimba(m),.26,0,.4)
for j in range(8): put(65+j*.07+(.5 if j>2 else 0),pop(77+[0,2,4,5,7,9,11,12][j]),.12,-.5+j*.14,.4)
SEQF=[(67,0),(69,3)]
for t,c in SEQF:
    r=RT[c]; putpad(t,CH[c]+[CH[c][2]+12],2.1 if t<69 else 1.3,.05,2600)
    for k in range(8 if t<69 else 4): put(t+k*.25,bass(r+[0,0,12,0,0,12,7,12][k],.26),.36)
    for q,m,d in TH[c]:
        if t+q*.5<70: put(t+q*.5,whistle(m,d*.46,m-1),.13,0,.4); put(t+q*.5,pluck(m,.5,3500),.24,.1,.35); put(t+q*.5,pluck(m-12,.5),.12,-.3,.3)
    for k in range(4 if t<69 else 2):
        for m in CH[c][1:]: put(t+k*.5+.25,pluck(m+12,.2,3600),.12,.3,.3)
for t in(67,68,69):
    put(t,filt(rng.normal(size=int(SR*.9))*np.exp(-tm(.9)*5),4000,'high'),.2,0,.4)
    for j in range(7): put(t+.05+rng.random()*.6,pop(84+int(rng.integers(0,12))),.07,rng.random()*2-1,.5)
for m in(53,65,69,72,77): put(70,marimba(m),.26,0,.8); 
put(70,kick(),.7); put(70,bass(29,1.2),.4)
for j in range(8): put(70.2+j*.06,slide(80-j*2,66-j*2,.12),.06,-.5+j*.14,.3)
put(70.6,slide(60,55,.32),.1); put(71,slide(55,98,.7,.55),.1,0,.7); put(71.55,marimba(89),.16,.2,.9)
# --- 残響と仕上げ
n=int(SR*1.7); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*4.2)[:,None]; ir=np.stack([filt(ir[:,j],[250,6500],'band') for j in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rv=np.stack([fftconvolve(wet[:,j],ir[:,j])[:N] for j in(0,1)],1); mixx=dry+rv*.75
mixx=np.stack([filt(mixx[:,j],28,'high') for j in(0,1)],1)
pk=np.percentile(np.abs(mixx),99.9); mixx=np.tanh(mixx/pk*1.05)*.88; e=np.ones(N); k=int(.5*SR); e[-k:]=np.linspace(1,0,k)
wavfile.write(sys.argv[1],SR,(mixx*e[:,None]*32767).astype(np.int16))
for a in range(0,72,4): print(a,round(20*np.log10(np.sqrt((mixx[a*SR:(a+4)*SR]**2).mean())),1),end=' | ')
