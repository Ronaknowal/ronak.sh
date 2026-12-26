"""One film, written out as numbers for the page's first drawing.

The pictures come from films.py itself, so the drawing cannot drift away from the
programme: nothing is drawn in JavaScript but the grey of each pixel.

    python make_photos.py
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import films as W

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "src", "learn", "data", "ssl-video-photos.js")


def main():
    # one display of world 311, the exam world; the first film whose timetable is
    # "backing", because its engine visibly goes back once
    pics, clean, engine, run, display = W.make(311, 3, 20)
    want = next(i for i in range(len(pics)) if W.RUN_NAMES[run[i]] == "backing")
    film = pics[want]
    grey = lambda a: [int(round(max(0, min(255, 255 * v)))) for v in a.reshape(-1)]
    diff = np.abs(np.diff(film, axis=0))
    data = {
        "film": [grey(p) for p in film],
        "difference": [grey(d * 4) for d in diff],   # four times, to be visible at all
        "engines": [[int(v) for v in W.ENGINES[k].reshape(-1)] for k in range(len(W.ENGINES))],
        "about": {"world": 311, "engine": int(engine[want]),
                  "timetable": W.RUN_NAMES[run[want]], "display": int(display[want]),
                  "wide": W.WIDE, "high": W.HIGH,
                  "changed": round(float((np.abs(np.diff(clean[want], axis=0)) > 1e-9).mean()), 4),
                  "differenceTimes": 4},
    }
    body = ("// Written by public/learn-code/ssl-video/make_photos.py from films.py.\n"
            "// Grey of each pixel, 0 to 255, picture by picture. Do not edit by hand.\n"
            "export const photos = " + json.dumps(data) + ";\n")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(body)
    print(f"wrote ssl-video-photos.js ({len(body)} bytes); film {want}, engine "
          f"{data['about']['engine']}, timetable {data['about']['timetable']}, "
          f"{data['about']['changed']} of pixels change")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
