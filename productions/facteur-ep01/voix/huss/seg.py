import numpy as np, subprocess, sys, glob
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",p,"-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float)
for p in sorted(glob.glob("raw_*.wav")):
  x=load(p); n=480; e=np.sqrt(np.add.reduceat(x**2,np.arange(0,len(x),n))/n); db=20*np.log10(e+1e-9)
  # zcr per 10ms
  z=np.array([np.mean(np.abs(np.diff(np.sign(x[i:i+n]))))/2 for i in range(0,len(x),n)])
  on=db>db.max()-30; segs=[];i=0
  while i<len(on):
    if on[i]:
      j=i
      while j<len(on) and on[j]: j+=1
      if j-i>5: segs.append((i,j))
      i=j
    else: i+=1
  print(p,len(segs),[(round(a/100,2),round(b/100,2),round(float(z[a:a+3].mean()),2)) for a,b in segs])
