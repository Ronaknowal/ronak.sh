"""How many tokens is a clip, and what does one attention layer pay for them?

A causal video VAE turns 1 + 4k frames into 1 + k latent frames (for a time factor of 4) and divides
height and width by its space factor. A video transformer then makes one token of every p x p block
of a latent frame. The cost counts multiply-adds of one transformer block, as in the DiT lesson.
"""


def latent_shape(frames, height, width, time=4, space=8):
    """(latent frames, latent height, latent width). Frame 1 is alone; the rest go in groups of `time`."""
    assert (frames - 1) % time == 0, f"use 1 + a multiple of {time} frames"
    return 1 + (frames - 1) // time, height // space, width // space


def tokens(shape, patch=2):
    f, h, w = shape
    return f, (h // patch) * (w // patch)


def block_cost(f, p, d, attention="full"):
    """(work on every token by itself, work on pairs) for f latent frames of p tokens, MLP width 4 d."""
    n = f * p
    seen = {"full": n, "space": p, "time": f}[attention]
    return 12 * n * d * d, 2 * n * seen * d


if __name__ == "__main__":
    print("an 81-frame clip of 480 x 832 pixels, step by step")
    f, h, w = 81, 480, 832
    raw = f * h * w * 3
    lf, lh, lw = latent_shape(f, h, w)
    print(f"  pixels           {f} x {h} x {w} x 3 = {raw:,} numbers")
    print(f"  latent           {lf} x {lh} x {lw} x 16 = {lf * lh * lw * 16:,} numbers, {raw / (lf * lh * lw * 16):.1f} times fewer")
    tf, tp = tokens((lf, lh, lw))
    print(f"  tokens           {tf} x {tp:,} = {tf * tp:,}")
    print(f"  without the VAE  {f} x {h // 2 * (w // 2):,} = {f * (h // 2) * (w // 2):,} tokens of 2 x 2 pixels")

    d = 1536
    print(f"\none block of width {d}, billions of multiply-adds")
    print("  what one block compares           each token by itself    pairs of tokens")
    for name, kind in (("all tokens of the clip", "full"), ("the tokens of one frame", "space"), ("one place in all frames", "time")):
        own, pairs = block_cost(tf, tp, d, kind)
        print(f"  {name:<33} {own / 1e9:>10,.0f} {pairs / 1e9:>21,.1f}")
    own, pairs = block_cost(1, 64 * 64, d)
    print(f"  one 1024 x 1024 image, all tokens {own / 1e9:>10,.0f} {pairs / 1e9:>21,.1f}")
    print(f"  the two columns are equal at 6 d = {6 * d:,} tokens")

    print("\npublished compression factors on clips of these sizes")
    for name, size, time, space, patch in (
            ("Movie Gen, 256 frames, 768 x 768", (256, 768, 768), 8, 8, 2),
            ("Wan 2.1, 81 frames, 480 x 832", (81, 480, 832), 4, 8, 2),
            ("Wan 2.1, 81 frames, 720 x 1280", (81, 720, 1280), 4, 8, 2),
            ("Wan 2.2 5B, 121 frames, 704 x 1280", (121, 704, 1280), 4, 16, 2),
            ("LTX-Video, 121 frames, 512 x 768", (121, 512, 768), 8, 32, 1)):
        if (size[0] - 1) % time:                               # Movie Gen: 256 frames become 32
            shape = (size[0] // time, size[1] // space, size[2] // space)
        else:
            shape = latent_shape(*size, time, space)
        a, b = tokens(shape, patch)
        print(f"  {name:<36} {a:>3} x {b:>5,} = {a * b:>7,} tokens, {size[0] * size[1] * size[2] / (a * b):>6,.0f} pixels each")
