# Notre Château (départ à 0) : sous-titres ASS, narration un mot à la fois (règle du 2026-11-28).
import json, re
W = json.load(open("voix/words_v10.json", encoding="utf-8"))
clean = lambda w: re.sub(r"[.,:;!?]+$", "", w.replace("«", "").replace("»", "").replace("…", "").replace('"', "")).strip()
ts = lambda x: f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"
N = [dict(t=clean(w["w"]).lower(), s=w["s"], e=w["e"]) for w in W]; N = [c for c in N if c["t"]]
for k, c in enumerate(N):
    n = N[k + 1] if k + 1 < len(N) else None; c["s"] -= 0.03
    c["e"] = n["s"] - 0.03 if n and n["s"] - 0.03 - c["e"] < 0.25 else c["e"] + 0.22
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
Style: Boy,MonstreCaps,215,&H00FFFFFF,&H00FFFFFF,&H00E8782A,&H60000000,0,0,0,0,100,100,2,0,1,16,8,5,140,140,0,1
Style: Mom,MonstreCaps,215,&H00FFFFFF,&H00FFFFFF,&H00B060FF,&H60000000,0,0,0,0,100,100,2,0,1,16,8,5,140,140,0,1
"""
with open("caps_v1.ass", "w", encoding="utf-8") as f:
    f.write(head + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    for c in N:
        size = 150 if len(c["t"]) > 14 else 175 if len(c["t"]) > 11 else 230
        f.write(f"Dialogue: 0,{ts(max(0, c['s']))},{ts(c['e'])},Cap,,0,0,0,,{{\\be2\\pos(1080,2573)\\fs{size}\\fscx135\\fscy135\\t(0,180,\\fscx100\\fscy100)}}{c['t']}\n")
print(len(N), "mots")
