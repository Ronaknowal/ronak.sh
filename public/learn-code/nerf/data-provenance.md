# About the data

Everything here was made by the programs in this folder. The two floor plans in `floor_plan.py` were written for this
lesson. Their pictures are computed exactly, one ray per pixel, without noise. There are no photographs, no recordings
and no pictures of people or real places.

- `grid-scene*.json`: fitted grids, all 24 new pictures, every score, and four stages of one fit.
- `grid-starts.json`: scores of the fits with 4 and 16 pictures from two more random starts.
- `splats-scene*.json`: fitted splats, camera errors, all 24 new pictures, every score, and the count of splats over time.
- `encode-line.json`: the curves and errors of the ten small networks.

The training pictures stand at equal steps on a circle. The 24 test places were drawn at random (seed 20261223 plus the
scene number) before any fit shown on the page was run, and each fit was scored on them once. The settings of the fits
were chosen earlier on scene 1, with 24 other views; scene 2 was used for no choice. Apart from the grid fits with
4 and 16 pictures (three random starts) and the small networks (two), every fit was run once from one random start.
