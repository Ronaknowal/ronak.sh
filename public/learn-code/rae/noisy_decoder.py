"""Does it help to train the decoder on slightly noisy latents?

For the frozen features, decoders are trained with noise sizes |N(0, tau^2)| for four tau and two
seeds. Each decodes (a) the clean latents of the held-out images and (b) the same latents drawn by
the three trained networks features-w64-s4. Needs latents.pt, stage-one.pt, runs/; writes
noisy-decoder.json and the decoders into runs/."""
import json
import os

import numpy as np
import torch

from encoders import train_decoder
from ldm_core import as_images
from rae_core import Decoder
from stage_two import decode, draw, held, pixels, score, train

torch.set_num_threads(1)
saved = torch.load("latents.pt")["features"]
drawn = [draw("features-w64-s4", seed) for seed in (1, 2, 3)]
out = []
print("        held-out images decoded          540 drawn latents decoded, mean of 3 networks")
print("tau  seed  RMSE    reader Frechet   reader Frechet   pixel Frechet   right digit")
for tau in (0.0, 0.2, 0.4, 0.8):
    for seed in (1, 2):
        path = f"runs/decoder-{tau}-{seed}.pt"
        if not os.path.exists(path):
            torch.save(train_decoder(saved["train"], tau=tau, seed=seed).state_dict(), path)
        dec = Decoder(64)
        dec.load_state_dict(torch.load(path))
        back = decode(dec.eval(), saved["held"])
        rmse, clean = float(np.sqrt(((back - pixels[held]) ** 2).mean())), score(back)
        gen = [score(decode(dec, z)) for z in drawn]
        mean = {k: float(np.mean([g[k] for g in gen])) for k in gen[0]}
        out.append({"tau": tau, "seed": seed, "rmse": round(rmse, 4), "clean": round(clean["reader"], 3),
                    "reader": [round(g["reader"], 3) for g in gen], "pixel": [round(g["pixel"], 4) for g in gen]})
        print(f"{tau:3.1f}   {seed}    {rmse:6.4f}      {clean['reader']:5.2f}            {mean['reader']:5.2f}          {mean['pixel']:6.3f}         {mean['right']:.3f}", flush=True)
with open("noisy-decoder.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved noisy-decoder.json")
