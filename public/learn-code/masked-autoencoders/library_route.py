"""The same holes and the same loss from the library: ViTMAEForPreTraining of Hugging Face transformers.

A small network with random weights; nothing is downloaded. We hand the library our random numbers and compare."""
import torch
import transformers
from transformers import ViTMAEConfig, ViTMAEForPreTraining

from mae import hole_loss, random_mask
from mats import SCALE, make_mats, patches
from targets import evened_out

torch.manual_seed(0); torch.set_num_threads(1)
x = torch.tensor(make_mats(8, 0)["x"] / SCALE).float()
noise = torch.rand(8, 64)
keep, hidden, put_back = random_mask(noise, 0.75)
print("transformers", transformers.__version__)
for norm_pix in (False, True):
    model = ViTMAEForPreTraining(ViTMAEConfig(
        image_size=32, patch_size=4, num_channels=1, mask_ratio=0.75, norm_pix_loss=norm_pix, hidden_size=64, num_hidden_layers=3,
        num_attention_heads=4, intermediate_size=128, decoder_hidden_size=48, decoder_num_hidden_layers=1,
        decoder_num_attention_heads=4, decoder_intermediate_size=96)).eval()
    with torch.no_grad():
        out = model(x[:, None], noise=noise)
    wanted = patches(x)
    ours = hole_loss(out.logits, evened_out(wanted) if norm_pix else wanted, hidden)
    in_holes = torch.zeros(8, 64).scatter_(1, hidden, 1.0)
    print(f"norm_pix_loss={norm_pix}: same holes {torch.equal(out.mask, in_holes)}, same way back {torch.equal(out.ids_restore, put_back)}, "
          f"loss {out.loss:.5f}, ours on its answers {ours:.5f}")
