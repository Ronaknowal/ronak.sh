# Programs of the lesson Action Potential Propagation and Myelinated Axon Conduction

Python 3 with NumPy and SciPy, one processor thread (set OMP_NUM_THREADS=1). Run each from this folder.

| program | what it does | output |
|---|---|---|
| hhlib.py | squid-membrane rates and patch: the Hodgkin-Huxley lesson's firing/hhlib.py, byte for byte | — |
| axonsim.py | the axon simulator: bare and wrapped fibres, nodes with squid-type channels | — |
| e1_bare.py | passive pulse; bare-axon speed against diameter, grid, time step and temperature; a space-time map | e1_bare.json, e1_bare.stdout.txt |
| e2_diameter.py | wrapped fibre scaled in every length against a bare axon, 20 °C | e2_diameter.json, .stdout.txt |
| e3_spacing.py GROUP | speed against node spacing in 26 fibres (groups 0 to 3); the square-root ceiling test | e3_spacing_GROUP.json, .stdout.txt |
| e3_fine.py SECONDS | four fibres again with 20 segments per internode and half the time step | e3_fine.json, .stdout.txt |
| wu.py | speed at 329 µm divided by speed at longer spacings, beside the ceiling | wu.json, wu.stdout.txt |
| maps.py | the active stretch and time per hop at six spacings; node voltages for the space-time map | maps.json, maps.stdout.txt |
| e4_margins.py PART | channel margin (parts 0 and 1) and one common form of the charge ratio (part 2) | e4_margins_PART.json, .stdout.txt |
| e5_demyelin.py PART | one thinned internode: delay and block (0), shortened neighbours (1), warming (2) | e5_demyelin_PART.json, .stdout.txt |

e3_nok_unbalanced.json holds the run of e3_spacing.py group 3 with the node without potassium defined
with its leak unchanged (k_scale 0 only); that node fired by itself and the definition was changed.
Settings and their sources are in data-provenance.md.
