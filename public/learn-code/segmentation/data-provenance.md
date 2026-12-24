# About the data

**The scenes are drawn, not photographed.** `scenes.py` makes them from a seed: a table, a cloth, and two to eight objects (cups, plates
and spoons), 128 x 128 pixels. The program knows which object it drew at every pixel, so the class and object maps are exact.
Colours of all five classes are chosen by one rule, so that a colour does not give a class away. About half of the objects
are placed close to an earlier one, so that many touch or overlap. Objects with fewer than 30 visible pixels are marked as ignored (255). Results on these
scenes say nothing about photographs.

**The scene in the pictures** is number 47 of seed 5. It was chosen before any network was trained, because two of its plates touch and a
spoon lies across one of them. No network was trained on it, and it is not among the validation or test scenes.

| Picture | What it shows |
| --- | --- |
| `scene.png`, `classes.png`, `objects.png`, `both.png` | the scene, its class map, its object masks, and both together |
| `pieces.png` | the connected pieces of the class map |
| `shrunk-8.png`, `shrunk-16.png` | the class map after every 8 x 8 or 16 x 16 block took its commonest class |
| `mask-28.png`, `mask-back.png` | the larger plate as a 28 x 28 mask, and that mask back in the picture |
| `with-skips.png`, `with-zeros.png` | the answers of two trained networks, run 1 of each kind |

**The coffee photograph** (`../digital-images/coffee.png`) shows a cup at Pikolo Espresso Bar. It was taken by Rachel Michetti, is released
under CC0 and comes with scikit-image. Its outlines were drawn by hand for the lesson on digital images.

The small table of 8 x 12 pixels, its two answers, the rows of numbers and the three queries are made up.
