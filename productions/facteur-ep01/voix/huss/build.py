import numpy as np, subprocess, torch, torchaudio.functional as AF, wave
class sf:
  @staticmethod
  def write(p,y,sr):
    w=wave.open(p,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
def lpc(v,order):
  r=np.correlate(v,v,'full')[len(v)-1:len(v)+order+1]; R=np.array([[r[abs(i-j)] for j in range(order)] for i in range(order)])+np.eye(order)*r[0]*1e-6
  return np.concatenate([[1],np.linalg.solve(R,-r[1:order+1])])
def allpole(a,x):
  t=torch.tensor(x,dtype=torch.float64)[None]; b=torch.zeros(len(a),dtype=torch.float64); b[0]=1
  return AF.lfilter(t,torch.tensor(a),b,clamp=False)[0].numpy()
def band(x,sr):
  t=torch.tensor(x,dtype=torch.float64)[None]; t=AF.highpass_biquad(t,sr,700); t=AF.lowpass_biquad(t,sr,7000); return t[0].numpy()
SR=48000
def load(p,af=None): return np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",p]+(["-af",af] if af else [])+["-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float)
def sylls(p,segs,tempo=1.18):
  x=load(p,f"atempo={tempo}"); out=[]
  for a,b in segs:
    s=x[int(a/tempo*SR)-int(0.01*SR):int(b/tempo*SR)+int(0.02*SR)].copy(); f=int(0.006*SR); s[:f]*=np.linspace(0,1,f); s[-int(0.03*SR):]*=np.linspace(1,0,int(0.03*SR)); out.append(s)
  return out
rng=np.random.default_rng(3)
def addH(s,lvl=0.16,dur=0.075):
  # souffle « h » : bruit filtré par l'enveloppe spectrale (LPC) du début de la voyelle
  i=np.argmax(np.abs(s)>0.2*np.abs(s).max()); v=s[i+int(0.02*SR):i+int(0.06*SR)]
  a=lpc(v*np.hanning(len(v)),16); n=int(dur*SR); h=allpole(a,rng.standard_normal(n+400))[400:]
  h=band(h,SR); env=np.sin(np.linspace(0,np.pi/2,n))**1.5
  h=h/np.abs(h).max()*np.abs(s).max()*lvl*env
  ov=int(0.025*SR); out=np.concatenate([h,np.zeros(len(s)-ov)]); out[n-ov:n-ov+len(s)]+=s
  return out
def place(syl,period=0.36,group_gap=0.1,lead=0.15):
  T=[lead+i*period+(group_gap if i>=3 else 0) for i in range(6)]
  y=np.zeros(int((T[-1]+0.8)*SR))
  for t,s in zip(T,syl): k=int(t*SR); y[k:k+len(s)]+=s
  return y/np.abs(y).max()*0.85
A=sylls("raw_A0.wav",[(0.04,0.43),(0.48,0.86),(0.92,1.31),(1.37,1.73),(1.79,2.18),(2.21,2.61)])
D=sylls("raw_D0.wav",[(0.02,0.46),(0.56,0.94),(1.03,1.37),(1.42,1.74),(1.81,2.19),(0.56,0.94)])
sf.write("huss_A_heusse_avecH.wav",place([addH(s) for s in A]),SR)
sf.write("huss_B_hasse_avecH.wav",place([addH(s) for s in D]),SR)
sf.write("huss_C_heusse_sansH.wav",place(A),SR)
sf.write("huss_A_gap.wav",place([addH(s) for s in A],group_gap=0.32),SR)
