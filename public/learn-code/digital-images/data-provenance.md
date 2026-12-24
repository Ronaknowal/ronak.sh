# About the data

**coffee.png** (600 x 400, colour). A cup of coffee at Pikolo Espresso Bar, photographed by Rachel Michetti and released under
CC0. It is the `coffee` picture of scikit-image, saved again as PNG without changing a pixel.

**brick.png** (512 x 512, grey). A brick wall from CC0 Textures, released under CC0. It is the `brick` picture of scikit-image,
whose authors tilted, turned and cropped the photograph. Saved again as PNG without changing a pixel.

**coffee-labels.json**. The outlines of the saucer, the cup and the spoon and the four keypoints were drawn by hand for this
lesson and checked by laying them over the photograph. They are accurate to a pixel or two. The outline of a hidden part (the
saucer behind the cup, the cup behind the spoon) is a guess at where the edge would be. All positions are edge coordinates: x to
the right, y down, (0, 0) at the outer top-left corner, the first pixel's centre at (0.5, 0.5).

**brick-by-8.png** is written by `aliasing.py`: the wall shrunk eight times in four ways, side by side: the middle pixel of
each block, OpenCV linear, Pillow bilinear and the block average.
**turned-36-times.png** is written by `warp.py`: the red channel of the photograph, before and after thirty-six turns of 10 degrees.

`silent_errors.py` reads twelve pictures that come with scikit-image: coffee, chelsea, rocket, astronaut, hubble_deep_field,
immunohistochemistry, camera, coins, brick, grass, gravel and moon. It crops each to its middle square. They are not copied here;
their sources are given in scikit-image's documentation. Its network is OpenAI's CLIP ViT-B/32.

Short rows of numbers and the stripe patterns in the lesson are made up.
