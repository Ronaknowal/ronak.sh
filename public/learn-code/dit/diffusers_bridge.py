"""The lesson's parts next to the ones in PyTorch and Hugging Face diffusers. No weights are
downloaded: the published DiT is built without values (PyTorch's "meta" device), and the MMDiT is
a tiny one with random weights."""
import torch
import torch.nn.functional as F
from diffusers import DiTTransformer2DModel, SD3Transformer2DModel

from dit_core import Attention, DiT

torch.manual_seed(0)
ours, x = Attention(64, 4), torch.randn(2, 16, 64)
split = lambda a: a.reshape(2, 16, 4, 16).transpose(1, 2)
k, v = ours.kv(x).chunk(2, dim=-1)
theirs = F.scaled_dot_product_attention(split(ours.q(x)), split(k), split(v)).transpose(1, 2).reshape(2, 16, 64)
print(f"our attention against torch's scaled_dot_product_attention: largest difference {(ours(x) - ours.out(theirs)).abs().max():.1e}")

count = lambda m: sum(q.numel() for q in m.parameters())
with torch.device("meta"):
    theirs = DiTTransformer2DModel(num_attention_heads=16, attention_head_dim=72, num_layers=28, sample_size=32,
                                   patch_size=2, in_channels=4, out_channels=8, num_embeds_ada_norm=1000)
    ours = DiT(1000, side=32, channels=4, patch=2, d=1152, depth=28, heads=16, classes=1000, n_freq=128)
print(f"\nDiT-XL/2 as diffusers builds it: {count(theirs) / 1e6:.1f} million parameters, output channels {theirs.config.out_channels}")
extra = theirs.transformer_blocks[0].norm1.emb
print(f"  every one of its 28 blocks holds its own step and class embedding, {count(extra) / 1e6:.2f} million; with one shared copy: "
      f"{(count(theirs) - 27 * count(extra)) / 1e6:.1f} million")
print(f"dit_core.DiT at the same sizes (noise output only): {count(ours) / 1e6:.1f} million")

config = dict(sample_size=8, patch_size=2, in_channels=16, out_channels=16, num_layers=2, attention_head_dim=16,
              num_attention_heads=4, caption_projection_dim=64, joint_attention_dim=32, pooled_projection_dim=24,
              pos_embed_max_size=8)
torch.manual_seed(0)
mmdit = SD3Transformer2DModel(**config).eval()
latent, words, pooled, t = torch.randn(1, 16, 8, 8), torch.randn(1, 5, 32), torch.randn(1, 24), torch.tensor([500])
block = mmdit.transformer_blocks[0]
seen = {}
block.register_forward_hook(lambda m, a, kw, out: seen.update(text=out[0], image=out[1]), with_kwargs=True)
with torch.no_grad():
    base = mmdit(latent, encoder_hidden_states=words, pooled_projections=pooled, timestep=t).sample
    before = dict(seen)
    other = words.clone()
    other[0, 2] += 1.0                                       # change one of the five words
    mmdit(latent, encoder_hidden_states=other, pooled_projections=pooled, timestep=t)
    change = {k: (seen[k] - before[k]).abs().amax(dim=-1)[0] for k in seen}
print("\na tiny MMDiT (diffusers' Stable Diffusion 3 class, random weights)")
print(f"  latent {tuple(latent.shape[1:])} -> output {tuple(base.shape[1:])}; first block: text tokens {tuple(before['text'].shape[1:])}, image tokens {tuple(before['image'].shape[1:])}")
print("  separate weights in the first block:", ", ".join(f"{a} / {b}" for a, b in (("to_q", "add_q_proj"), ("to_k", "add_k_proj"), ("to_v", "add_v_proj"), ("ff", "ff_context"))))
print(f"  parameters used for image tokens {sum(count(m) for m in (block.norm1, block.attn.to_q, block.attn.to_k, block.attn.to_v, block.attn.to_out, block.ff)):,}, "
      f"for text tokens {sum(count(m) for m in (block.norm1_context, block.attn.add_q_proj, block.attn.add_k_proj, block.attn.add_v_proj, block.attn.to_add_out, block.ff_context)):,}")
print(f"  after changing text token 3, tokens that changed in the first block's output: "
      f"text {int((change['text'] > 1e-7).sum())} of {len(change['text'])}, image {int((change['image'] > 1e-7).sum())} of {len(change['image'])}")
