"""Checks made after the test: why the rooms hurt, how the vector for 60 s was fitted, what the reading itself misses.

python check_causes.py     needs the folder voice-cache that compare.py fills; about 7 minutes
"""
import json
import compare as X
import voices as V
import numpy as np
from copy_ways import Sample, pieces_of_the_sample


def main():
    system = X.make_system()
    settings = json.loads((X.HERE / "settings.json").read_text(encoding="utf8"))
    vector = {s: X.vector_way(system, s, *settings["vector"][str(s)]["setting"]) for s in (3, 10, 60)}
    pieces = {s: settings["pieces"][str(s)]["setting"] for s in (3, 10)}
    # the average error of the reading, learned from the system's own voices
    error = np.mean([system.tables[v] - V.true_table(V.make_voice(X.rng(X.SYSTEM, v))) for v in range(160)], 0)
    rows, spans = {}, []

    for v in range(60):
        voice = V.make_voice(X.rng(X.TEST, v))
        truth, mine = V.true_table(voice), {}
        note = lambda name, table: mine.setdefault(name, []).append(X.distance(table, truth))
        spans.append(np.ptp(truth, axis=1).mean())
        for k in range(4):
            note("10 s, fit for 10 s", vector[10](Sample(*X.sample_of(X.TEST, v, voice, 10, k))))
        for k in range(2):
            s = Sample(*X.sample_of(X.TEST, v, voice, 60, k))
            note("60 s, fit for 60 s", vector[60](s))
            note("60 s, fit for 10 s", vector[10](s))
            note("heights read from 60 s", s.table())
            note("the same, average error of the reading removed", s.table() - error)
        for seconds in (3, 10):
            x, marks = X.sample_of(X.TEST, v, voice, seconds, 0)
            for i in range(8):
                mic = V.make_microphone(X.rng(X.MICS, i))
                hear = lambda m: Sample(V.record(X.rng(X.MICS, i, v, seconds), x, m), marks)
                roomy = hear(mic)
                note(f"vector, {seconds} s, eight microphones", vector[seconds](roomy))
                note(f"pieces, {seconds} s, eight microphones", pieces_of_the_sample(system, roomy, *pieces[seconds]))
                if seconds == 3:
                    quiet = hear(dict(mic, noise_db=300))         # same slope and resonance, no hiss
                    note("vector, 3 s, the same without hiss", vector[3](quiet))
                    note("pieces, 3 s, the same without hiss", pieces_of_the_sample(system, quiet, *pieces[3]))
                else:
                    note("vector, 10 s, fit for 3 s", vector[3](roomy))
                    note("pieces, 10 s, setting for 3 s", pieces_of_the_sample(system, roomy, *pieces[3]))
        for name, values in mine.items():
            rows.setdefault(name, []).append(np.mean(values))

    print("Distance to the true table in dB, mean of 60 test voices")
    for name, values in rows.items():
        print(f"  {name:48} {np.mean(values):6.2f}")
    a, b = (np.array(rows[k]) for k in ("60 s, fit for 60 s", "10 s, fit for 10 s"))
    print(f"Vector: nearer with 60 s than with 10 s for {(a < b).sum()} of 60 voices; "
          f"largest loss {(a - b).max():.2f} dB")
    print(f"Loudest to quietest height within a vowel: {np.mean(spans):.0f} dB on average, "
          f"{min(spans):.0f} to {max(spans):.0f} by voice")


if __name__ == "__main__":
    main()
