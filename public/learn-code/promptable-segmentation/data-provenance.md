# Where the pictures and masks come from

All pictures and clips of this lesson are drawn by programs in this folder. No photograph, no picture of a person and no
output of SAM, SAM 2 or SAM 3 is used.

| Item | Made by | Seeds |
| --- | --- | --- |
| tables, 64 x 64 | `cups.py` | training 21, 22, 23 (4,000 each); validation 31 (300); test 41 (400); labelling test 51 (200); pictures at the start of the page 3 |
| clips, 16 frames of 96 x 64 | `follow.py` | settings 61 (8 of each kind); test 71 (25 of each kind) |

**What the drawing decides.** Even table numbers are plain, odd ones have stripes and uneven light. A table holds two to four
cups, plates or spoons that do not overlap. A cup has only china, or coffee, or coffee and foam. Colors are drawn at
random without greens, and neighbouring parts always differ. A part with fewer than 12 visible pixels makes the program draw the
picture again. Masks are exact, because the program knows which part owns each pixel.

**The rule for valid masks.** The part under the click with everything inside it, or any larger part of the same object with
everything inside it. The pixel is drawn before the wish, and every valid mask is wished for equally often in training. Real people
click and wish in other ways. The numbers of the lesson hold for this rule.

**What these data cannot show.** Real photographs, hidden parts, transparent things, objects that touch, thin details, people,
and how SAM would do on any of this.

The networks trained here have 482,405 numbers and saw only these drawings. The weights are not included; `promptable.py` makes them.
