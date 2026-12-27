# Where the numbers come from

Marks as on the page: **[source]** read in a document (read on 27 December 2026), **[choice]**
picked by us, **[ours]** our arithmetic or simulation. Nothing was recorded from a cell, and
neither Brian2 nor Nengo was run.

## The cell (simlib.py)
- C_m 1 uF/cm^2, g_L 5 x 10^-5 S/cm^2 (0.05 mS/cm^2), E_L -60 mV, threshold -50 mV, reset
  -60 mV, refractory 5 ms: the integrate-and-fire cell of Brette and colleagues 2007 (arXiv
  version q-bio/0611089), appendix, also used by Brian2's CUBA example [source, assumed there:
  a benchmark's choice, not a measurement].
- The 150 currents, 0.5 + geomspace(0.0063, 2.7, 150) uA/cm^2, and the steps: [choice].
- The opening's current, 2.26 uA/cm^2 (the formula gives 99.99 Hz): [choice].

## The network (cuba.py)
- 4,000 cells, 3,200 excitatory; every ordered pair joined with probability 0.02; weights
  60 x 0.27 / 10 mV and -20 x 4.5 / 10 mV; input time constants 5 and 10 ms; E_L -49 mV;
  starting voltages uniform between reset and threshold; 1 s: Brian2 documentation,
  examples/CUBA [source, assumed there].
- The order of operations in a step: Brian2's default schedule, documentation "Running a
  simulation" [source]. Refractoriness counted in whole steps: [choice].
- Seeds 1101 to 1120, nudges of 1e-6 and 1 mV on cell 0, the 20 reruns: [choice].

## The ensemble (nef.py)
- LIF tau_rc 0.02 s and tau_ref 0.002 s; maximum rates Uniform(200, 400) Hz; intercepts
  Uniform(-1, 0.9); encoders +1 or -1; read-out weights by L2-regularised least squares with
  sigma = 0.1 x the largest rate and m sigma^2 added to the diagonal; simulator step 0.001 s:
  Nengo's source files neurons.py, ensemble.py, solvers.py, utils/least_squares_solvers.py and
  simulator.py, main branch [source].
- 500 evenly spaced sample values (Nengo draws them at random), 41 test values held 2.2 s,
  the first 0.2 s dropped, 200 values for measuring the tick-stamped rates: [choice].

## Results
- Every rate, error, count, interval and RMSE on the page: [ours], from the JSON files here,
  judged by judge.py. Processor time of the three experiments: 18.6 minutes, as the programs
  print it.
