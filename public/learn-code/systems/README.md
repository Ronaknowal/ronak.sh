# Signals and Systems for Neuroengineering

Programs for the lesson. **Everything here is a simulation or arithmetic; no recording is used.**
NumPy and SciPy, one thread (`OMP_NUM_THREADS=1`).

    python worked.py         # the page's arithmetic: a convolution by hand, the membrane's corner, the over-prediction, the tiring synapse (instant)
    python e1_band.py        # E1: the spike band run three ways on the signalling lesson's waveforms (about a second)
    python e2_membrane.py    # E2: how far one measured response carries in a conductance-driven membrane (several minutes)
    python e3_synapse.py     # E3: the synapse that tires: the three tests, paired inputs, trains (seconds)

`systems.py` holds the shared pieces: the waveform (copied from the signalling lesson's
`stairwell.py`), the band, the membrane and the synapse. Each program prints what the page
shows (`*.stdout.txt` are those prints) and writes a JSON file (`e1.json`, `e2.json`,
`e3.json`, `worked.json`) from which every number on the page is read.

`finals.txt` collects the lines fixed before the runs and whether each held.

Markers in the programs: `[source]` read in a text, with its conditions; `[choice]` a number
the lesson picks; `[ours]` arithmetic or simulation of ours. See `data-provenance.md`.
