"""Packs the samples of the two sound files into one JSON file, which the lesson's play buttons read."""
import base64
import json
import wave

out = {}
for name in ("usual", "raised"):
    with wave.open(f"voice-7-{name}.wav") as f:
        out["rate"] = f.getframerate()
        out[name] = base64.b64encode(f.readframes(f.getnframes())).decode()     # 16-bit samples, low byte first
with open("voice-7.json", "w") as f:
    json.dump(out, f)
print("wrote voice-7.json")
