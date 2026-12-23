"""Builds public/mix.wav + src/captions.json: retimes the VO onto the scene marks, synthesises
the pizzicato/marimba score and all SFX, ducks and masters. Deterministic (seeded)."""
import json, subprocess, re, numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
R = Path(__file__).resolve().parent; ROOT = R.parent
SR, DUR = 48000, 40.0
N = int(SR*DUR); rng = np.random.default_rng(7)

def ff(*a): return subprocess.run(["ffmpeg","-hide_banner","-y",*a],check=True,capture_output=True,text=True).stderr
def lufs(x,stereo=False):
    wavfile.write(R/"_m.wav",SR,(np.stack([x,x],1) if stereo else x).astype(np.float32))
    s=ff("-i",str(R/"_m.wav"),"-af","ebur128=peak=true","-f","null","-"); s=s[s.rindex("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+)",s)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)",s)[1])
db=lambda d:10**(d/20)

# ---------------------------------------------------------------- VO
# (source in, source out) from the silences in vo_raw.mp3 -> (target in, target out) on the film clock.
SEG=[((0.06,5.11),(0.10,5.40)),   # 0.35 s pause
     ((5.57,10.74),(5.75,10.80)),
     ((11.18,14.27),(11.00,14.20)),# 0.25 s pause
     ((14.70,19.44),(14.45,19.45)),
     ((19.84,22.91),(20.00,23.10)),
     ((23.36,27.66),(23.50,28.00)),# 0.40 s dramatic pause
     ((28.07,31.01),(28.40,31.70)),# 0.30 s pivot pause
     ((31.44,35.26),(32.00,35.35)),
     ((35.65,39.14),(35.55,39.35))]
W=json.load(open(R/"vo_words.json"))
vo=np.zeros(N); caps=[]
for (a,b),(c,d) in SEG:
    rate=(b-a)/(d-c)
    ff("-ss",str(a),"-t",str(b-a),"-i",str(R/"vo_raw.mp3"),"-af",f"rubberband=tempo={rate}:formant=preserved,aresample={SR}","-ac","1",str(R/"_s.wav"))
    _,x=wavfile.read(R/"_s.wav"); x=x.astype(float)/32768
    n=int((d-c)*SR); x=np.pad(x,(0,max(0,n-len(x))))[:n]
    f=int(.008*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    vo[int(c*SR):int(c*SR)+n]+=x
    ws=[(t,c+(s-a)/rate,c+(min(e,b)-a)/rate) for t,s,e in W if a-.02<=s<b]
    # 1-3 word chunks, broken at punctuation
    cur=[]
    def flush():
        if cur: caps.append({"t":" ".join(w[0] for w in cur),"s":round(max(cur[0][1],c),3),"e":round(cur[-1][2],3)}); cur.clear()
    for i,w in enumerate(ws):
        if cur and len(" ".join(q[0] for q in cur)+" "+w[0])>19: flush()
        cur.append(w)
        if len(cur)==3 or w[0][-1] in ",.?": flush()
    flush()
for p,q in zip(caps,caps[1:]):               # hold to next chunk unless there is a real pause
    p["e"]=round(q["s"] if q["s"]-p["e"]<.2 else p["e"]+.05,3)
json.dump(caps,open(ROOT/"src/captions.json","w"),indent=0)
hp=butter(2,75,"hp",fs=SR,output="sos"); vo=sosfilt(hp,vo)
env=np.sqrt(np.convolve(vo**2,np.ones(960)/960,"same")); g=np.minimum(1,(np.maximum(env,1e-5)/.11)**-.35); vo*=np.where(env>.11,g,1)
vo*=db(-14-lufs(vo)[0])

# ---------------------------------------------------------------- synth helpers
def add(buf,x,t,g=1.):
    i=int(t*SR)
    idx=(np.arange(len(x))+i)%N           # wrap => tails cross the loop point
    np.add.at(buf,idx,x*g)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,min(hi,SR/2-100)],"bp",fs=SR,output="sos"),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,"lp",fs=SR,output="sos"),x)
noise=lambda d:rng.standard_normal(int(d*SR))
mid=lambda m:440*2**((m-69)/12)
def pizz(m,d=.55):
    f=mid(m); p=int(SR/f); n=int(d*SR); y=np.zeros(n); b=lp(rng.uniform(-1,1,p),4200); y[:p]=b
    from scipy.signal import lfilter
    ex=np.zeros(n); ex[:p]=b
    y=lfilter([1],np.r_[1,np.zeros(p-1),-.494,-.494],ex)
    t=T(d)[:n]; y=y*np.exp(-t*5.5)+.35*np.sin(2*np.pi*f*t)*np.exp(-t*13); return y/np.max(abs(y))*np.minimum(1,(d-t)/.03)
def marimba(m,d=.7):
    f=mid(m); t=T(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*9.5*f*t)*np.exp(-t*50))*np.minimum(1,(d-t)/.03)

