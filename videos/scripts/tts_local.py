"""Voice-over for the story video with Kokoro (local, free): one WAV per scene and language.

Setup (once):
    pip install kokoro-onnx soundfile
    mkdir -p ~/.cache/kokoro && cd ~/.cache/kokoro
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Run:
    python3 scripts/tts_local.py            # all scenes, en + es
    python3 scripts/tts_local.py es s07-story
"""
import json, os, subprocess, sys
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[1]
CFG = json.loads((ROOT / "scripts" / "vo.json").read_text())
OUT = ROOT / "public" / "vo"
MODEL = Path(os.environ.get("KOKORO_DIR", "~/.cache/kokoro")).expanduser()


def main() -> None:
    k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))
    langs = [sys.argv[1]] if len(sys.argv) > 1 else ["en", "es"]
    only = set(sys.argv[2:])
    for lang in langs:
        (OUT / lang).mkdir(parents=True, exist_ok=True)
        index_file = OUT / f"{lang}.json"
        index = json.loads(index_file.read_text()) if (index_file.exists() and only) else {}
        for sc in CFG["scenes"]:
            if only and sc["id"] not in only:
                continue
            samples, sr = k.create(sc[lang], voice=CFG["voice"][lang], speed=CFG["speed"][lang], lang=CFG["lang"][lang])
            raw = OUT / lang / f"{sc['id']}.raw.wav"
            out = OUT / lang / f"{sc['id']}.wav"
            sf.write(raw, samples, sr)
            # trim edges, warm it up a touch, and normalise to -16 LUFS for video
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                 "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
                 "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,"
                 "highpass=f=70,lowshelf=g=1.5:f=200,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", str(out)],
                check=True,
            )
            raw.unlink()
            dur = float(subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]).decode())
            index[sc["id"]] = {"file": f"vo/{lang}/{sc['id']}.wav", "seconds": round(dur, 3), "text": sc[lang]}
            print(f"{lang} {sc['id']}: {dur:.2f}s")
        index_file.write_text(json.dumps(index, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
