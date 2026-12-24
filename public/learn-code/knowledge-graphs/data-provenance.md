# Where the data come from

Everything is invented: people, organisations, sources, texts, dates. City names are real, what is said about them is not. Nothing was downloaded. No text about a real person was used.

- A language model wrote the 30 texts from an invented timeline (`timeline.json`), and the 53 claims in `claims.jsonl` by hand-written rules (`phrases.json`). No extraction program was run: names, links and relations are given as right.
- The programs were tried on about 30 questions of our own. Four rules of the six builds were changed after that. Then all programs and data were frozen by hash (24 December 2026, 05:33).
- After the freeze a second run of a language model wrote 32 questions and a key. A third run answered them from the texts, schema, phrase table, guide and questions, without the key. Agreement: answer and entries 32 of 32; the same texts 30 of 32. In the two other cases (q02, q23) both sets are smallest sets of the same size, and `key.jsonl` accepts both.
- Five rules of the guide were made clearer before scoring. No answer changed. The key was then frozen and the builds scored once.
- No person checked the texts, the claims, the questions or the key.

After the scoring a further reading by a language model gave other answers to q09, q22 and q31. They are fair in everyday speech and stand in `everyday.jsonl`. The key was not changed. `ask.py` prints both totals.

The wrong-link count (`one_link.py`) first asked only on the first day of each month and showed no damage for d3, d4 and d7. It was then changed to every day and the latest state.

The build `ranges` follows the same written rules as the key. Its agreement with the key shows that the program does what the rules say.

The audit and the six worlds are drawn by the programs with fixed seeds (88001; 41000 and following). The two times, 45 and 25 seconds, are from Gao and colleagues (2019).

## SHA-256

- `README.md` 3aece29474e9fb9cf65720ef356a5674c83c5d572467734b6c9b3f515490f183
- `answers.json` 066a8e891d9724cf0d5508030abda67ff17254cace15f0b31a89b80071438cc5
- `answers.reader.jsonl` 26291df587a25a55cf07c5273fc7ab33949e1a7e082dc537250f258c92a46ad1
- `ask.py` 232bd4021ac0bca04680a5f7afaa928d70cbce49ba462ed6fda912f527aa15dc
- `audit.py` 04902fd6b3a9c1db70e61a294d893177811d0365666222bf4f3630d938704f9d
- `build_graph.py` 5c01cfb4e3c79c336ad389f20f7a7e96d691795fdca6765ece9173fc65cb6761
- `builds.py` 2fd217d4a64523198fc17b56ecf74444bd5b8636305fc409a33c52faf221e135
- `choose_window.py` f30328c981fe71e868c364dbfb94aa6316dfc572e05cec5cea87f061f6f8c457
- `claims.jsonl` 802131b904aa9c7701966d4be228bc12060a52bba0c3d37128164557ac501440
- `copies.py` 483544c1c7d2adc843c832a526797d29499dfb7bc575229a014a48c293603f26
- `everyday.jsonl` 922a1eabe0974cc3363dc9875e65d7aea826e3ca3d62188c82f3f86a88211219
- `key.jsonl` fcce7a396bdda5eaffdc51ac90df6fe03e79e7772f017bd56573b88910741190
- `key.writer.jsonl` 4c0903c0ee5093d2811ff60689c7840ade99b26568672d2bd3a56fcfc6331e23
- `one_day.py` 3eeae39e9947fa80249c1278e1ee350649428c947018de826185aa5e1bfda4de
- `one_link.py` 924acdd2607c306c4da62602fb4ecd2fe90874f896574ff2132b24023b76df85
- `phrases.json` 5baec34579c9b2c6246749207b6316fbe1caa7638a48a90a5964673d25294c8f
- `query_graph.py` 45939a898c7df7745fca419a1b8442cb511a2e1d1b07d1a6a05cf4bfdb4d36fb
- `questions.jsonl` 3c3b33911dcaa555f3f544375d36b12e561c62f7696f1bfcd0b860d4b00fe42b
- `schema.json` 7ade7b861116d1f2e66229220289603cee37e12651ca38589f2e8d4178bee753
- `test_graph.py` 40871f3eb58a6f1c4c8b581475d8fb1c23bce280a29603d7bb1d6a654218f6c4
- `texts.jsonl` c8cbfd44d0c932c392a711bd73ddb7d817e93a2e4511faf163503e5779b441ba
- `timeline.json` d172814bcbf3d40fc4d3a7e25b76cdaebd27eafc0635994dabb217a9f03accea
- `which_value.output.txt` 34015522a9fa6484f9171b368c8407e6e70aad97c7d05fa2e3606145dfa0a99d
- `which_value.py` b531e92212e2b7ebf10a85863d4693b0f8f1df70ee619b5d82d3bbd6c04ebc50
