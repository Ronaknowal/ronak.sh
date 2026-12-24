# Where the data come from

**Nine sounds.** Made by `nine_sounds.py` from pulses, noise and resonances. No recording and no real voice was used. 60 generated
voices for training, 15 for choosing settings, 40 for the test; 3,000, 300 and 800 clips with seeds 41, 42 and 43. The order of the
sounds is random, no sound follows itself, and a sound is not changed by its neighbours. t and k begin with 60 to 100 ms of quiet.
Nobody listened to these sounds.

**"See two".** The generated clip of the lesson Audio Sampling, Spectrograms & Speech Data Pipelines (`see-two.wav`, `make_clip.py`).
The lab of section 8 makes its own version in the page, with lengths and pitch set by the reader.

**Lines for counting and for reading.** Written for this lesson. The "outputs" were typed by us; no recogniser ran.

**News text.** AG News, a collection of news items gathered for research (Zhang, Zhao and LeCun, 2015), read from a local copy.
Training rows 0 to 99,999 were counted, rows 100,000 to 109,999 chose a setting, and rows 110,000 to 119,999 and the test file
gave the places that were scored. Places that share eight words in a row with the counted rows were left out. No text of the
collection is on the page, in this folder or in a saved output; `equal_words.csv` has row and word numbers and right or wrong.

**GPT-2.** The published small model of OpenAI (2019), read from a local copy and not changed. It was trained on web pages and may
have met some of these news items.
