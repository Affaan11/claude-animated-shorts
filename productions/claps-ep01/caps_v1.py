# Les Claps : sous-titres ASS. Narration : un mot à la fois (règle du 2026-11-28). Dialogues (entre « ») : MAJUSCULES, au-dessus de la narration,
# légèrement penchés, plusieurs mots à la fois, contour bleu (garçon) / rose (maman). CLAP : un par un, plus gros, contour rouge.
import json, re
W = json.load(open("voix/words_v2.json", encoding="utf-8"))
clean = lambda w: re.sub(r"[.,:;!?]+$", "", w.replace("«", "").replace("»", "").replace("…", "").replace('"', "")).strip()
ts = lambda x: f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"
# repérage des dialogues
dlg, inside, who, out = [], False, None, []
for k, w in enumerate(W):
    t = w["w"]
    if t.startswith("«"): inside = True; who = "boy" if clean(t).lower() == "maman" else "mom"; cur = []
    if inside: cur.append(k)
    else: out.append(k)
    if inside and t.endswith("»"): inside = False; dlg.append((who, cur))
# narration (un mot à la fois)
N = [dict(t=clean(W[k]["w"]), s=W[k]["s"], e=W[k]["e"]) for k in out]; N = [c for c in N if c["t"]]
for c in N: c["clap"] = c["t"].upper() == "CLAP"; c["t"] = "CLAP" if c["clap"] else c["t"].lower()
for k, c in enumerate(N):
    n = N[k + 1] if k + 1 < len(N) else None; c["s"] -= 0.03
    c["e"] = n["s"] - 0.03 if n and n["s"] - 0.03 - c["e"] < 0.25 else c["e"] + 0.22
# dialogues découpés en morceaux (phrase par phrase)
D = []
for who, idx in dlg:
    chunk = []
    for k in idx:
        chunk.append(k); t = W[k]["w"]
        if re.search(r"[.!?]»?$", t) and len(" ".join(clean(W[j]["w"]) for j in chunk)) > 6 or k == idx[-1]:
            words = " ".join(w2 for w2 in (W[j]["w"].replace("«", "").replace("»", "") for j in chunk) if w2.strip())
            words = re.sub(r"\s+([!?])", " \\1", words).upper()
            D.append(dict(who=who, t=words, s=W[chunk[0]]["s"] - 0.05, e=W[chunk[-1]]["e"])); chunk = []
for k, d in enumerate(D):
    n = D[k + 1] if k + 1 < len(D) else None; d["e"] = n["s"] - 0.02 if n and n["s"] - d["e"] < 0.6 else d["e"] + 0.3
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 2160
PlayResY: 3840
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,MonstreCaps,230,&H0000E9FF,&H0000E9FF,&H000A0A0A,&H60000000,0,0,0,0,100,100,2,0,1,12,7,5,100,100,0,1
Style: Clap,MonstreCaps,330,&H00FFFFFF,&H00FFFFFF,&H002A22D8,&H60000000,0,0,0,0,100,100,4,0,1,20,9,5,100,100,0,1
Style: Boy,MonstreCaps,150,&H00FFFFFF,&H00FFFFFF,&H00E8782A,&H60000000,0,0,0,0,100,100,2,0,1,14,7,5,160,160,0,1
Style: Mom,MonstreCaps,150,&H00FFFFFF,&H00FFFFFF,&H00B060FF,&H60000000,0,0,0,0,100,100,2,0,1,14,7,5,160,160,0,1
"""
with open("caps_v1.ass", "w", encoding="utf-8") as f:
    f.write(head + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    for c in N:
        if c["clap"]: f.write(f"Dialogue: 1,{ts(max(0, c['s']))},{ts(c['e'])},Clap,,0,0,0,,{{\\be2\\pos(1080,2540)\\frz{-6 + (int(c['s'] * 10) % 3) * 6}\\fscx160\\fscy160\\t(0,140,\\fscx100\\fscy100)}}CLAP\n"); continue
        size = 150 if len(c["t"]) > 14 else 175 if len(c["t"]) > 11 else 230
        f.write(f"Dialogue: 0,{ts(max(0, c['s']))},{ts(c['e'])},Cap,,0,0,0,,{{\\be2\\pos(1080,2573)\\fs{size}\\fscx135\\fscy135\\t(0,180,\\fscx100\\fscy100)}}{c['t']}\n")
    for d in D:
        st = "Boy" if d["who"] == "boy" else "Mom"; rot = 5 if d["who"] == "boy" else -5
        f.write(f"Dialogue: 2,{ts(d['s'])},{ts(d['e'])},{st},,0,0,0,,{{\\be2\\an5\\pos(1080,2180)\\frz{rot}\\fscx120\\fscy120\\t(0,160,\\fscx100\\fscy100)}}{d['t']}\n")
print(len(N), "mots ;", [(d["who"], d["t"]) for d in D])
