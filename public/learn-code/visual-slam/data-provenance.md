# About the data of the visual SLAM lesson

## The photograph pair

The Motorcycle scene belongs to the Middlebury 2014 stereo data:

> D. Scharstein, H. Hirschmüller, Y. Kitajima, G. Krathwohl, N. Nešić, X. Wang and P. Westling.
> High-resolution stereo datasets with subpixel-accurate ground truth.
> German Conference on Pattern Recognition (GCPR 2014), Münster, Germany, September 2014.

The Middlebury data page (https://vision.middlebury.edu/stereo/data/, read on 23 December 2026) gives permission
to use and publish the images and disparity maps on that site, and asks for this citation.
The programs load the quarter-size copy that ships with scikit-image (`skimage.data.stereo_motorcycle`, 741 x 500 pixels)
and turn the right photograph by a known angle. `motorcycle-turned.jpg` is that turned photograph at half its width and height.

A match counts as right if it lies within 3 pixels of the place given by the measured disparity. The disparity has its own
errors at the edges of objects, and points without a measurement are left out.

## The made room

Walls, floor and cupboards are covered with cut-outs of four pictures bundled with scikit-image 0.25.2: `brick`, `gravel`,
`grass` and `coffee`. The scikit-image documentation gives CC0 for all four. No person is visible in any of them.
Each of the five walks has its own room, path and picture noise, made from the lap number as the random seed.
`room-0.jpg` and `room-2.jpg` are pictures 0 and 2 of walk 1 at a reduced size.

## What these data cannot show

The room has no motion blur, changing light, rolling shutter, lens error, glass or people, and the program knows the
camera matrix exactly. Its walls have plenty of texture, which suits SIFT. So its errors in millimetres say nothing about a
real camera. They allow a fair comparison between two versions of one program. One photograph pair is not a benchmark.
