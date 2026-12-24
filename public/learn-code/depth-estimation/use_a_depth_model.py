"""NOT RUN for this lesson: the weights are not on the computer that made this page, so no output is shown.

A published depth model through the Transformers library. The first call downloads the weights.
python use_a_depth_model.py photo.jpg
"""
import sys
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

# Depth Anything V2 Small, relative version. Its output o follows 1/Z up to an unknown scale and shift: LARGE MEANS NEAR.
# Another model may return Z in metres. Read its page first; that decides the space to align in.
NAME = 'depth-anything/Depth-Anything-V2-Small-hf'

picture = Image.open(sys.argv[1]).convert('RGB')
processor = AutoImageProcessor.from_pretrained(NAME)
model = AutoModelForDepthEstimation.from_pretrained(NAME).eval()
with torch.no_grad():
    raw = model(**processor(images=picture, return_tensors='pt'))
# Back to the size of the photograph, so that o[v, u] belongs to pixel (u, v).
o = processor.post_process_depth_estimation(raw, target_sizes=[(picture.height, picture.width)])[0]['predicted_depth'].numpy()

# Replace these with places you measured: column u, row v, depth Z in metres. Two are the minimum; take more, near and far.
measured = [(100, 400, 1.8), (500, 300, 4.1), (320, 200, 7.5)]
seen = np.array([o[v, u] for u, v, _ in measured])
inverse = np.array([1 / Z for *_, Z in measured])
alpha, beta = np.linalg.lstsq(np.c_[seen, np.ones(len(seen))], inverse, rcond=None)[0]
depth = 1 / np.maximum(alpha * o + beta, 1 / 80)      # nothing beyond 80 m is trusted
print('alpha', alpha, 'beta', beta, 'misfit in metres', 1 / (alpha * seen + beta) - 1 / inverse)
np.save('depth.npy', depth)
