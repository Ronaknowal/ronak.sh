"""The small cup, by hand: one click on the foam, three masks it could mean. Needs only NumPy."""
import numpy as np

CUP = """
. . . . . . . . . .
. . . . . . . . . .
. . c c c c . . . .
. c o o o o c c c .
. c o f f o c c c .
. c o f f o c c c .
. c o o o o c c c .
. . c c c c . . . .
. . . . . . . . . .
. . . . . . . . . .
"""
letters = np.array([row.split() for row in CUP.split("\n") if row])
foam = letters == "f"
coffee = foam | (letters == "o")
cup = coffee | (letters == "c")
MASKS = dict(foam=foam, coffee=coffee, cup=cup)


def iou(a, b):
    return (a & b).sum() / (a | b).sum()


def average_iou(answer, wishes):
    """What one answer reaches on average when the wishes have these shares."""
    return sum(share * iou(answer, MASKS[name]) for name, share in wishes.items())


if __name__ == "__main__":
    print("pixels:", {name: int(m.sum()) for name, m in MASKS.items()})
    print("\nanswer    IoU if the wish was foam, coffee, cup    average")
    for title, shares in (("equal wishes", (1 / 3, 1 / 3, 1 / 3)), ("10%, 20%, 70%", (.1, .2, .7))):
        wishes = dict(zip(MASKS, shares))
        print(title)
        for name, answer in MASKS.items():
            row = "   ".join(f"{iou(answer, m):.2f}" for m in MASKS.values())
            print(f"  {name:7} {row}   {average_iou(answer, wishes):.3f}")
    share = (foam * 1. + coffee + cup) / 3                       # how many of three equal wishes include a pixel
    print("\nshare of wishes that include a pixel, row 4:", " ".join(f"{s:.2f}" for s in share[4]))
    for level in (.2, .5, .9):
        same = [name for name, m in MASKS.items() if (m == (share > level)).all()]
        print(f"cut at {level}: {(share > level).sum()} pixels, the {same[0]} mask")
