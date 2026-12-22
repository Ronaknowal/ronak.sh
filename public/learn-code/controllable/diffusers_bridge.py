"""The lesson's three side networks as they appear in diffusers. Needs no download.

Small models are built from configurations with random weights, to check behaviour; the
Stable Diffusion v1.5 shapes are built on PyTorch's "meta" device, which stores no numbers,
only to count parameters.
"""
import diffusers
import torch
from diffusers import ControlNetModel, MultiControlNetModel, T2IAdapter, UNet2DConditionModel

torch.manual_seed(0)
small = dict(sample_size=8, in_channels=4, out_channels=4, block_out_channels=(32, 64), layers_per_block=1, norm_num_groups=8,
             cross_attention_dim=32, attention_head_dim=4, down_block_types=("CrossAttnDownBlock2D", "DownBlock2D"),
             up_block_types=("UpBlock2D", "CrossAttnUpBlock2D"))
unet = UNet2DConditionModel(**small)
control = ControlNetModel.from_unet(unet, conditioning_embedding_out_channels=(16, 32))
print(f"diffusers {diffusers.__version__}, torch {torch.__version__}\n")

print("1. ControlNetModel.from_unet")
copied = all(torch.equal(a, b) for a, b in zip(unet.down_blocks.parameters(), control.down_blocks.parameters()))
print(f"   encoder weights equal the U-Net's: {copied}")
z, t, words = torch.randn(2, 4, 8, 8), 500, torch.randn(2, 5, 32)
picture = torch.rand(2, 3, 16, 16)                          # the condition is an image; its encoder halves it once here
down, mid = control(z, t, words, picture, return_dict=False)
print(f"   residuals for {len(down)} skips and the middle block, largest value {max(float(r.abs().max()) for r in (*down, mid)):.1f}")
plain = unet(z, t, words).sample
steered = unet(z, t, words, down_block_additional_residuals=down, mid_block_additional_residual=mid).sample
print(f"   largest change of the prediction before training: {float((plain - steered).detach().abs().max()):.1e}")

unet.requires_grad_(False)
opt = torch.optim.SGD(control.parameters(), lr=0.1)
noise = torch.randn_like(z)
print("   largest gradient:   output zero convs   copied encoder   last conv of the picture encoder")
for k in range(3):
    opt.zero_grad()
    d, m = control(z, t, words, picture, return_dict=False)
    ((noise - unet(z, t, words, down_block_additional_residuals=d, mid_block_additional_residual=m).sample) ** 2).mean().backward()
    top = [max(float(p.grad.abs().max()) for p in part.parameters() if p.grad is not None)
           for part in (control.controlnet_down_blocks, control.down_blocks, control.controlnet_cond_embedding.conv_out)]
    print(f"   update {k}:           {top[0]:.1e}             {top[1]:.1e}          {top[2]:.1e}")
    opt.step()

print("\n2. strength, two controls, guess mode")
one, _ = control(z, t, words, picture, conditioning_scale=1.0, return_dict=False)
half, _ = control(z, t, words, picture, conditioning_scale=0.5, return_dict=False)
print(f"   conditioning_scale=0.5 halves every residual: {all(torch.allclose(h, 0.5 * o) for h, o in zip(half, one))}")
pair, _ = MultiControlNetModel([control, control])(z, t, words, [picture, picture], [0.5, 0.25], return_dict=False)
print(f"   MultiControlNetModel with scales 0.5 and 0.25 returns their sum: {all(torch.allclose(p, 0.75 * o) for p, o in zip(pair, one))}")
guess, _ = control(z, t, words, picture, guess_mode=True, return_dict=False)
print("   guess_mode multiplies the skips by", ", ".join(f"{float((g / o).median()):.3f}" for g, o in zip(guess, one)))

print("\n3. parameter counts of the Stable Diffusion v1.5 shapes")
with torch.device("meta"):
    sd = UNet2DConditionModel(sample_size=64, cross_attention_dim=768)
    sd_control = ControlNetModel(cross_attention_dim=768)
    adapter = T2IAdapter(in_channels=3, channels=[320, 640, 1280, 1280], num_res_blocks=2, downscale_factor=8, adapter_type="full_adapter")
count = lambda m: sum(p.numel() for p in m.parameters())
print(f"   U-Net {count(sd) / 1e6:.0f} million, ControlNet {count(sd_control) / 1e6:.0f} million, T2I-Adapter {count(adapter) / 1e6:.0f} million")
print(f"   ControlNet outputs: {len(sd_control.controlnet_down_blocks)} skips + 1 middle block")
layers = [m for n, m in sd.named_modules() if n.endswith("attn2")]
new = sum(count(m.to_k) + count(m.to_v) for m in layers)
print(f"   IP-Adapter: {len(layers)} cross-attention layers, new keys and values {new / 1e6:.1f} million, "
      f"projection of a 1024-number embedding to 4 tokens {(1024 * 4 * 768 + 4 * 768 + 2 * 768) / 1e6:.1f} million")
with torch.device("meta"):
    features = adapter(torch.zeros(1, 3, 512, 512))
print("   T2I-Adapter feature maps for a 512 x 512 condition:", ", ".join("x".join(map(str, f.shape[1:])) for f in features))
