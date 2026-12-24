"""What one stored number in a photograph is, and how each library orders the axes."""
import cv2
import numpy as np
import torch
from PIL import Image

photo = Image.open("coffee.png").convert("RGB")
I = np.asarray(photo)                              # rows, columns, channels
print("shape (H, W, C):", I.shape, " type:", I.dtype, " smallest and largest code:", I.min(), I.max())
print("one pixel, row 100, column 174:", I[100, 174], " its green code:", I[100, 174, 1])
print("red channel, rows 100-103, columns 170-175:")
print(I[100:104, 170:176, 0])

print("\nThe same photograph in four places")
print("Pillow size          ", photo.size, "        width first")
print("NumPy shape          ", I.shape, "   height first")
bgr = cv2.imread("coffee.png")
print("OpenCV shape         ", bgr.shape, "   the pixel above is", bgr[100, 174], "= blue, green, red")
batch = torch.from_numpy(I.copy()).permute(2, 0, 1)[None]
print("PyTorch batch        ", tuple(batch.shape), "image, channel, height, width")

print("\nSwapping the axes: I[row, column] against I[x, y] at x = 280, y = 140")
print("I[140, 280] =", I[140, 280], "coffee      I[280, 140] =", I[280, 140], "saucer, and no error")

print("\nStoring the same light with fewer codes (red channel, one pixel of the coffee)")
for bits in (8, 4, 2):
    levels = 2**bits - 1
    value = I[140, 280, 0] / 255
    print(f"{bits} bits: {levels + 1:3} codes, stored as {round(value * levels):3}, shown as {round(value * levels) / levels * 255:5.1f}")
