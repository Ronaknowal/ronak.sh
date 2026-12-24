# About the pictures and data of the optical flow lesson

## Photographs

All photographs come with scikit-image 0.25.2 and are loaded from there.

| Picture | Used for | Rights, as stated by scikit-image unless noted |
| --- | --- | --- |
| `coffee` | the cup; training of the small network | CC0, by the photographer Rachel Michetti |
| `gravel`, `grass`, `brick` | backgrounds, the post; training | CC0, from CC0Textures |
| `chelsea` (a cat) | testing the small network | CC0, by the photographer Stefan van der Walt |
| `coins` | testing the small network | "No known copyright restrictions", Brooklyn Museum Collection; the museum's own page could not be opened when this was written |
| `hubble_deep_field` | testing the small network | NASA, ESA, G. Illingworth, D. Magee and P. Oesch (University of California, Santa Cruz), R. Bouwens (Leiden University) and the HUDF09 Team. Source: https://science.nasa.gov/asset/hubble/hubble-extreme-deep-field-xdf. NASA material is generally not under copyright in the United States: https://www.nasa.gov/nasa-brand-center/images-and-media/ |
| `stereo_motorcycle` | the real pair | Middlebury 2014 stereo data. The data page (https://vision.middlebury.edu/stereo/data/) permits use and publication of its images and disparity maps, and asks for the citation below |

> D. Scharstein, H. Hirschmüller, Y. Kitajima, G. Krathwohl, N. Nešić, X. Wang and P. Westling.
> High-resolution stereo datasets with subpixel-accurate ground truth. GCPR 2014, Münster, Germany.

The pictures shown on the page are made from `coffee`, `gravel` and `brick` only. The test photographs are not shown;
only errors measured on them are reported. The pages were read on 23 December 2026.

`cup-outline.json` was drawn by hand for this site.

## Made motion

The cup, the ground and the post are cut out, moved by whole steps on a grid four times finer, and averaged down. The
exact flow and the hidden pixels are therefore known. The pictures contain sideways motion only: no turning, growing,
blur, shadow, reflection or change of light. Results on them do not tell how a method does on ordinary film.

The training and test pairs of the small network are made the same way from textured rectangles and ellipses. No
photograph is used for both. The settings of DIS were chosen on pairs from the training photographs. For the test and that
choice every picture is cut to whole numbers from 0 to 255; the networks were trained on uncut values.
