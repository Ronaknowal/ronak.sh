"""CLIP ViT-B/32 as two functions: pictures to vectors and sentences to vectors.

Needs the openai/clip-vit-base-patch32 weights in the local Hugging Face cache.
Run this file on its own to follow one photograph and one caption through the model.
"""
import hashlib
import os
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")  # remove this line to let the weights download

import numpy as np
import skimage.data
import torch
from PIL import Image
from sklearn.datasets import load_sample_images
from transformers import CLIPModel, CLIPTokenizer
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()
NAME = "openai/clip-vit-base-patch32"
DEVICE = os.environ.get("CLIP_DEVICE") or ("cuda" if torch.cuda.is_available() else "cpu")
CACHE = Path(__file__).with_name("vectors")  # saved vectors, so that nothing is encoded twice
MEAN = torch.tensor([0.48145466, 0.4578275, 0.40821073]).view(3, 1, 1)
DEVIATION = torch.tensor([0.26862954, 0.26130258, 0.27577711]).view(3, 1, 1)
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
torch.set_num_threads(4)
_model = None


def model():
    global _model
    if _model is None:
        _model = CLIPModel.from_pretrained(NAME).eval().to(DEVICE), CLIPTokenizer.from_pretrained(NAME)
    return _model


def square(array):
    """The middle square of a picture, resized to 224 x 224.

    CLIP's own processor resizes first and crops afterwards. The two orders give nearly the same vector.
    """
    picture = Image.fromarray(array).convert("RGB")
    side = min(picture.size)
    left, top = (picture.width - side) // 2, (picture.height - side) // 2
    return picture.crop((left, top, left + side, top + side)).resize((224, 224), Image.BICUBIC)


def prepare(picture):
    return (torch.tensor(np.array(picture.convert("RGB"))).permute(2, 0, 1) / 255 - MEAN) / DEVIATION


def unit(output):
    vectors = getattr(output, "pooler_output", output)
    return (vectors / vectors.norm(dim=-1, keepdim=True)).cpu().numpy()


def remember(key, compute):
    CACHE.mkdir(exist_ok=True)
    file = CACHE / f"{hashlib.sha256(key).hexdigest()[:20]}.npy"
    if not file.exists():
        np.save(file, compute())
    return np.load(file)


@torch.no_grad()
def encode_pictures(pictures, batch=32):
    """224 x 224 pictures to unit vectors, one row of 512 numbers each."""
    pictures = [p.convert("RGB") for p in pictures]

    def compute():
        rows = [model()[0].get_image_features(pixel_values=torch.stack([prepare(p) for p in pictures[i:i + batch]]).to(DEVICE))
                for i in range(0, len(pictures), batch)]
        return np.concatenate([unit(r) for r in rows])
    return remember(b"pictures" + b"".join(p.tobytes() for p in pictures), compute)


@torch.no_grad()
def encode_captions(captions, batch=64):
    """Sentences to unit vectors, one row of 512 numbers each."""
    different, place = np.unique(list(captions), return_inverse=True)  # a repeated sentence is encoded once
    different = different.tolist()

    def compute():
        network, tokenizer = model()
        rows = [network.get_text_features(**tokenizer(different[i:i + batch], padding=True, truncation=True, max_length=77, return_tensors="pt").to(DEVICE))
                for i in range(0, len(different), batch)]
        return np.concatenate([unit(r) for r in rows])
    return remember(b"captions" + "\n".join(different).encode(), compute)[place]


NAMES = ["a cat", "a cup of coffee", "a temple", "a motorcycle", "galaxies", "a horse", "a brick wall", "grass", "gravel"]


def photos():
    d = skimage.data
    temple = load_sample_images().images[0]
    horse = d.horse().astype(np.uint8) * 255
    return [square(a) for a in (d.chelsea(), d.coffee(), temple, d.stereo_motorcycle()[0], d.hubble_deep_field(), horse, d.brick(), d.grass(), d.gravel())]


if __name__ == "__main__":
    network, tokenizer = model()
    print("device:", DEVICE, "  parameters:", f"{sum(p.numel() for p in network.parameters()):,}")
    pixels = prepare(photos()[0])[None].to(DEVICE)
    caption = "a photo of a cat"
    tokens = tokenizer([caption], return_tensors="pt").to(DEVICE)
    with torch.no_grad():
        seen = network.vision_model(pixel_values=pixels)
        read = network.text_model(**tokens)
    print("\npicture ", tuple(pixels.shape), " 224 x 224 cut into 7 x 7 patches of 32 x 32")
    print("  states after the last layer", tuple(seen.last_hidden_state.shape), " 49 patches and 1 class token, 768 numbers each")
    print("  class token, projected     ", tuple(network.visual_projection(seen.pooler_output).shape))
    print("\ncaption ", repr(caption))
    print("  tokens", tokenizer.convert_ids_to_tokens(tokens["input_ids"][0].tolist()))
    print("  states after the last layer", tuple(read.last_hidden_state.shape))
    print("  end token, projected       ", tuple(network.text_projection(read.pooler_output).shape))
    U, V = encode_pictures(photos()), encode_captions([f"a photo of {n}" for n in NAMES])
    print("\ncosine of this photo and this caption", (U[0] @ V[0]).round(3))
    other = ~np.eye(len(U), dtype=bool)
    print("nine photos, nine captions: mean cosine")
    print(f"  photo and its own caption {np.diag(U @ V.T).mean():.3f}   photo and another caption {(U @ V.T)[other].mean():.3f}")
    print(f"  two different photos      {(U @ U.T)[other].mean():.3f}   two different captions    {(V @ V.T)[other].mean():.3f}")
