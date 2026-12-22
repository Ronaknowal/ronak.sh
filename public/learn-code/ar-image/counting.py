"""How many tokens, passes and attention pairs a picture takes. A pair is one token reading one token."""


def raster(tokens):
    """(pairs without a cache, pairs with one) when tokens are written one at a time."""
    return sum(i * i for i in range(1, tokens + 1)), sum(range(1, tokens + 1))


def scales(sides):
    """The same when every map is written in one pass and reads itself and all coarser maps."""
    total = again = kept = 0
    for s in sides:
        total += s * s
        again += total ** 2
        kept += s * s * total
    return total, again, kept


print("pixels as tokens")
for name, n in (("224 x 224 x 3 colour values", 224 * 224 * 3), ("32 x 32 x 3 colour values", 32 * 32 * 3), ("32 x 32 palette colours", 32 * 32), ("16 x 16 learned codes", 256)):
    print(f"  {name:28s} {n:7,} tokens   {n * n:16,} pairs in one full pass")

var = (1, 2, 3, 4, 5, 6, 8, 10, 13, 16)
total, again, kept = scales(var)
slow, cached = raster(256)
print("\nwriting a 16 x 16 grid of codes")
print(f"  {'':28s} tokens  passes   pairs, no cache   pairs, with cache")
print(f"  {'row by row':28s} {256:5d}   {256:4d}     {slow:12,}   {cached:12,}")
print(f"  {'VAR, ten maps':28s} {total:5d}   {len(var):4d}     {again:12,}   {kept:12,}")
