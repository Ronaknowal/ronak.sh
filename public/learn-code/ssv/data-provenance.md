# About the data

**Pictures.** All pictures are drawn by `fruit.py`. There is no photograph, no real fruit and no person in them. Each is 20 x 20 pixels in colour and has three properties, each true for half of the pictures and independent of the others:

- *ripe*: red or green. The two ranges of hue are exactly a third of the colour circle apart and equally wide, so a turn by a third carries one onto the other.
- *kind*: long or round. The area does not depend on it, but long fruit are taller: the height of the drawing alone tells the kind in about three of four pictures. That is part of the shape, not a mistake.
- *side*: the leaf points right or left. The leaf is grey, so its colour says nothing.

Size, place, brightness of the background, and the exact colour vary at random.

**Sets.** 4,000 pictures without labels for training (seed 100), 1,000 labelled pictures (seed 300) and 2,000 test pictures (seed 301).

**What the pictures cannot show.** The task is easy: a linear layer on raw pixels nearly solves it with 1,000 labels. Real properties are neither independent nor exact. The experiment shows what a list of changes does to features. It does not show that training without labels is worth its cost.

**Colours on the page.** `page/neighbours.png` holds 32 of these pictures. Their hue is moved by a quarter of the colour circle, so that ripe fruit is purple and unripe fruit yellow: many readers cannot tell red from green. Nothing else is changed, and the networks were trained and tested on the red and green pictures. The white dots are drawn by the page.
