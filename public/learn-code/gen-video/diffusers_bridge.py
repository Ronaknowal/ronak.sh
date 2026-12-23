"""The parts of a published video model as Hugging Face diffusers builds them. Nothing is downloaded: the
video autoencoder and the small transformer have random weights, the large ones have no values at all."""
import torch
from diffusers import AutoencoderKLWan, WanTransformer3DModel

count = lambda m: sum(p.numel() for p in m.parameters())
torch.manual_seed(0)
vae = AutoencoderKLWan(base_dim=16).eval()                      # the published one has base_dim 96
clip = torch.randn(1, 3, 17, 64, 64)
changed = lambda a, b: [k + 1 for k in range(a.shape[2]) if (a[:, :, k] - b[:, :, k]).abs().max() > 1e-6]
with torch.no_grad():
    encode = lambda x: vae.encode(x).latent_dist.mean
    latent = encode(clip)
    print(f"Wan's autoencoder, random weights: clip {tuple(clip.shape[1:])} -> latent {tuple(latent.shape[1:])}")
    print(f"  the first frame alone gives the clip's first latent frame: {bool(torch.allclose(encode(clip[:, :, :1]), latent[:, :, :1], atol=1e-6))}")
    for frame in (1, 5, 9, 17):
        other = clip.clone()
        other[:, :, frame - 1] += 1
        print(f"  a change in frame {frame:>2} reaches latent frames {changed(encode(other), latent)}")

    small = WanTransformer3DModel(num_attention_heads=2, attention_head_dim=24, text_dim=32, freq_dim=32, ffn_dim=96, num_layers=1).eval()
    words, t = torch.randn(1, 4, 32), torch.tensor([500])
    run = lambda x: small(x, timestep=t, encoder_hidden_states=words).sample
    x = torch.randn(1, 16, 5, 8, 8)
    other = x.clone()
    other[:, :, 4] += 1
    print(f"\na Wan transformer with one block: latent {tuple(x.shape[1:])} -> velocity {tuple(run(x).shape[1:])}")
    print(f"  a change in latent frame 5 reaches the output of latent frames {changed(run(other), run(x))}")

print("\nthe published sizes, built without values")
for name, heads, ffn, layers in (("1.3B", 12, 8960, 30), ("14B", 40, 13824, 40)):
    with torch.device("meta"):
        net = WanTransformer3DModel(num_attention_heads=heads, ffn_dim=ffn, num_layers=layers)
    print(f"  Wan 2.1 {name}: {count(net) / 1e9:.2f} billion weights, width {heads * 128}, {layers} blocks")
