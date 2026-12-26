# Where the drawings and the numbers come from

**The drawings are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A world has 30 scripts of 20 signs, each sign drawn by 20 writers. Signs 0 to 359 are past signs, 360 to 439 validation signs, 440 to 599 test signs. The same 20 writers draw all signs.

**The wool shop is made up**, and so are the 1,500 pairs of knitters in the lab "One snippet against ten" (30 numbers for each snippet, `K_0 = 2`).

**A "letter" with two or four forms** is two or four signs of a world under one name, chosen by chance.

**The words** are read off the strokes from which a sign is made, so the describer never errs. In a world of 600 signs 573 to 590 different descriptions occur, so a few signs cannot be told apart by words.

**Worlds.** 1090, 1091 and 1092: choice of settings, on their validation signs only. 1000 to 1009: the ten worlds on the page, test signs, scored once. World 1090 also supplies the drawings printed on the page (validation signs).

**What each rule knows from the past.** All descriptions: the mean drawing. Tilt undone and linear map: the 360 past signs. Split while it pays, bias correction, pull and the mix with words: the width of a past sign's cloud, and for the pull also the variance between past signs. Told the forms: which example has which form. The other rules: nothing.

**Which settings were tried.** Ridge: 12 penalties (0.003 to 1,000, in units of the mean eigenvalue of the examples' own products), chosen for each description, separately for 2, 5 and 10 examples, for classes with forms (1, 2 and 4 forms mixed) and for uneven examples. Split: 7 prices (1 to 6 usual squared widths). Soft vote: 10 values of its sharpness (0.01 to 0.5). Both chosen for each description with 1, 2 and 4 forms mixed. The ridge from words to centres: 6 penalties, chosen inside each world on its last 80 past signs. The mean over the three tuning worlds decided. The network in `proto_net.py` has one setting; nothing was searched. In the final worlds the split price, the sharpness and the penalties for forms and uneven examples were used in three descriptions only. World 1000 was the first one run and had all six; to save time the extra entries for the other three were removed before anyone looked at the scores, so that all ten files hold the same. **Edges of the lists:** the chosen split price is the lowest on its list (1) for the pixel descriptions and for stroke directions, so a lower one might do better there; on the linear map it is 2. With 2 examples the highest penalty (1,000) was chosen for raw pixels and for the tilt undone. The fitted classifier has no class weights.

**Scores.** 20-way tests: 100 deals in each world for each number of examples, 200 questions each. Forms: 100 deals of 10 classes. Uneven examples: 1,000 deals of 5 signs. (The tuning worlds had 150, 150 and 1,500.) Words: 400 deals of 5 signs. All rules answer the same questions. Intervals are 95% t intervals over the worlds; differences are taken within each world.

**Trained encoders.** The table "Encoders before and after training" uses the encoders of the lesson "Episodic Training" (worlds 400 to 411, test signs, ways 5 and 60, its searched settings, 1,000 steps of 120 drawings). Their training tests had one example of each sign: three tests of 5 signs with 1 + 7 drawings, or one test of 60 signs with 1 + 1, in every step. The untrained encoder has the same shape and other starting weights.

**Numbers from papers** on the page are quoted from the papers named in the references. None was run again here.
