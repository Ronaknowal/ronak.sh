"""Straighten a page, separate ink from a shadow, and see what a cleaning filter removes."""
import os
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def turn(page, degrees):
    """Turn clockwise as seen, on a canvas large enough to keep the corners."""
    h, w = page.shape
    more = int(abs(np.sin(np.radians(degrees))) * max(h, w)) + 2
    M = cv2.getRotationMatrix2D(((w - 1) / 2, (h - 1) / 2), -degrees, 1)
    M[:, 2] += more / 2
    return cv2.warpAffine(page, M, (w + more, h + more), flags=cv2.INTER_LINEAR, borderValue=255)


def row_ink(page):
    """Ink in every pixel row: high on a line of text, zero between two lines."""
    return (255 - page.astype(float)).sum(axis=1) / 255


def skew(page):
    """The angle whose correction makes the row sums jump most. Searched on a small copy."""
    small = cv2.resize(page, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    def jumps(angle):
        return (np.diff(row_ink(turn(small, -angle))) ** 2).sum()
    coarse = max(np.arange(-15, 15.1, 0.5), key=jumps)
    return max(np.arange(coarse - 0.5, coarse + 0.51, 0.1), key=jumps)


def shade(page, strength):
    """A shadow that deepens toward the bottom right corner."""
    h, w = page.shape
    y, x = np.mgrid[0:h, 0:w]
    return (page * (1 - strength * (0.7 * (x + 0.5) / w + 0.3 * (y + 0.5) / h))).round().astype(np.uint8)


def ink_by(page, rule):
    """True where the rule calls a pixel ink."""
    if rule in ("one limit, 128", "one limit, 60"):
        return page < int(rule.split()[-1])
    if rule == "one limit, chosen (Otsu)":
        return cv2.threshold(page, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1] == 0
    return cv2.adaptiveThreshold(page, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 51, 15) == 0


def full_stop(font_file, size):
    font = ImageFont.truetype(font_file, size)
    picture = Image.new("L", (size, size), 255)
    ImageDraw.Draw(picture).text((size // 3, 2 * size // 3), ".", font=font, fill=20, anchor="ls")
    return np.asarray(picture)


if __name__ == "__main__":
    page = np.asarray(Image.open(os.path.join(HERE, "notice.png")).convert("L"))
    for degrees in (0, 2, -7):
        turned = turn(page, degrees)
        found = skew(turned)
        blank = [(row_ink(p) < 0.5).mean() for p in (turned, turn(turned, -found))]
        print(f"turned {degrees:3} degrees: found {round(found, 1) + 0:5.1f}, rows without ink {blank[0]:.0%} before, {blank[1]:.0%} after")

    dark, truth = shade(page, 0.7), page < 128
    print("\nshadow 0.7: of the page's ink pixels, how many are kept; of its paper, how much turns into ink")
    for rule in ("one limit, 128", "one limit, chosen (Otsu)", "one limit, 60", "a limit for each place"):
        ink = ink_by(dark, rule)
        print(f"  {rule:25} {(ink & truth).sum() / truth.sum():7.1%} {(ink & ~truth).sum() / (~truth).sum():7.1%}")

    import matplotlib
    at = os.path.join(matplotlib.get_data_path(), "fonts", "ttf", "")
    print("\ninner size of a full stop in 42-pixel type, and its dark pixels after a median filter")
    print("  font               size     before   3x3   5x5   7x7")
    for name in ("DejaVuSans", "DejaVuSerif", "DejaVuSansMono", "STIXGeneral"):
        dot = full_stop(at + name + ".ttf", 42)
        rows, cols = np.where(dot < 128)
        after = [int((cv2.medianBlur(dot, k) < 128).sum()) for k in (3, 5, 7)]
        print(f"  {name:17} {np.ptp(cols) + 1:2} x {np.ptp(rows) + 1:<2} {(dot < 128).sum():8} {after[0]:5} {after[1]:5} {after[2]:5}")
