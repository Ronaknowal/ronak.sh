"""Draw every scene and store what frozen CLIP says about it (once)."""

import os
import sys, time, numpy as np, torch, scenes as S
from transformers import CLIPModel

dev = "cuda" if torch.cuda.is_available() else "cpu"
which = sys.argv[1] if len(sys.argv) > 1 else "all"

clip = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").to(dev).eval()
M = torch.tensor([0.48145466, 0.4578275, 0.40821073]).view(1, 3, 1, 1).to(dev)
D = torch.tensor([0.26862954, 0.26130258, 0.27577711]).view(1, 3, 1, 1).to(dev)
data = {"pilot": S.make_split(1000, 91, set())} if which == "pilot" else S.splits()
for name, scs in data.items():
    t = time.time()
    P, Q = [], []
    for i in range(0, len(scs), 64):
        x = (
            torch.tensor(np.stack([np.asarray(S.draw_scene(s)) for s in scs[i : i + 64]]))
            .to(dev)
            .permute(0, 3, 1, 2)
            .float()
            / 255
        )
        with torch.no_grad():
            v = clip.vision_model(pixel_values=(x - M) / D, output_hidden_states=True)
            P.append(clip.visual_projection(v.pooler_output).float().cpu().numpy())
            Q.append(v.hidden_states[-2][:, 1:].half().cpu().numpy())
    for nm, a in (("pooled", np.concatenate(P)), ("patch", np.concatenate(Q))):
        np.save(f"f_{name}_{nm}.tmp.npy", a)
        os.replace(f"f_{name}_{nm}.tmp.npy", f"f_{name}_{nm}.npy")
    print(name, len(scs), np.concatenate(Q).shape, f"{time.time()-t:.0f}s", flush=True)
