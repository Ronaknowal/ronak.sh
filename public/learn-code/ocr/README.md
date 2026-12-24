# OCR and document understanding: programs

Run every program from this folder with Python 3.12.

| File | What it does | Time |
| --- | --- | --- |
| `scores.py` | character and word error rates, three normalisations, pooled against averaged, finding and reading scored together | seconds |
| `prepare.py` | finds the angle of a page, limits for ink and paper under a shadow, full stops under a median filter | seconds |
| `ctc.py` | collapse, all paths, forward table, best path, beam search; compared with PyTorch's `ctc_loss` | seconds |
| `order.py` | reading order of the notice: straight across, XY-cut at 1,160 pairs of gaps, table marked first | about 10 seconds |
| `library.py` | reads the notice with Tesseract: words, boxes, confidences, a sum check; `--easyocr` adds EasyOCR | seconds; needs Tesseract |
| `reader.py` | trains a small line reader, with CTC or with attention | see below |
| `compare.py` | recomputes, from the counts for every test line in `readings.json` and `word-list-counts.json`, the comparison of the two kinds of reader, the left-out pieces, the guesses that do not read, and the shares for the word list | seconds |
| `page.py` | draws a notice with exact boxes, so that you can make your own page | seconds |

`python page.py` writes `my-notice.png` and `my-notice.json` with a font that comes with matplotlib, or with the font file you name.
`notice.png` was drawn by the same program with Noto Serif. No font files are included; see `data-provenance.md`.

`python reader.py` makes 40 steps, to see that everything works. That took almost 5 minutes on the processor of a busy laptop. The readers in the lesson took 1,200 steps of 64 lines: 5 to 14 minutes each on a shared laptop graphics card.
Without `--fonts` the reader uses the fonts that come with matplotlib, so its results will differ from those in the lesson.

Packages: NumPy, Pillow, OpenCV (`opencv-python`), PyTorch 2.6, matplotlib. `library.py` calls the separate program Tesseract
(5.4.0 in the lesson) with its English data. EasyOCR 1.7.1 is optional, and the program does not let it download anything.
Each `*.stdout.txt` file holds the complete output of one run.
