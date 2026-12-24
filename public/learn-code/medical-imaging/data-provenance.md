# About the data

**No picture of a real person is used, stored or shown.** All chests are made by `drawn_chest.py` from a seed.

A drawn patient is a block of 80 x 192 x 192 cells of 1.25 x 1 x 1 mm: air (-1000 HU), a ring of fat (-100), muscle (45), two lungs (about -850)
and 14 to 30 things inside them. Vessels are tubes, nodules are balls, both between 30 and 60 HU. Tubes are 3 to 18 mm wide, balls 5 to
18 mm. A patient without a nodule gets one to three extra tubes of the same volume instead, so that the amount of bright tissue
gives nothing away. One third of the nodules touch a vessel. "Scanning" averages the cells into voxels and adds noise.

What is missing compared with a real chest: branching vessels, airways, ribs, heart, breathing, disease other than balls, artefacts, blur of the
scanner, and people who differ in age, sex or build. A nodule is round by definition here, which makes a rule about roundness strong.

| Group | Patients | Seeds from |
| --- | --- | --- |
| training sets 1, 2, 3 | 60 each | 100000, 110000, 120000 |
| validation | 60 | 200000 |
| test | 200 | 600000 |
| first test, given up | 200 | 500000 |
| check for giveaways | 400 | 300000 |

In every group but the check, every second patient has one to three nodules. In the check, chance decides. Seeds 7 and 900000 to 935999 were used
to try out the programs and are in no result.

The first test was spoiled: the highest probability of a mark was one and the same number for 765 of 824 marks of one network. Its patients are in no
table, curve or lab; the lesson only tells how the fault showed. For the second test the score of a mark was chosen again on validation, for all
three networks by one rule, everything was fixed, and then new patients were drawn and scored once. No network was trained again.

`results/test-marks.json` holds every mark of every method on the 200 test patients, the places and widths of the nodules, and the chosen
settings. `score_check.py` was written after the second test. It runs the unchanged networks on the same patients with the other two scores and changes
no result. `page/` holds what the page shows: two slices of one drawn test patient and the marks used in the third lab.

The body slice in the first lab and the balls and tubes in the second are computed in the page.

Numbers about real scans and real patients on the page come from the studies named there; none of their data is in this folder.
