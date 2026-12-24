"""Four samples through a tiny codec: two numbers, three small codebooks, and back to samples."""
import numpy as np

to_code = np.array([[1, 1, 1, 1], [1, 1, -1, -1]]) / 2
books = [np.array([[0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5]]),
         np.array([[0.4, 0], [0, 0.4], [-0.4, 0], [0, -0.4]]),
         np.array([[0.1, 0], [0, 0.1], [-0.1, 0], [0, -0.1]])]

x = np.array([0.76, 0.76, -0.14, -0.14])
left = code = to_code @ x
print("samples", x, "\ncode   ", code.round(2))
for q, book in enumerate(books, 1):
    row = ((left - book) ** 2).sum(axis=1).argmin()
    left = left - book[row]
    wave = to_code.T @ (code - left)
    print(f"stage {q}: row {row} {book[row]}  left over {left.round(2)}\n"
          f"         samples {wave.round(2)}  signal over error {10 * np.log10((x @ x) / ((x - wave) @ (x - wave))):.1f} dB")

print("\nbits per second")
for name, frames, bits in (("Mimi: 12.5 code frames, 8 codebooks of 2,048 rows", 12.5, 8 * 11),
                           ("Voxtral: 12.5 code frames, 13 bits and 36 numbers of 21 levels", 12.5, 13 + 36 * np.log2(21)),
                           ("plain samples: 24,000 of 16 bits", 24000, 16)):
    print(f"  {frames * bits:9,.0f}  {name}")
