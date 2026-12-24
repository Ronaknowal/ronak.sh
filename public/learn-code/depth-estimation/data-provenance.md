# About the data of the depth estimation lesson

## Drawn roads

`road_scenes.py` draws every street: a flat road, two to five boxes with simple wave patterns, a sky, and a little noise.
Depth is computed, not measured. All cameras are 1.5 m above the road. The networks of sections 7 and 9 saw nothing else.

These pictures cannot show how a method works on photographs. They have no lens, shadows, reflections, glass, hills or clutter.
Boxes come in four kinds with sizes that vary by 10%, and the patterns have a fixed size in metres, so a network can learn
usual sizes, and can partly guess the focal length, more easily than in the real world.

`road-f90.png` and `road-f180.png` show one test street, its true depth and the guess of one trained network:
`train_depth.py --cameras one --seed 1 --test`, twelfth test street (first training run of that seed).

## The photograph pair

The Motorcycle scene belongs to the Middlebury 2014 stereo data:

> D. Scharstein, H. Hirschmüller, Y. Kitajima, G. Krathwohl, N. Nešić, X. Wang and P. Westling.
> High-resolution stereo datasets with subpixel-accurate ground truth.
> German Conference on Pattern Recognition (GCPR 2014), Münster, Germany, September 2014.

The Middlebury data page (https://vision.middlebury.edu/stereo/data/, read on 23 December 2026) gives permission
to use and publish the images and disparity maps on that site, and asks for this citation.
The programs load the quarter-size copy that ships with scikit-image (`skimage.data.stereo_motorcycle`, 741 x 500 pixels).
`motorcycle-photo.jpg` is the left picture at half its width and height. `motorcycle-measured.png`, `motorcycle-found.png`
and `motorcycle-lowest-error.png` were computed from the pair by `next_frame.py`; every second pixel is kept.

One pair is not a benchmark. It shows that a failure exists on a real photograph, not how often it happens.
