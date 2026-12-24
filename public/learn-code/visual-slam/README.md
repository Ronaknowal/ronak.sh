# Programs of the visual SLAM lesson

Python 3.12 with NumPy 2.4, SciPy 1.16, OpenCV 5.0 and scikit-image 0.25, on a CPU. Nothing is downloaded.
Files ending in `.stdout.txt` hold the printed output.

| Program | What it does |
| --- | --- |
| `match_pair.py` | features on a photograph pair, the ratio test, how many draws RANSAC needs |
| `two_view.py` | four movements from E, triangulation, refinement (imported, not run) |
| `essential_to_pose.py` | from E to a movement, on made points |
| `many_orders.py` | the movement between the photographs, for 120 orders of the same matches |
| `two_rays.py` | two rays by hand and by SVD; depth error for six step sizes |
| `flat_or_turning.py` | flat scenes and pure turns: when one homography explains everything |
| `place_camera.py` | a camera's pose from known points, with wrong matches and with a wrong map |
| `small_bundle.py` | a bundle adjustment with 4 cameras and 5 points |
| `path_errors.py` | alignment, absolute and relative error, growth of drift |
| `match_both_ways.py` | solution of practice 8 |
| `room-lap/lap.py` | one walk through a made room: track, adjust, recognise the start, score |
| `room-lap/failures.py` | blur, blank walls, large steps, a moving body |
| `drawing_data.py` | writes the small pictures and JSON files that the drawings read |

Run them from the folder they are in. `room-lap/lap.py --lap 1` uses `room.py` (the room and its pictures), `track.py`
(the tracker) and `adjust.py` (bundle adjustment). It needs 1 to 4 minutes and less than 1 GB of memory, or up to
15 minutes with `--window 0`. The page shows laps 1 to 5 with both settings. Their printed results are in
`room-lap/walk-<lap>-window-<0 or 6>.stdout.txt`. 
`many_orders.py` reads the saved answers in `orders-*.json` and prints them at once; computing them again takes several minutes
(`python many_orders.py 0 40`, then `40 80` and `80 120`). `failures.py` also takes a few minutes, `match_pair.py` one to two, the others
a few seconds.
The last printed digits can depend on the library versions.
