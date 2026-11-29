# voix_off_v4 = v3 avec les HUSS remplacés (« heusse » + léger H, x1,4 ; bloc 1 resserré et centré sur l'ancien, bloc 2 aux mêmes instants)
import json, sys, numpy as np, subprocess, wave, pathlib
H = pathlib.Path(__file__).parent; sys.path.insert(0, str(H)); import os; os.chdir(H)
src = open("build.py").read().split("A=sylls")[0]; exec(src)
TEMPO = 1.18 * 1.4
def syl2(p, segs): return [addH(s) for s in sylls(p, segs, TEMPO)]
A0 = syl2("raw_A0.wav", [(0.04,0.43),(0.48,0.86),(0.92,1.31),(1.37,1.73),(1.79,2.18),(2.21,2.61)])
A1 = syl2("raw_A1.wav", [(0.03,0.4),(0.52,0.9),(1.0,1.38),(1.48,1.84),(1.94,2.3),(2.41,2.78)])
ONSET = (0.075 - 0.025)  # le « h » commence avant la voyelle ; le bloc est calé sur l'attaque
v = load("../voix_off_v3.wav"); W = json.load(open("../words_v3.json"))
hu = [i for i, w in enumerate(W) if w["w"].upper().startswith("HUSS")]
def rms(x): return np.sqrt((x ** 2).mean())
ref = np.mean([rms(v[int(W[i]["s"] * SR):int(W[i]["e"] * SR)]) for i in hu])
gain = ref / np.mean([rms(s[int(0.03 * SR):]) for s in A0])
# bloc 1 : 6 HUSS, rythme validé (x1,4, pause entre les deux séries), centré sur l'ancien bloc
rel = np.array([0, 0.36, 0.72, 1.40, 1.76, 2.12]) / 1.4
b0, b1 = W[hu[0]]["s"], W[hu[5]]["e"]; span = rel[-1] + len(A0[5]) / SR
st = b0 + ((b1 - b0) - span) / 2
z0, z1 = W[hu[0] - 1]["e"] + 0.05, W[hu[5] + 1]["s"] - 0.05; v[int(z0 * SR):int(z1 * SR)] = 0
new = []
for k, s in enumerate(A0):
    t = st + rel[k]; i = int(t * SR); v[i:i + len(s)] += s * gain; new.append((round(t + ONSET / 1.4, 3), round(t + len(s) / SR - 0.03, 3)))
# bloc 2 : 9 HUSS aux mêmes instants (tremblements déjà calés)
z0, z1 = W[hu[6] - 1]["e"] + 0.05, W[hu[-1] + 1]["s"] - 0.05; v[int(z0 * SR):int(z1 * SR)] = 0
pool = A1 + A0[::-1]
for k, i in enumerate(hu[6:]):
    s = pool[k]; t = W[i]["s"] - ONSET / 1.4; j = int(t * SR); v[j:j + len(s)] += s * gain
W2 = [dict(w) for w in W]
for k, i in enumerate(hu[:6]): W2[i]["s"], W2[i]["e"] = new[k]
json.dump(W2, open("../words_v4.json", "w"), ensure_ascii=False)
sf.write("../voix_off_v4.wav", np.clip(v, -1, 1), SR)
print("H1", [w[0] for w in new], "gain", round(gain, 2))
