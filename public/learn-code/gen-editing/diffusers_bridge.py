"""The lesson's editing rules, checked on Hugging Face diffusers without any model weights.

Nothing is downloaded: the schedulers need no weights, and the pipelines' rules are read from the
installed library or run on random tensors.
"""
import inspect

import diffusers
import torch
from diffusers import (DDIMInverseScheduler, DDIMScheduler, RePaintScheduler, StableDiffusionImg2ImgPipeline,
                       StableDiffusionInpaintPipeline, StableDiffusionInstructPix2PixPipeline, UNet2DConditionModel)

torch.manual_seed(0)
torch.set_num_threads(4)
print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")

print("\n1. strength in image-to-image: how many of the 50 steps are run")
for strength in (0.2, 0.5, 0.8, 1.0):
    holder = type("Pipe", (), {"scheduler": DDIMScheduler()})()
    holder.scheduler.set_timesteps(50)
    steps, n = StableDiffusionImg2ImgPipeline.get_timesteps(holder, 50, strength, "cpu")
    print(f"   strength {strength}: {n:2} steps, from t = {int(steps[0])}")

print("\n2. RePaintScheduler: steps visited")
for S, jump, r in ((250, 10, 1), (250, 10, 10)):
    s = RePaintScheduler()
    s.set_timesteps(S, jump, r)
    t = s.timesteps
    print(f"   {S} steps, jump_length {jump}, jump_n_sample {r}: {len(t):,} entries, {int((t[1:] < t[:-1]).sum()):,} of the moves go down")

print("\n3. DDIMInverseScheduler up, then DDIMScheduler down, with an exact noise predictor")
print("   pixels are drawn from a normal distribution with standard deviation 0.5")
settings = dict(beta_schedule="linear", clip_sample=False, set_alpha_to_one=False)
x0 = 0.5 * torch.randn(4, 1, 8, 8, dtype=torch.float64)
for S in (10, 50, 250):
    up, down = DDIMInverseScheduler(**settings), DDIMScheduler(**settings)
    up.set_timesteps(S), down.set_timesteps(S)
    noise_in = lambda x, t: (1 - up.alphas_cumprod[t]).sqrt() * x / (0.25 * up.alphas_cumprod[t] + 1 - up.alphas_cumprod[t])
    x = x0
    for t in up.timesteps:
        x = up.step(noise_in(x, t), t, x).prev_sample
    top = x
    for t in down.timesteps:
        x = down.step(noise_in(x, t), t, x).prev_sample
    print(f"   {S:3} steps: standard deviation at the top {top.std():.3f}, RMS error after coming back {((x - x0) ** 2).mean().sqrt():.4f}")


def tiny(channels):
    return UNet2DConditionModel(sample_size=8, in_channels=channels, out_channels=4, block_out_channels=(16, 32), norm_num_groups=8,
                                down_block_types=("DownBlock2D", "CrossAttnDownBlock2D"), up_block_types=("CrossAttnUpBlock2D", "UpBlock2D"),
                                layers_per_block=1, cross_attention_dim=16, attention_head_dim=4)


print("\n4. input channels the pipelines ask of the U-Net")
for name, extra in (("text to image", 0), ("inpainting: mask 1 + masked image 4", 5), ("InstructPix2Pix: source image 4", 4)):
    print(f"   {name:<38} {4 + extra}   weights of the first layer: {tiny(4 + extra).conv_in.weight.numel():,}")

print("\n5. the guidance line of StableDiffusionInstructPix2PixPipeline")
source = inspect.getsource(StableDiffusionInstructPix2PixPipeline.__call__).split("\n")
at = next(i for i, line in enumerate(source) if "noise_pred.chunk(3)" in line)
print("\n".join("   " + line.strip() for line in source[at:at + 6]))
call = inspect.signature(StableDiffusionInstructPix2PixPipeline.__call__).parameters
print(f"   defaults: guidance_scale {call['guidance_scale'].default}, image_guidance_scale {call['image_guidance_scale'].default}")
print(f"   StableDiffusionInpaintPipeline default strength: {inspect.signature(StableDiffusionInpaintPipeline.__call__).parameters['strength'].default}")
