# Programs of the camera geometry lesson

Python 3.12 with NumPy 2.4, SciPy 1.16, OpenCV 5.0 and, for the real pair, scikit-image 0.25, on a CPU.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | `--save` writes |
| --- | --- | --- |
| `project_point.py` | one point from the room to a pixel and back to a ray; K after resizing | |
| `camera_core.py` | the camera model, the flat board and random board views (imported, not run) | |
| `undistort.py` | bending a point as the lens does, and undoing it | |
| `calibrate_board.py` | draws ten board pictures, finds corners, calibrates from scratch and with OpenCV | `board-view.png`, `board-view.json` |
| `calibration_sets.py` | five sets of board pictures, tested on new pictures | `two-calibrations.json` |
| `two_views.py` | epipolar line, E and F, eight-point method, matches on one wall | |
| `stereo_rig.py` | pose of the pair from the board, rectification, depth errors | |
| `match_strip.py` | block matching on a strip with a known answer | `strips.json` |
| `match_real_pair.py` | block matching, left-right check, path costs and StereoSGBM on a photograph pair | pictures, maps, `real-pair.json` |
| `brightness_match.py` | solution of practice 7 | |

Most take a few seconds. `calibrate_board.py` and `calibration_sets.py` need about half a minute each,
`match_real_pair.py` one to three minutes and about 0.8 GB of memory.
The last printed digits can depend on the library versions.
