# Where the numbers come from

- Every drawing is made by `draw_notes.py` with fixed seeds, and every note is invented. No picture of a real thing or person is used.
- Six signs of exactly 16 dark cells each. One sign stands in each corner of a drawing, at a random position within its corner. Background, contrast and noise are drawn at random and have nothing to do with the place.
- There are 162 layouts (a place and the signs in the four corners). 108 are used for training, 18 for validation and 36 for the test. No layout is shared.
- For each kind of question there are 7,776 training, 1,008 validation and 2,016 test examples. Answers are balanced inside every layout.
- Eight pairs of noun and claim, such as "The bat is asleep.", appear only in the test. All their words are known from training.
- A first version of the drawings had one sign with 14 dark cells. Counting dark cells then told the place in 86% of the drawings. The test for giveaways in `draw_notes.py` showed it, and it was corrected before any training.
- The numbers are about these drawings and these small networks. They are not estimates for real pictures or for large models.
