"""Original festive-pop track + SFX + the party clip's real sound -> out/mix.wav
Everything is synthesised here, so there is no third-party music to license. 120 BPM: 1 beat = 0.5 s."""
import numpy as np, sys, os, wave, subprocess
from scipy.signal import butter, sosfilt
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR=48000; DUR=25.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
def bus(): return np.zeros((N,2))
def add(b,s,t,g=1,pan=0):
    i=int(t*SR)
    if i>=N or i<0: return
    s=s[:N-i]; b[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)*1.414
def T(d): return np.arange(int(d*SR))/SR
def flt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x,axis=0)
def m(n): return 440*2**((n-69)/12)
noise=lambda d: rng.standard_normal(int(d*SR))
# --- instruments
def kick(): t=T(.32); return np.sin(2*np.pi*(48*t+ 95/28*(1-np.exp(-28*t))))*np.exp(-9*t)+.25*flt(noise(.32),2500,'hp')*np.exp(-300*t)
def clap(): t=T(.25); e=sum(np.where(t>=o,np.exp(-(t-o)*(90 if o<.02 else 22)),0) for o in(0,.011,.022)); return flt(noise(.25),(900,5200),'bp')*e*.75
def hat(d=.05): return flt(noise(d),8000,'hp')*np.exp(-T(d)*70)
def sleigh():
    t=T(.16); x=sum(np.sin(2*np.pi*f*t+rng.random()*6) for f in(5230,6120,7040,8210,9400)); return (x*.1+flt(noise(.16),6500,'hp')*.35)*np.exp(-24*t)*np.minimum(1,t*300)
def bell(n,d=1.3):
    t=T(d); f=m(n); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,3.2),(2,.35,4.5),(3.01,.2,7),(5.4,.12,11)))
def bass(n,d):
    t=T(d); f=m(n); x=sum(np.sin(2*np.pi*f*h*t)/h for h in range(1,7)); return np.tanh(flt(x,520,'lp')*1.3)*np.minimum(1,t*150)*np.minimum(1,(d-t)*60)
def stab(ns,d=.3):
    t=T(d); x=sum(sum(np.sin(2*np.pi*m(n)*(1+dt)*h*t)/h for h in range(1,9)) for n in ns for dt in(-.003,.003)); return flt(x,3200,'lp')*np.exp(-9*t)*np.minimum(1,t*400)*.13
def pad(ns,d):
    t=T(d); x=sum(np.sin(2*np.pi*m(n)*(1+dt)*t) for n in ns for dt in(-.004,.004)); return x*np.minimum(1,t*5)*np.minimum(1,(d-t)*5)*.05
# --- arrangement: I vi IV V in C, one chord per bar (2 s)
CH=[(48,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[59,62,67])]
MEL=[[(0,79),(.5,76),(1,79),(1.5,84),(2.5,83),(3,79)],[(0,81),(1,76),(1.5,79),(2,81),(3,84)],[(0,81),(.5,84),(1,86),(2,84),(3,81)],[(0,83),(.5,81),(1,83),(1.5,86),(2.5,88),(3,86),(3.5,83)]]
mus,drm=bus(),bus()
for b in range(11):
    t0=b*2.0; root,ch=CH[b%4]
    full = not (b==7)            # breathe on the group photo (14-16 s)
    for k in range(4):
        tb=t0+k*.5
        if tb>=22: break
        if full: add(drm,kick(),tb,.85)
        if full and k%2==1: add(drm,clap(),tb,.55)
        for h in(0,.25): add(drm,sleigh(),tb+h,.34 if h else .5,.25)
        if full:
            add(drm,hat(),tb+.25,.35,-.3); add(mus,stab(ch),tb+.25,.75,-.15)
            add(mus,bass(root-12,.22),tb,.42); add(mus,bass(root,.2),tb+.25,.3)
    add(mus,pad([n for n in ch]+[ch[0]+12],2.0),t0,1.0)
    for bt,n in MEL[b%4]:
        if t0+bt*.5<22: add(mus,bell(n),t0+bt*.5,.27,.15); add(mus,bell(n-12,.8),t0+bt*.5,.1,-.2)
