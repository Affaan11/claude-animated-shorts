import json, urllib.request, pathlib, sys
REF="787591f6a440423a9f21106a05637a57"
V={"A":"Heusse, heusse, heusse, heusse, heusse, heusse.","B":"Hœss, hœss, hœss, hœss, hœss, hœss.","C":"Heuss heuss heuss, heuss heuss heuss.","D":"Hass, hass, hass, hass, hass, hass."}
for k,t in V.items():
  for n in range(2):
    f=pathlib.Path(f"raw_{k}{n}.wav")
    if f.exists(): continue
    body={"text":t,"reference_id":REF,"format":"wav","normalize":True,"latency":"normal","temperature":0.9,"top_p":0.9}
    f.write_bytes(urllib.request.urlopen(urllib.request.Request("https://api.fish.audio/v1/tts",json.dumps(body).encode(),{"Content-Type":"application/json","Authorization":"Bearer proxy-injected","model":"s2.1-pro-free"}),timeout=300).read()); print(f,flush=True)