# ---------------------------------------------------------------- score: 120 bpm, 20 bars, loops exactly
mus=np.zeros(N); b=.5
ch={'C':(48,[60,64,67]),'A7':(45,[61,64,67]),'Dm':(50,[62,65,69]),'G7':(43,[59,62,65]),'Fm':(41,[60,65,68]),'E7':(40,[59,62,68]),'Am':(45,[60,64,69]),'F':(41,[60,65,69]),'Ab':(44,[60,63,68])}
bars=['C','A7','Dm','G7','C','E7','Am','G7','C','A7','Dm','G7','F','Fm','Am','Ab','Dm','G7','C','G7']
mel=[[72,None,76,75,76,None,79,None],[73,None,76,None,79,78,79,None],[77,76,77,None,81,None,77,None],[74,None,71,72,74,None,None,67],
     [72,76,79,None,84,None,79,76],[80,None,76,74,71,None,76,None],[72,None,69,None,76,75,74,72],[71,72,74,None,77,None,74,None]]
for i,c in enumerate(bars):
    t0=i*2.; root,tri=ch[c]
    for k in range(4):
        add(mus,pizz(root if k%2==0 else root+7-(12 if root>46 else 0)),t0+k*b,.75)
        for n in tri: add(mus,pizz(n,.3),t0+k*b+b/2,.2)
    for k,n in enumerate(mel[i%8]):
        if n and not 14<=i<16: add(mus,marimba(n),t0+k*b/2,.42)
        if n and i>=16: add(mus,pizz(n+12,.3),t0+k*b/2,.13)
    for k in range(8): add(mus,bp(noise(.03),6000,12000)*np.exp(-T(.03)*150),t0+k*b/2,.05 if k%2 else .09)
mus*=db(-22-lufs(mus)[0])
# automation: -7 dB duck under VO; -34 dB in the dark lab
act=(np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,"same"))>.012).astype(float)
def smooth(x,s): k=int(s*SR); w=np.hanning(k); return np.convolve(np.pad(x,k,"edge"),w/w.sum(),"same")[k:-k]
gdb=-7*smooth(np.convolve(act,np.ones(9600),"same").clip(0,1),.22)
t=np.arange(N)/SR; lab=smooth(((t>28.5)&(t<32)).astype(float),.16)
gdb=gdb*(1-lab)+(-8.4)*lab                # these bars drop the marimba (3.6 dB quieter), so this lands at -34
mus*=db(gdb)

# ---------------------------------------------------------------- SFX
fx=np.zeros(N)
def sweep(f0,f1,d,e=1.): 
    t=T(d); f=f0*(f1/f0)**((t/d)**e); return np.sin(2*np.pi*np.cumsum(f)/SR)
def thump(f=70,d=.35): t=T(d); return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*28))/28))*np.exp(-t*11)
def swish(d,lo,hi): t=T(d); return bp(noise(d),lo,hi)*np.sin(np.pi*t/d)**2
def click(f=2500,d=.02): t=T(d); return (np.sin(2*np.pi*f*t)+.5*rng.standard_normal(len(t)))*np.exp(-t*260)
# S1: shove, falling whistle, building wind, flapping pigeon + coo
add(fx,thump(110,.2),.09,.35); add(fx,swish(.35,400,2500),.03,.5)
add(fx,sweep(1500,420,1.3)*np.linspace(1,0,int(1.3*SR))**.7,.75,.07)
d=5.4; t=T(d); w=bp(noise(d),180,900)*.8+bp(noise(d),900,3200)*.35*(t/d); add(fx,w*np.minimum(1,t/1.4)*(.75+.25*np.sin(2*np.pi*1.7*t))*np.minimum(1,(d-t)/.25),.8,.34)
for k in range(11): add(fx,swish(.075,300,1800),3.35+k*.115,.8*(1-abs(k-5)/8))
for k,f in enumerate((430,470,420)): d=(.14,.3,.22)[k]; t=T(d); add(fx,np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*24*t))*np.sin(np.pi*t/d),4.15+(0,.17,.5)[k],.09)
# S2: iris zip, pencil scribble
add(fx,sweep(260,1900,.36)*np.sin(np.pi*T(.36)/.36),5.98,.12); add(fx,swish(.4,800,5000),5.96,.45)
for k in range(22): add(fx,bp(noise(.07),2500,7000)*np.sin(np.pi*T(.07)/.07),6.6+k*.17+rng.uniform(0,.04),.12)
# S3: smash cut, toy crash, slow-mo bass drop, tinkles
add(fx,swish(.25,500,4000),12.08,.5); C=12.93
add(fx,bp(noise(.4),700,7000)*np.exp(-T(.4)*14),C,.42); add(fx,thump(95,.4),C,.8)
for f in (1870,2630,3410,4270): add(fx,np.sin(2*np.pi*f*T(.5))*np.exp(-T(.5)*11),C+rng.uniform(0,.05),.06)
add(fx,sweep(130,34,1.35)*np.exp(-T(1.35)*1.5),C+.06,.6)
for k in range(6): add(fx,marimba(96+rng.integers(0,9),.25),C+.25+k*.17,.05)
# S4: strap zip/click, accelerating LED ticks
add(fx,bp(noise(.28),1500,8000)*np.linspace(.3,1,int(.28*SR)),14.95,.22); add(fx,click(1800,.03),15.55,.5); add(fx,click(2600,.03),15.62,.35)
tt=15.98
while tt<19.95:
    t=T(.03); add(fx,np.sign(np.sin(2*np.pi*rng.choice([1760,2093,2637])*t))*np.exp(-t*170),tt,.075); tt+=max(.045,.13-.022*(tt-16))