# ending: hit + ring-out
add(drm,kick(),22,.9); add(drm,clap(),22,.5); add(mus,pad([48,60,64,67,72],3.0),22,1.6); add(mus,bass(36,1.4),22,.4)
for i,n in enumerate((72,76,79,84,88)): add(mus,bell(n,2.4),22+i*.125,.28,(-.3+.15*i))
for i,n in enumerate((84,79,91)): add(mus,bell(n,1.6),23.5+i*.25,.2)
for k in range(8): add(drm,sleigh(),22+k*.25,.4*(1-k/9),.2)
# --- sound effects
fx=bus()
def shutter(): 
    o=np.zeros(int(.16*SR)); 
    for a,g in((0,1),(.055,.75)): 
        n=flt(noise(.03),(1800,9000),'bp')*np.exp(-T(.03)*160)*g; i=int(a*SR); o[i:i+len(n)]+=n
    return o
def popf(): t=T(.09); return np.sin(2*np.pi*(380*t+2600*t*t))*np.exp(-38*t)
def whoosh(d=.45): t=T(d); return flt(noise(d),(500,4500),'bp')*np.sin(np.pi*t/d)**2*.8
def paper(d=.4): t=T(d); e=np.repeat(rng.random(int(d*90)+1),int(SR/90)+1)[:len(t)]; return flt(noise(d),2600,'hp')*e*np.sin(np.pi*t/d)*.9
def spark():
    o=np.zeros(int(.9*SR))
    for i,n in enumerate((96,100,103,108,112)): b=bell(n,.5)*.5; j=int(i*.055*SR); o[j:j+len(b)]+=b[:len(o)-j]
    return o
SH=[0,.5,1,1.25,1.5,1.75,2,2.25,2.5, 4,4.5, 7,8.5,9,9.5, 10,10.5,11,11.5,12,12.5,13, 14,14.25,14.5,14.75,15.5, 18,18.25,18.5, 21,21.25,21.5,21.75]
for t in SH: add(fx,shutter(),t,.6,rng.uniform(-.3,.3))
for t in(1.5,7,15.5,19.25,22): add(fx,whoosh(.5),t-.3,.35)
for t in(2.82,5.82,9.82,13.82,17.82): add(fx,paper(.45),t,.5); add(fx,whoosh(.4),t,.25)
for t in(3.25,3.75,4.25,5.25,6.25,6.5,8.25,9.25,9.75,10.75,11.75,12.75,16.5,16.75,17,18.75,20,20.25,22.75,23,23.25): add(fx,popf(),t,.38,rng.uniform(-.5,.5))
for t in(1.75,15.6,19.4,22.4): add(fx,spark(),t,.3,.2)
# --- real sound from the party clip: (timeline start, source in, source out, speed)
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
src=flt(np.frombuffer(raw,'<f4').astype(float),160,'hp'); src/=np.percentile(np.abs(src),99.5)
amb=bus(); duck=np.ones(N)
for t0,a,d,g,dk in((3,.4,1.0,.3,.8),(6,9.9,1.0,.32,.75),(7.5,12.0,1.5,.4,.62),(19.25,14.6,1.6,.42,.5)):
    s=src[int(a*SR):int((a+d)*SR)].copy(); e=int(.06*SR); s[:e]*=np.linspace(0,1,e); s[-e:]*=np.linspace(1,0,e)
    add(amb,np.tanh(s*1.2),t0,g); i,j=int(t0*SR),int((t0+d)*SR); duck[i:j]=dk
k=int(.12*SR); duck=np.convolve(np.pad(duck,k,'edge'),np.ones(k)/k,'same')[k:-k][:N,None]
# light room reverb on music + sparkle
ir=(rng.standard_normal((int(1.1*SR),2))*np.exp(-T(1.1)*5)[:,None]); ir=flt(flt(ir,300,'hp'),6000,'lp'); ir/=np.sqrt((ir**2).sum(0))
F=2**21; wet=np.fft.irfft(np.fft.rfft(mus+.4*fx,F,axis=0)*np.fft.rfft(ir,F,axis=0),F,axis=0)[:N]
mix=(mus+.16*wet+drm*.72)*duck*.62+fx*.6+amb
mix=np.tanh(mix*1.05/np.percentile(np.abs(mix),99.9)*.9)
f=int(.35*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open(R+'/out/mix_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32000).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',R+'/out/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),R+'/out/mix.wav'],check=True); os.remove(R+'/out/mix_raw.wav')
