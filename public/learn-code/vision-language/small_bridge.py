"""A small bridge from frozen CLIP to frozen GPT-2: train one linear map, then ask with the right and with another picture."""
import math
import time

import numpy as np
import torch
import torch.nn.functional as F
from transformers import CLIPModel, GPT2LMHeadModel, GPT2TokenizerFast

import scenes as S

device = "cpu"                           # set to "cuda" if you have a graphics card
ROWS, STEPS, BATCH = 4, 400, 32
torch.manual_seed(0)
start = time.time()

clip = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").to(device).eval()
gpt = GPT2LMHeadModel.from_pretrained("gpt2").to(device).eval().requires_grad_(False)
token = GPT2TokenizerFast.from_pretrained("gpt2")

used = set()
train, test = S.make_split(1000, 101, used), S.make_split(200, 102, used)


@torch.no_grad()
def look(scenes):                        # 512 numbers for each picture
    mean = torch.tensor([.48145466, .4578275, .40821073]).view(3, 1, 1)
    std = torch.tensor([.26862954, .26130258, .27577711]).view(3, 1, 1)
    out = []
    for i in range(0, len(scenes), 32):
        x = torch.tensor(np.stack([np.asarray(S.draw_scene(s)) for s in scenes[i:i + 32]])).permute(0, 3, 1, 2) / 255
        out.append(clip.visual_projection(clip.vision_model(pixel_values=((x - mean) / std).to(device)).pooler_output))
    return torch.cat(out)


seen, new = look(train), look(test)
mean, spread = seen.mean(0), seen.std(0)
seen, new = (seen - mean) / spread, (new - mean) / spread

bridge = torch.nn.Linear(512, ROWS * 768).to(device)          # the only trained part
torch.nn.init.normal_(bridge.weight, std=.14 / math.sqrt(512))
torch.nn.init.zeros_(bridge.bias)


def ask(rng, scenes, i):                 # half the questions about a color, half about presence
    if rng.random() < .5:
        kind, x = "color", scenes[i]["objects"][rng.integers(3)]["shape"]
    else:
        kind, x = "presence", int(rng.integers(6))
    return kind, S.ask(kind, x), " " + S.answer(scenes[i], kind, x)


def next_word_scores(pictures, questions):
    ids = [token(q)["input_ids"] for q in questions]
    padded = torch.full((len(ids), max(map(len, ids))), token.eos_token_id)
    for row, t in zip(padded, ids):
        row[:len(t)] = torch.tensor(t)
    rows = bridge(pictures).view(-1, ROWS, 768)                # picture rows first, then the words
    hidden = gpt.transformer(inputs_embeds=torch.cat([rows, gpt.transformer.wte(padded.to(device))], 1)).last_hidden_state
    last = torch.tensor([ROWS + len(t) - 1 for t in ids])      # the place that predicts the answer
    return gpt.lm_head(hidden[torch.arange(len(ids)), last])


rng = np.random.default_rng(0)
opt = torch.optim.AdamW(bridge.parameters(), lr=3e-3)
plan = torch.optim.lr_scheduler.OneCycleLR(opt, 3e-3, total_steps=STEPS)
for step in range(STEPS):
    who = rng.integers(len(train), size=BATCH)
    _, questions, words = zip(*(ask(rng, train, i) for i in who))
    target = torch.tensor([token(w)["input_ids"][0] for w in words]).to(device)
    loss = F.cross_entropy(next_word_scores(seen[who], questions), target)
    opt.zero_grad()
    loss.backward()
    opt.step()
    plan.step()
    if step % 100 == 0 or step == STEPS - 1:
        print(f"step {step:3d}  loss {loss.item():.2f}")

kinds, questions, words = zip(*(ask(rng, test, i) for i in range(200)))
with torch.no_grad():
    own = [token.decode(t) for t in next_word_scores(new, questions).argmax(1)]
    other = [token.decode(t) for t in next_word_scores(new.roll(1, 0), questions).argmax(1)]
for kind in ("color", "presence"):
    pick = [i for i in range(200) if kinds[i] == kind]
    right = lambda said: sum(said[i] == words[i] for i in pick)
    print(f"{kind:8s} {len(pick)} questions: right with its own picture {right(own)}, with another picture {right(other)}")
print(S.caption(test[0]).strip(), "|", questions[0], own[0])
print(f"{device}, {(time.time() - start) / 60:.1f} minutes")
