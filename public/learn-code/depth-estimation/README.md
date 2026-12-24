# Programs of the depth estimation lesson

Python 3.12 with NumPy, SciPy, OpenCV 5, scikit-image and PyTorch 2.6. Run each program from this folder.

| Program | What it does | Time |
| --- | --- | --- |
| `road_scenes.py` | draws streets with exact depth; shows two pairs of worlds with one picture | seconds |
| `depth_scores.py` | scores, the scale-invariant loss, alignment, and rules that never see the photograph | seconds |
| `lift_points.py` | lifts depth maps to points; a room corner and a real edge | seconds |
| `next_frame.py` | what the picture error says about moving cars and about a real pair | about a minute |
| `boxes_on_ground.py` | a 3D box from a 2D box, a flat road and the camera's height | seconds |
| `train_depth.py` | trains the small network and scores it beside simple rules | see below |
| `learn_from_views.py` | the same network without depth labels | see below |
| `robust_fit.py` | practice 7 | seconds |
| `use_a_depth_model.py` | a published model through Transformers. **Not run here**; it downloads weights | |

The two training programs choose the graphics card if there is one and the processor otherwise, and print which.
One run took about two minutes (`train_depth.py`, 2,800 steps) or a minute and a half (`learn_from_views.py`, 2,000 steps)
on an RTX 2060. On a processor, short trials on four threads ran at about 0.7 and 0.4 seconds a step, which suggests
half an hour and a quarter of an hour; the full runs were not made there. Use `--steps` for a shorter trial, or `--rules` to score
only the rules, without training (seconds, once the pictures are drawn). The output shown for `learn_from_views.py` is the one with `--rules`.
The programs write their drawn pictures to a folder `depth-data` beside them and reuse it.
Two runs with the same seed on a graphics card can differ, and by a lot for pixels that the training says nothing about.

`next_frame.py --save` also writes the three Motorcycle pictures shown in the lesson.
