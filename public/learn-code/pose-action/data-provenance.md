# About the data of this lesson

- **Every figure, picture and movement is generated** by `figures.py` and `actions.py`. There is no photograph, no video, no
  recorded movement and no measurement of a real person. The body proportions are round numbers chosen for drawing.
- **"Performer"** means one random set of proportions and one tempo, not a person.
- **What this leaves untested:** clothing, photographs, crowds, moving cameras, disagreement between labellers, and bodies unlike
  the drawn one, such as children, wheelchair users and people with a missing limb. No result here is a result about people.
- **Seeds.** Pictures: 101 training, 102 validation, 103 test, 104 bodies drawn three times, 105 practice 7. Clips: 201 training,
  202 validation, 203 test; 1201, 1203 and 1204 only for the giveaway tests.
- **Built in by us:** the 62.5% and 75% ceilings of section 7, the covered head with exactly two equally likely answers, the head's
  tolerance of 0.07, and the area as half the box around the joints.
- **Saved answers:** `pose_answers.npz` holds the answers of all four networks for the test pictures and the 1,000 bodies
  (hundredths of a pixel). For the 1,000 covered heads it also holds two small tables: `point0_near` and `point1_near`, the share of
  the inner map's weight near the two ends and the midpoint, and `map0_faint` and `map1_faint`, the height at the fainter wrist
  divided by the height at the brighter one. `action_answers.json` has the names given to the test clips at each noise level, and
  `picture_answers.json` those of all nine models for the four inputs of "From the picture to the name", one digit per clip.
- **Not shipped:** the network weights, the full maps (only those of the seven lab figures and of practice 7) and the joints found in
  the 19,200 drawn frames. To check these, train again with `train_pose.py`.
- **The seven lab figures:** the first six of the 1,000 bodies, and number 14, the first whose fainter wrist is at least 0.9 times as
  high as the brighter one in the map-loss network's first start.
- Tolerances per joint come from COCO's published scorer. No COCO picture or label is used.
