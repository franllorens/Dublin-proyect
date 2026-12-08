"""Background music with Google Lyria 3 via OpenRouter (streamed MP3).

    python3 scripts/music.py public/music/saas.mp3 "prompt..."
"""
import base64, json, os, sys, urllib.request

KEY = os.environ.get("OPENROUTER_API_KEY", "proxy-injected")
out, prompt = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "google/lyria-3-pro-preview"
body = {"model": model, "modalities": ["audio", "text"], "messages": [{"role": "user", "content": prompt}], "stream": True}
req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
                             headers={"content-type": "application/json", "authorization": f"Bearer {KEY}"})
chunks = []
with urllib.request.urlopen(req, timeout=900) as r:
    for line in r:
        line = line.decode(errors="ignore").strip()
        if not line.startswith("data:") or line == "data: [DONE]":
            continue
        try:
            ev = json.loads(line[5:])
        except json.JSONDecodeError:
            continue
        if ev.get("error"):
            sys.exit(f"error: {ev['error']}")
        for ch in ev.get("choices", []):
            a = (ch.get("delta") or {}).get("audio") or {}
            if a.get("data"):
                chunks.append(a["data"])
raw = b"".join(base64.b64decode(c) for c in chunks)
open(out, "wb").write(raw)
print(out, len(raw), "bytes")
