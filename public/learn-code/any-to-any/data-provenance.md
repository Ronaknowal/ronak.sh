# Where the numbers come from

- The harbour, its words, flag boards and horn calls are invented and made by `harbour.py` with fixed seeds. No picture, recording or voice of a real thing or person is used.
- A notice has a gate (4), a state (3), a number of ships (1 to 4) and a water level (1 to 4): 192 notices. The words name only a low or a high level, so they have 96 meanings. This gap is built in.
- The 48 combinations of gate, state and ships are split as wholes, each with all four levels: 30 for training, 6 for checking, 12 for the test. Direct pairs of a board and a horn call come from 8 of the 30. The program asserts that no test or checking combination occurs in any training pair.
- The last note of a horn call has 2, 4, 3 or 1 steps for levels 1 to 4. In a first version the order was 2, 4, 1, 3. Then "more water, longer note" was right inside both halves and gave the level away. It was changed before any training.
- Every interval draws the 12 test combinations again, 10,000 times. It does not include the difference between trainings, so both trainings are shown.
- The numbers are about this world and these small networks. They are not estimates for large models. No published any-to-any model was run.
