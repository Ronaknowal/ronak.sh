"""Classifier-free guidance with Hugging Face diffusers, against the scratch code.

1. diffusers' LabelEmbedding drops class labels for guidance the same way drop_labels
   does: a dropped label becomes one extra index, num_classes.
2. The three-class network saved by guide_2d.py is sampled by DDIMScheduler with the
   guidance line of diffusers' class-conditional DiT pipeline, and by the scratch loop.
3. diffusers' rescale_noise_cfg against the scratch rescale().
4. The guidance defaults of two pipelines, read from their signatures (no weights are
   loaded: nothing is downloaded).
"""
import inspect
import json

import torch
from diffusers import DDIMScheduler, DiTPipeline, StableDiffusionPipeline
from diffusers.models.embeddings import LabelEmbedding
from diffusers.pipelines.stable_diffusion.pipeline_stable_diffusion import rescale_noise_cfg

import diffusers
from cfg_core import CondEpsNet, drop_labels, guided, rescale
from ddim_core import ddim_sample, timesteps
from ddpm_core import Schedule, linear_betas

print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")

# 1. Label dropout.
torch.manual_seed(0)
embed = LabelEmbedding(num_classes=3, hidden_size=4, dropout_prob=0.2).train()
labels = torch.randint(0, 3, (100000,))
dropped = embed.token_drop(labels)
mine = drop_labels(labels, 0.2, 3, generator=torch.Generator().manual_seed(0))
print(f"\nLabelEmbedding: table of {embed.embedding_table.num_embeddings} rows for 3 classes; "
      f"dropped labels become {sorted(set(dropped.tolist()) - set(labels.tolist()))}")
print(f"share dropped: diffusers {(dropped == 3).float().mean():.4f}, scratch {(mine == 3).float().mean():.4f}")

# 2. Guided sampling with the scheduler and the pipeline's guidance line.
saved = json.load(open("cfg-2d-model.json"))
model = CondEpsNet(dim=2, T=saved["T"], n_classes=saved["n_classes"], hidden=128, depth=3)
for layer, w in zip([m for m in model.net if isinstance(m, torch.nn.Linear)], saved["layers"]):
    layer.weight.data = torch.tensor(w["w"], dtype=torch.float32)
    layer.bias.data = torch.tensor(w["b"], dtype=torch.float32)
model.eval()
sched = Schedule(linear_betas(1000))
x_T = torch.randn(2000, 2, generator=torch.Generator().manual_seed(6))
cls = torch.zeros(2000, dtype=torch.long)
null = torch.full((2000,), 3, dtype=torch.long)


@torch.no_grad()
def library(scale, n_steps=50):
    lib = DDIMScheduler(num_train_timesteps=1000, beta_schedule="linear", beta_start=1e-4, beta_end=0.02,
                        clip_sample=False, timestep_spacing="trailing")
    lib.set_timesteps(n_steps)
    x = x_T
    for step in lib.timesteps:
        t = torch.full((4000,), int(step) + 1)  # paper step = library timestep + 1
        out = model(torch.cat([x, x]), t, torch.cat([cls, null]))
        cond_eps, uncond_eps = torch.split(out, 2000, dim=0)  # the DiT pipeline's order
        eps = uncond_eps + scale * (cond_eps - uncond_eps)  # the pipeline's guidance line
        x = lib.step(eps, step, x).prev_sample
    return x


for scale in (1.0, 3.0):
    ours = ddim_sample(guided(model, cls, scale), sched, x_T, timesteps(1000, 50))
    theirs = library(scale)
    print(f"guidance scale {scale}: scratch loop against DDIMScheduler, largest difference {(ours - theirs).abs().max():.1e}; "
          f"centre of the samples ({theirs.mean(0)[0]:.3f}, {theirs.mean(0)[1]:.3f})")

# 3. Guidance rescale.
g = torch.Generator().manual_seed(7)
e_cond, e_null = torch.randn(5, 64, generator=g), torch.randn(5, 64, generator=g)
e_guided = e_null + 5.0 * (e_cond - e_null)
print(f"\nrescale_noise_cfg against scratch rescale (phi = 0.7): largest difference "
      f"{(rescale_noise_cfg(e_guided, e_cond, guidance_rescale=0.7) - rescale(e_guided, e_cond, 0.7)).abs().max():.1e}")
print(f"standard deviation of each prediction: conditional {e_cond.std(1).mean():.3f}, guided {e_guided.std(1).mean():.3f}, "
      f"rescaled {rescale(e_guided, e_cond, 0.7).std(1).mean():.3f}")

# 4. Defaults.
for pipe in (StableDiffusionPipeline, DiTPipeline):
    p = inspect.signature(pipe.__call__).parameters
    rest = f", guidance_rescale = {p['guidance_rescale'].default}" if "guidance_rescale" in p else ""
    print(f"{pipe.__name__}: guidance_scale = {p['guidance_scale'].default}{rest}")
