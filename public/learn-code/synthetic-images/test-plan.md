# Test plan, fixed on 24 December 2026 before any network was trained

**Question.** Given 50 labelled real digits and ordinary random changes, do drawn digits add anything on other people's handwriting?

**Drawing program.** `draw.py`, SHA-256 `3081200c0b63f01b6fc7f1495c9fa186af388ea832eb555eab4962cec7f02035`. The second program was changed
after looking at 50 real digits (thicker pen, wide 1s, two more ways of writing a 4). It was never scored on them, and it stays as it is
whatever comes out.

**Digits.** `real.py` fixes the parts: 50 looked at, 200 for choosing ("development"), 25 draws of 50 few real digits. The test is the
file of 13 other writers, 1,797 digits. The networks and the floors of this plan are scored on it once.

| Arm | Trained on |
| --- | --- |
| A | 50 real digits |
| B | the same 50, changed at random every time they are used: moved, stretched, leaned, bent, more or less ink |
| C | 4,000 drawn digits |
| D | A and C, with a share w of drawn digits in every batch |
| E | B and C, with a share w |

**Chosen on development digits, for every arm in the same way** (mean over draws 0 to 4): steps 300, 1,000 or 3,000; width 16 or 48;
learning rate 0.0005, 0.002 or 0.008; for B the strength of the changes 0.5, 1 or 2; for D and E the share w 0, 0.1, 0.25, 0.5, 0.75 or
0.95. E uses B's strength. Among settings within half a point of the best: fewest steps, then narrower, then weaker changes, then the
smaller share, then the higher score. If B's strength lies at an end, one more value (0.25 or 3) is tried, once.

**Result:** draws 5 to 24, 20 networks per arm. Three controls without new choices: B on the 50 and the 50 looked-at digits; B on the 50
and the 200 development digits; C with the first drawing program.

**Floors:** always the same digit; nearest neighbour on the 50, on their changed copies (80 of each, strength chosen on development
digits), on the 4,000 drawn, on both, and on the 250.

**Measures, in this order:** share right for each digit; the commonest mix-ups; share right over all digits; differences.
Main measure: E minus B, paired by draw. Beside it: E minus B with the 50 looked-at digits.
Intervals (95%) resample draws and test digits together, 4,000 times. They say nothing about writers beyond these 13.

**Words.** "Helped": the interval lies above 0 and the mean gain is at least 1 point. "Harmed": the mirror image. Anything else is "no clear
difference". The line at 1 point (about 18 of the 1,797 digits) is our own.

| If | the page says |
| --- | --- |
| E helped against B and against the control | drawn digits added something that changing the 50 did not; at which digits; how it compares with 200 more labels |
| E helped against B, not against the control | looking at 50 digits to build the program was worth no more than training on them |
| no clear difference | changing the 50 already gave what drawing gives |
| E harmed | many slightly wrong pictures pulled the network away; at which digits, and which share development had chosen |
| development chose share 0 | no drawn digits at all, and how often a single draw would have chosen so |
| C below nearest neighbour on the 50 | drawn digits alone did not replace even 50 real ones |

**Known before.** Other lessons used this test file for other models, and nearest neighbour with thousands of real digits reaches about 98%
on it.

---

**Correction, 24 December 2026, after the result was known.** Everything above is unchanged. Two sentences in the table of texts say more
than this test can show, and the page does not use them.

- "Looking at 50 digits to build the program was worth no more than training on them": the interval for this difference, -0.6 to 0.9 points,
  or -1.0 to 1.3 when stretches of neighbouring rows are resampled, leaves room for about a point either way. And looking was never measured,
  because the first program was not tried in a mixture. The page says that we could not show an advantage.
- "Drawn digits alone did not replace even 50 real ones": this arm chose the fewest steps and the lowest learning rate on offer. The page says
  "as trained here, fell short of 50 real ones".

The intervals over stretches (`report.py blocks`) were added at the same time. They use the saved answers; nothing was trained or scored again.
