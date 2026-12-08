import numpy as np, wave, sys
sr=44100; bpm=104; beat=60/bpm; dur=float(sys.argv[2]); n=int(sr*dur)
L=np.zeros(n); R=np.zeros(n)
rng=np.random.default_rng(7)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*sr); j=min(n,i+len(sig))
    if i>=n: return
    s=sig[:j-i]*g; L[i:j]+=s*(1-pan)/1; R[i:j]+=s*(1+pan)/1
def env(len_s,a=0.005,d=0.3):
    t=np.arange(int(len_s*sr))/sr; e=np.minimum(1,t/a)*np.exp(-t/d); return t,e
def kick():
    t,e=env(0.35,0.001,0.12); f=50+90*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/sr; return np.sin(ph)*e
def clap():
    t,e=env(0.18,0.001,0.05); x=rng.standard_normal(len(t)); x=np.diff(np.concatenate([[0],x])); return x*e*0.5
def hat():
    t,e=env(0.06,0.0005,0.015); x=rng.standard_normal(len(t)); x=np.diff(np.concatenate([[0],x])); return x*e*0.35
def lp(x,a):
    y=np.zeros_like(x); acc=0.0
    for i in range(len(x)): acc+=a*(x[i]-acc); y[i]=acc
    return y
def pad(freqs,len_s):
    t=np.arange(int(len_s*sr))/sr; s=np.zeros(len(t))
    for f in freqs:
        for det in (-0.12,0.12):
            ph=(t*f*(1+det/100))%1; s+=2*ph-1
    s=lp(s/len(freqs)/2,0.04); e=np.minimum(1,t/0.4)*np.minimum(1,(len_s-t)/0.4); return s*e
def pluck(f,len_s=0.4):
    t,e=env(len_s,0.002,0.18); return (np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t))*e
N=lambda m:440*2**((m-69)/12)
chords=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,64]]
bar=4*beat; t=0.0; k=0
while t<dur:
    ch=chords[(k//2)%4]
    if k%2==0: add(pad([N(m) for m in ch],2*bar),t,0,0.16); add(pad([N(ch[0]-12)],2*bar),t,0,0.18)
    for b in range(4):
        tb=t+b*beat
        if k>=1 or b>=2: add(kick(),tb,0,0.9 if b in (0,2) else 0.45)
        if b in (1,3) and k>=1: add(clap(),tb,0.1,0.55)
        for h in range(2): add(hat(),tb+h*beat/2,-0.3 if h else 0.3,0.5 if k>=1 else 0.25)
        arp=[ch[0]+12,ch[1]+12,ch[2]+12,ch[3]+12]
        for s16 in range(2): add(pluck(N(arp[(b*2+s16)%4])),tb+s16*beat/2,0.4 if s16 else -0.4,0.12)
    t+=bar; k+=1
fade=int(1.2*sr); L[-fade:]*=np.linspace(1,0,fade); R[-fade:]*=np.linspace(1,0,fade)
m=max(np.abs(L).max(),np.abs(R).max()); L/=m/0.85; R/=m/0.85
st=np.empty(2*n,dtype=np.int16); st[0::2]=(L*32767).astype(np.int16); st[1::2]=(R*32767).astype(np.int16)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(st.tobytes()); w.close(); print('ok',dur)
