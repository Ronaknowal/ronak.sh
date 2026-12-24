"""The training loss of CLIP on nine real pairs, written out and compared with the library."""
import numpy as np
import torch

from clip_core import DEVICE, NAMES, encode_captions, encode_pictures, model, photos, prepare


def log_softmax(rows):
    rows = rows - rows.max(axis=1, keepdims=True)
    return rows - np.log(np.exp(rows).sum(axis=1, keepdims=True))


def clip_loss(U, V, scale):
    """U and V hold one unit vector per row; row i of U belongs to row i of V."""
    S = scale * U @ V.T
    pictures_ask = -np.diag(log_softmax(S)).mean()    # each row: which caption is mine?
    captions_ask = -np.diag(log_softmax(S.T)).mean()  # each column: which picture is mine?
    return (pictures_ask + captions_ask) / 2, pictures_ask, captions_ask


if __name__ == "__main__":
    captions = [f"a photo of {n}" for n in NAMES]
    U, V = encode_pictures(photos()), encode_captions(captions)
    np.set_printoptions(precision=3, suppress=True, linewidth=120)
    print("cosines, one row per photo, one column per caption")
    print(U @ V.T)
    print("\nscale   loss   photos ask   captions ask")
    for scale in (1, 1 / 0.07, 100):
        print("%5.1f  %.3f      %.3f         %.3f" % (scale, *clip_loss(U, V, scale)))
    print("all scores equal: ln 9 = %.3f" % np.log(9))
    network, tokenizer = model()
    with torch.no_grad():
        out = network(pixel_values=torch.stack([prepare(p) for p in photos()]).to(DEVICE), return_loss=True,
                      **tokenizer(captions, padding=True, return_tensors="pt").to(DEVICE))
    print("\nlibrary: scale %.1f, loss %.3f" % (network.logit_scale.exp(), out.loss))
    share = np.exp(log_softmax(100 * U @ V.T))
    column = np.exp(log_softmax(100 * V @ U.T))
    row = NAMES.index("grass")
    print("\nscale 100, shares in the row of the grass photo:")
    print("  " + ", ".join(f"{NAMES[j]} {share[row, j]:.3f}" for j in np.argsort(-share[row])[:3]))
    print("scale 100, shares in the column of the grass caption:")
    print("  " + ", ".join(f"{NAMES[j]} {column[row, j]:.3f}" for j in np.argsort(-column[row])[:3]))
    print("photos that rank their own caption first:", int((share.argmax(1) == np.arange(9)).sum()), "of 9")
    print("captions that rank their own photo first:", int((column.argmax(1) == np.arange(9)).sum()), "of 9")
