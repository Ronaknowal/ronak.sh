# Where the numbers come from

**Prints.** Every picture is drawn by `prints.py` from a seed; the same seed always gives the same prints. No scan or
photograph of a real person, place or thing is used. For each seed there are 4,000 prints for the exam, 1,600 labelled
prints for the ruler, 1,500 new prints for both scores and 1,000 for the two tests of a cue.

**Seeds.** 200 to 202 were used to choose settings, 1000 to 1009 for the tables, 0 for the example program.

**Settings.** The turning exam runs 1,000 steps of 16 prints in four turns with Adam and step size 0.003, the exam about
the last digit 500 steps with 0.003, the paint exam 600 steps with 0.001. The step sizes were chosen among 0.0003, 0.001,
0.003 and 0.01 by the loss of the exam on the seeds for choosing. The plan had one step size for all exams; the paint exam
got its own because at 0.003 it learned its prints by heart. That change was made before any seed of the tables was used.
For "date covered" taken by itself the best step size was 0.001 (loss 0.017 against 0.020).

**Trained on labels alone.** Step size, steps and changed copies were chosen for each number of labels on seeds 200 to 202,
with 1,000 further labelled prints. `tuning/labels-only-tuning.jsonl` has every setting that was tried. The search
was done twice. The first left the best step size (20 labels) and the most steps (100 labels) at the edge of what had been
tried. After its ten final scores were known (`final/labels-only-first.json`), a wider search on the same seeds for
choosing followed, and the final trainings were run again (`final/labels-only.json`). The page shows the second.

**Machine.** All trainings behind the tables ran on one NVIDIA GeForce RTX 2060. `turns.py`, `loader.py` and
`fields_solution.py` ran on a processor. Another machine gives slightly different numbers.

**Intervals.** Mean and 95% t interval of ten paired differences, one for each seed. They describe other boxes of the same
kind and other trainings. They say nothing about photographs or larger networks.

**Longer exam.** `longer.py` uses three boxes of its own, seeds 300 to 302, on a processor. All its scores are in
`longer.stdout.txt`.

**Not computed.** Edge directions and raw pixels were not scored for the box with one grey box on the date, nor for the
two boxes with weaker light.

**Logs.** Four lines were taken out of `tuning/log3.txt`: the message of a failed start, which named a folder on our machine.

**Papers.** Scores quoted from papers were read in the papers and not repeated.

**Card time.** All calls on the card together took about 57 minutes: 10 for the 130 trainings of the tables, 7 for the
networks trained on labels alone (the final ones were run twice, the second time after a wider search), 40 for choosing
settings. Two runs of the same setting differ a little on this card: with 20 labels, 0.506 and 0.501 on average.
