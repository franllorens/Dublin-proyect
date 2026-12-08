import json, sys, base64, urllib.request, wave
text, out, voice = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'ash')
body = {
  "model": "openai/gpt-audio",
  "modalities": ["text", "audio"],
  "audio": {"voice": voice, "format": "pcm16"},
  "stream": True,
  "messages": [
    {"role": "system", "content": "Sos un locutor argentino de publicidad para redes sociales. Leé en voz alta EXACTAMENTE el texto que te pasan, palabra por palabra, sin agregar ni quitar nada, sin saludar ni comentar. Acento rioplatense de Buenos Aires, con voseo. Tono cálido, enérgico y cercano, ritmo ágil de reel, con pausas naturales en las comas y los puntos suspensivos."},
    {"role": "user", "content": "Texto a leer:\n" + text},
  ],
}
req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
  headers={"Content-Type": "application/json", "Authorization": "Bearer dummy"})
pcm = bytearray(); transcript = ''
with urllib.request.urlopen(req, timeout=180) as r:
  for line in r:
    line = line.decode().strip()
    if not line.startswith('data:') or line == 'data: [DONE]': continue
    d = json.loads(line[5:])
    if 'error' in d: print(d); sys.exit(1)
    for ch in d.get('choices', []):
      a = ch.get('delta', {}).get('audio') or {}
      if a.get('data'): pcm += base64.b64decode(a['data'])
      if a.get('transcript'): transcript += a['transcript']
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(bytes(pcm)); w.close()
print(round(len(pcm) / 48000, 2), 's |', transcript)
