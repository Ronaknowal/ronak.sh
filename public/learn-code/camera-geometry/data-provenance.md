# About the data of the camera geometry lesson

## The photograph pair

The Motorcycle scene belongs to the Middlebury 2014 stereo data:

> D. Scharstein, H. Hirschmüller, Y. Kitajima, G. Krathwohl, N. Nešić, X. Wang and P. Westling.
> High-resolution stereo datasets with subpixel-accurate ground truth.
> German Conference on Pattern Recognition (GCPR 2014), Münster, Germany, September 2014.

The Middlebury data page (https://vision.middlebury.edu/stereo/data/, read on 23 December 2026) gives permission
to use and publish the images and disparity maps on that site, and asks for this citation.
The programs load the quarter-size copy that ships with scikit-image (`skimage.data.stereo_motorcycle`,
741 x 500 pixels). `motorcycle-left.jpg` and `motorcycle-right.jpg` are that copy at half its width and height.
The `map-` and `wrong-` pictures were computed from it by `match_real_pair.py`; every second pixel is kept.

The measured disparity belongs to the left picture: the point at column u appears at column u - d on the right.
The program tests this by comparing grey levels for both signs.

## Made data

The camera, its lens, the board pictures, the matches and the strips are simulated by the programs, so the
right answers are known. Real calibration pictures add effects that these do not have, such as boards that
bend, motion blur and lenses that the formula describes only roughly.

## What these data cannot show

One photograph pair is not a benchmark. The windows and prices of section 11 were tried on the same pair
that they are scored on.
