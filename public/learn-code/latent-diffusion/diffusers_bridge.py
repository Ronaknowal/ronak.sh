"""The lesson's pieces next to their counterparts in Hugging Face diffusers, without downloading
anything: every diffusers model here is built from a small configuration with random weights.

1. AutoencoderKL with three blocks has f = 4 and turns a 1 x 8 x 8 image into a 4 x 2 x 2
   latent, the same shape as the lesson's f = 4 autoencoder; its scaling_factor defaults to
   Stable Diffusion's 0.18215.
2. UNet2DConditionModel takes that latent, a step and a list of token vectors
   (encoder_hidden_states) and returns a tensor of the latent's shape: the same contract as
   the lesson's cross-attention network.
3. DDIMScheduler samples the lesson's trained f = 4 network (denoiser_f4.pt, written by
   latent_vs_pixel.py) and is compared with the scratch sampler in ldm_core.py.
"""
import inspect

import torch
from diffusers import AutoencoderKL, DDIMScheduler, StableDiffusionPipeline, UNet2DConditionModel

import diffusers
from ldm_core import Denoiser, Schedule, ddim_sample, linear_betas

print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")
torch.manual_seed(0)

vae = AutoencoderKL(in_channels=1, out_channels=1, latent_channels=4, block_out_channels=(32, 32, 32),
                    down_block_types=("DownEncoderBlock2D",) * 3, up_block_types=("UpDecoderBlock2D",) * 3,
                    norm_num_groups=8, sample_size=8)
image = torch.rand(2, 1, 8, 8) * 2 - 1
with torch.no_grad():
    posterior = vae.encode(image).latent_dist
    z = posterior.sample(generator=torch.Generator().manual_seed(1))
    back = vae.decode(z).sample
print(f"\n1. AutoencoderKL: image {tuple(image.shape)} -> latent {tuple(z.shape)} -> image {tuple(back.shape)}")
print(f"   posterior is a diagonal Gaussian: mean {tuple(posterior.mean.shape)}, std {tuple(posterior.std.shape)}")
print(f"   downsampling factor 2 ** (blocks - 1) = {2 ** (len(vae.config.block_out_channels) - 1)}")
print(f"   config.scaling_factor = {vae.config.scaling_factor} (a default; a trained VAE stores its own)")
source = inspect.getsource(StableDiffusionPipeline.__call__)
line = next(s.strip() for s in source.splitlines() if "vae.decode(latents" in s)
print(f"   StableDiffusionPipeline decodes with: {line[:78]}")

unet = UNet2DConditionModel(sample_size=2, in_channels=4, out_channels=4, layers_per_block=1,
                            block_out_channels=(32, 64), down_block_types=("CrossAttnDownBlock2D", "DownBlock2D"),
                            up_block_types=("UpBlock2D", "CrossAttnUpBlock2D"), cross_attention_dim=32,
                            norm_num_groups=8, attention_head_dim=8)
tokens = torch.randn(2, 3, 32)                       # 2 prompts, 3 token vectors of 32 numbers each
with torch.no_grad():
    out = unet(z, torch.tensor([500, 500]), encoder_hidden_states=tokens).sample
cross = [n for n, m in unet.named_modules() if n.endswith("attn2")]
print(f"\n2. UNet2DConditionModel: latent {tuple(z.shape)}, step, tokens {tuple(tokens.shape)} -> {tuple(out.shape)}")
print(f"   cross-attention layers (named attn2): {len(cross)}; parameters: {sum(p.numel() for p in unet.parameters()):,}")
print(f"   key projection of the first one maps {unet.get_submodule(cross[0]).to_k.in_features} "
      f"token numbers to {unet.get_submodule(cross[0]).to_k.out_features}")

sched = Schedule(linear_betas(1000))
net = Denoiser(4, sched.T)
net.load_state_dict(torch.load("denoiser_f4.pt"))
net.eval()
ours, _ = ddim_sample(net, sched, 540, (4, 2, 2), S=100, generator=torch.Generator().manual_seed(10))

lib = DDIMScheduler(num_train_timesteps=1000, beta_schedule="linear", beta_start=1e-4, beta_end=0.02,
                    clip_sample=False, set_alpha_to_one=True, timestep_spacing="trailing")
lib.set_timesteps(100)
x = torch.randn((540, 4, 2, 2), generator=torch.Generator().manual_seed(10))
with torch.no_grad():
    for step in lib.timesteps:
        eps = net(x, torch.full((540,), int(step) + 1))   # library timestep k is the lesson's step k + 1
        x = lib.step(eps, step, x, eta=0.0).prev_sample
print(f"\n3. DDIMScheduler with 100 steps visits {lib.timesteps[0].item()}, {lib.timesteps[1].item()}, ..., "
      f"{lib.timesteps[-1].item()} (the lesson's 1000, 990, ..., 10 minus one)")
print(f"   540 latents, scratch sampler against scheduler.step: largest difference {(ours - x).abs().max():.1e}")
