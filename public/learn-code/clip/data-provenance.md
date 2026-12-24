# About the data

**The nine photographs** come with scikit-image and scikit-learn, so the programs need no download. The copies in `photos/` are the
middle square of each, resized to 224 x 224 and saved as JPEG for the page. The programs read the originals.

| File | Picture | Source and licence |
| --- | --- | --- |
| `cat.jpg` | scikit-image `chelsea` | photograph by Stéfan van der Walt, CC0 |
| `coffee.jpg` | scikit-image `coffee` | photograph by Rachel Michetti, Pikolo Espresso Bar, CC0 |
| `temple.jpg` | scikit-learn `china.jpg` | photograph by Daniel Büchele, CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/), cropped and resized; in one drawing a printed word is laid over it |
| `motorcycle.jpg` | scikit-image `stereo_motorcycle`, left picture | Middlebury 2014 stereo data: D. Scharstein, H. Hirschmüller, Y. Kitajima, G. Krathwohl, N. Nešić, X. Wang and P. Westling, "High-resolution stereo datasets with subpixel-accurate ground truth", GCPR 2014 |
| `galaxies.jpg` | scikit-image `hubble_deep_field` | NASA, ESA, G. Illingworth, D. Magee and P. Oesch (University of California, Santa Cruz), R. Bouwens (Leiden University) and the HUDF09 Team |
| `horse.jpg` | scikit-image `horse` | silhouette by Andreas Preuss (marauder), Openclipart, CC0 |
| `brick.jpg`, `gravel.jpg` | scikit-image `brick`, `gravel` | CC0 Textures, CC0 |
| `grass.jpg` | scikit-image `grass` | linolafett, DeviantArt, CC0 |

**Digits.** `load_digits` of scikit-learn: 1,797 handwritten digits of 8 x 8 pixels from the UCI Machine Learning Repository (E. Alpaydin
and C. Kaynak). 1,000 rows were used for every choice and 797 for the final test.

**Drawn scenes and shapes** are made by the programs from fixed random seeds.

**The model** is OpenAI's CLIP ViT-B/32. It is not stored here. Its training pairs were never published.