# S5: board swish, chalk, digit lock blips
add(fx,swish(.4,600,4500),19.92,.45)
for k in range(9): add(fx,bp(noise(.08),3000,8000)*np.sin(np.pi*T(.08)/.08),20.35+k*.13,.1)
for k in range(8): add(fx,click(2100,.02),21.2+.12*k+.012*k*k,.28)
for f,s in ((1319,22.35),(1760,22.47)): add(fx,np.sin(2*np.pi*f*T(.22))*np.exp(-T(.22)*14),s,.15)
# S6: net boing, dizzy birds, stopwatch click
add(fx,swish(.3,400,3000),23.42,.5); add(fx,thump(80,.3),23.77,.7)
t=T(.95); add(fx,np.sin(2*np.pi*np.cumsum(170+90*np.exp(-t*3)*np.sin(2*np.pi*8.5*t))/SR)*np.exp(-t*3.6),23.79,.3)
for k in range(7): add(fx,sweep(2300,3100,.07)*np.sin(np.pi*T(.07)/.07),25.0+k*.29,.05)
add(fx,click(3000,.03),27.98,.7); add(fx,click(2200,.03),28.06,.45)
# S7: lamp clunk, drone, hum, crickets
add(fx,thump(55,.6),28.49,.8); add(fx,click(900,.04),28.5,.5)
t=T(3.5); add(fx,(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*58.3*t)+.12*np.sin(2*np.pi*120*t))*np.minimum(1,t/.4)*np.minimum(1,(3.5-t)/.2),28.5,.12)
for s in (30.35,30.6,30.85): add(fx,np.sin(2*np.pi*4300*T(.12))*(np.sin(2*np.pi*38*T(.12))>0)*np.sin(np.pi*T(.12)/.12),s,.05)
# S8: slam, panic buzzer, paper avalanche
add(fx,thump(85,.35),32.4,.95); add(fx,click(1200,.04),32.4,.6)
for k in range(6):
    t=T(.3); add(fx,lp(np.sign(np.sin(2*np.pi*233*t))+np.sign(np.sin(2*np.pi*311*t)),2600)*np.minimum(1,t/.01)*np.minimum(1,(.3-t)/.02),32.45+k*.5,.1 if k<2 else .05)
for k in range(24): add(fx,bp(noise(.06),1800,9000)*np.exp(-T(.06)*45),33.55+k*.077,.34)
# S9: flipbook flutter, warm birds, loop whoosh
for k in range(34): add(fx,bp(noise(.045),1500,7500)*np.exp(-T(.045)*70),35.75+k*.088,.3*(.6+.4*np.sin(k)))
for s in (36.2,37.6): 
    for k in range(3): add(fx,sweep(3300,2500,.09)*np.sin(np.pi*T(.09)/.09),s+k*.13,.025)
d=.62; t=T(d); add(fx,bp(noise(d),300,5000)*(t/d)**2*np.minimum(1,(d-t)/.06),38.32,.6)
fx*=db(-3)
fx*=1-.28*smooth(act,.12)   # a little room for the voice

# stems were levelled as single mono channels; the same signal on L+R measures 3.01 LU louder
vo,mus,fx=(x*db(-3.01) for x in (vo,mus,fx))
mix=vo+mus+fx
# look-ahead limiter to -1.5 dBFS (sample peak; AAC adds a little)
c=db(-1.5); pk=np.maximum(np.abs(mix),1e-9); from scipy.ndimage import maximum_filter1d
need=np.minimum(1,c/maximum_filter1d(pk,481))
k=np.hanning(241); need=np.minimum(np.convolve(np.pad(need,120,"edge"),k/k.sum(),"valid"),1); mix=np.clip(mix*need,-c,c)
for f,n in ((vo,"VO"),(mus,"music"),(fx,"sfx"),(mix,"mix")): print(n,"LUFS/peak",lufs(f,True))
q=mus[int(29.2*SR):int(31.5*SR)]; print("music lab rms dB",20*np.log10(np.sqrt((q**2).mean())), "| stereo LUFS", lufs(np.tile(q,3),True)[0])
wavfile.write(ROOT/"public/mix.wav",SR,(np.stack([mix,mix],1)*32767).astype(np.int16))
for p in ("_m.wav","_s.wav"): (R/p).unlink()
