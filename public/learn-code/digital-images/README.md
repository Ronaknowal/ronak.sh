# Digital images: programs

Run every program from this folder with Python 3.12.

| File | What it does | Time |
| --- | --- | --- |
| `pixels.py` | reads single entries of a photograph; axis and channel order in four libraries | seconds |
| `light.py` | the sRGB curve, averages of codes and of light, luma and luminance | seconds |
| `resize.py` | resizing as a table of weights, compared with OpenCV, PyTorch and Pillow | seconds |
| `aliasing.py` | stripes and a brick wall shrunk with and without averaging, read from pixel 0 and from the middle of each block; writes `brick-by-8.png` | seconds |
| `warp.py` | crop, resize, mirror and turn as one matrix, compared with seven library routes; warps that shrink, with and without averaging first; writes `turned-36-times.png` | seconds |
| `annotate.py` | moves a photograph, its mask, boxes and keypoints with one matrix | seconds |
| `silent_errors.py` | what preparation mistakes do to the output of the CLIP network | about a minute |

`aliasing.py` imports `resize.py`, `annotate.py` imports `warp.py`, and `silent_errors.py` imports `light.py`, so keep the files together.

Packages used: NumPy 2.4, Pillow 10.2, OpenCV 5.0 (`opencv-python`), PyTorch 2.6, torchvision 0.21.
`silent_errors.py` also needs scikit-image 0.25, transformers 5.5 and the `openai/clip-vit-base-patch32` weights.

Each `*.stdout.txt` file holds the complete output of one run. `coffee.png`, `brick.png` and `coffee-labels.json` are
described in `data-provenance.md`.
