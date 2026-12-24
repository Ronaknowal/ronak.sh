"""One page, four published size rules: what is left of an 11-pixel letter, and what does the page cost?

python page_to_rows.py             the table
python page_to_rows.py --library   the same sizes from the functions in transformers (no model weights needed)
python page_to_rows.py --save DIR  also draw the page and its last line after every rule
"""
import math, os, sys

PAGE, LETTER = (1654, 2339), 11                                     # A4 at 200 dots per inch; height of a small capital


def one_square(w, h, side=336):
    """LLaVA-1.5: the page is padded to a square and shrunk to 336 x 336. Every 14 x 14 patch is a row."""
    s = side / max(w, h)
    return s, (round(w * s), round(h * s)), (side // 14) ** 2, "rows"


GRIDS = [(2, 1), (1, 2), (2, 2), (1, 3), (3, 1), (1, 4), (4, 1)]          # tiles across, tiles down


def tiles_and_overview(w, h, tile=336):
    """LLaVA-NeXT: choose the grid that keeps most detail, then add the whole page as one more tile.

    Rows: one for every patch that is not empty border, one more at the end of every line of patches, 576 for the overview."""
    def quality(grid):
        s = min(tile * grid[0] / w, tile * grid[1] / h)
        kept = min(int(w * s) * int(h * s), w * h)                  # pixels that carry detail of the original
        return kept, kept - tile * tile * grid[0] * grid[1]         # then the least empty area
    grid = max(GRIDS, key=quality)
    s = min(tile * grid[0] / w, tile * grid[1] / h)
    across, down = 24 * grid[0], 24 * grid[1]                       # patches of 14 x 14 pixels
    if w / h > across / down:                                       # empty border above and below, in whole patches
        down -= (down - int(round(h * (across / w), 7))) // 2 * 2
    else:
        across -= (across - int(round(w * (down / h), 7))) // 2 * 2
    return s, (round(w * s), round(h * s)), 576 + across * down + down, "rows"


def billed_tiles(w, h, base=85, each=170):
    """OpenAI's guide for GPT-4o and GPT-4.1, detail "high": into 2048 x 2048, short side at most 768, tiles of 512."""
    s = min(1, 2048 / max(w, h))
    s *= min(1, 768 / (min(w, h) * s))
    size = math.floor(w * s + 1e-6), math.floor(h * s + 1e-6)
    return s, size, base + each * math.ceil(size[0] / 512) * math.ceil(size[1] / 512), "billed tokens"


def own_size(w, h, unit=32):
    """Qwen3-VL's settings: round both sides to multiples of 32. Every 32 x 32 pixels become one row."""
    size = round(w / unit) * unit, round(h / unit) * unit           # inside the lowest and highest number of pixels allowed
    return size[1] / h, size, size[0] * size[1] // unit ** 2, "rows"


RULES = [("one square (LLaVA-1.5)", one_square), ("tiles and overview (LLaVA-NeXT)", tiles_and_overview),
         ("billed tiles (GPT-4o, high)", billed_tiles), ("own size (Qwen3-VL)", own_size)]


def table(title, w, h):
    print(f"{title}, {w} x {h}, letters {LETTER} px")
    for name, rule in RULES:
        s, size, count, unit = rule(w, h)
        print(f"  {name:32s} {size[0]:4d} x {size[1]:<4d}  letter {LETTER * s:4.1f} px  {count:5,d} {unit}")


def draw_page():
    import matplotlib
    from PIL import Image, ImageDraw, ImageFont
    folder = os.path.join(os.path.dirname(matplotlib.__file__), "mpl-data", "fonts", "ttf")
    def font(size, bold=False):
        return ImageFont.truetype(os.path.join(folder, "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), size)
    page = Image.new("L", PAGE, 255)
    pen = ImageDraw.Draw(page)
    pen.text((140, 150), "Spoke & Chain", font=font(110, True), fill=0)
    pen.text((140, 300), "Bicycle workshop: prices", font=font(52), fill=60)
    pen.line((140, 400, 1514, 400), fill=0, width=5)
    work = [("Puncture", 14), ("New brake pads", 22), ("Set the gears", 28), ("New chain", 39), ("True a wheel", 31),
            ("New cable", 18), ("Clean and oil", 45), ("Full service", 95), ("Child seat fitted", 26), ("Lights fitted", 17)]
    for i, (name, price) in enumerate(work):
        pen.text((140, 480 + 140 * i), name, font=font(58), fill=20)
        pen.text((1514, 480 + 140 * i), f"EUR {price}", font=font(58), fill=20, anchor="ra")
    pen.line((140, 1940, 1514, 1940), fill=0, width=3)
    pen.text((140, 1980), "All prices with tax, without parts.", font=font(34), fill=40)
    pen.text((140, 2150), "Deposit EUR 35 for every repair over EUR 200. Bicycles are kept for 90 days.", font=font(15), fill=0)
    return page


CUTS = {"page": (0, 0, *PAGE), "half": (0, 1169, 1654, 1170), "part": (100, 2020, 560, 280)}   # left, top, width, height
WORDS = (136, 2142, 160, 32)                                        # "Deposit EUR 35 for e" on the page


def save(folder):
    from PIL import Image
    page = draw_page()
    page.resize((496, 702), Image.BICUBIC).save(os.path.join(folder, "page.png"), optimize=True)
    left, top, width, height = WORDS
    page.crop((left, top, left + width, top + height)).save(os.path.join(folder, "line-original.png"))
    for cut, (x0, y0, w, h) in CUTS.items():                        # always cut from the original page
        piece = page.crop((x0, y0, x0 + w, y0 + h))
        for k, (name, rule) in enumerate(RULES):
            size = rule(w, h)[1]
            x, y = size[0] / w, size[1] / h
            box = (left - x0) * x, (top - y0) * y, (left + width - x0) * x, (top + height - y0) * y
            sized = piece.resize(size, Image.BICUBIC)               # Pillow averages when it shrinks
            sized.crop(tuple(round(v) for v in box)).save(os.path.join(folder, f"line-{cut}-{k + 1}.png"))


if __name__ == "__main__":
    table("Whole page", *PAGE)
    table("Lower half, cut from the original", 1654, 1170)
    table("Only the part with the deposit, cut from the original", 560, 280)
    if "--library" in sys.argv:
        from types import SimpleNamespace
        from transformers.image_processing_utils import select_best_resolution
        from transformers.models.llava_next.processing_llava_next import LlavaNextProcessor as Next
        from transformers.models.qwen2_vl.image_processing_qwen2_vl import smart_resize
        grids = [[336 * b, 336 * a] for a, b in GRIDS]
        next_ = SimpleNamespace(image_processor=SimpleNamespace(image_grid_pinpoints=grids), patch_size=14, num_additional_image_tokens=0)
        next_._get_unpadded_features = lambda *a: Next._get_unpadded_features(next_, *a)
        for w, h in (PAGE, (1654, 1170), (560, 280)):
            print(f"library, {w} x {h}: tiles into (h, w) {tuple(select_best_resolution((h, w), grids))},",
                  f"{Next._get_number_of_features(next_, h, w, 336, 336):,d} rows,",
                  "own size (h, w)", smart_resize(h, w, factor=32, min_pixels=65536, max_pixels=16777216))
    if "--save" in sys.argv:
        save(sys.argv[sys.argv.index("--save") + 1])
