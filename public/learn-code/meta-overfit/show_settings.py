"""Freezes the settings and prints every score along each list. Writes runs/settings.json."""
import json
import numpy as np
from finals import *

if __name__ == "__main__":
    frozen = choose_settings()
    json.dump(frozen, open("runs/settings.json", "w"), indent=1)
    for c, cell in enumerate(CELLS):
        print("\n==", name(cell), "| rows: settings, columns: stops", ALL_STOPS)
        for arm in {**READER, **START}:
            s = scores_of(c, arm)
            pick = frozen[name(cell)][arm]
            print(arm, "->", pick["setting"], pick["stop"], round(pick["score"], 1))
            for k in range(12):
                print("   ", " ".join(f"{x:5.1f}" for x in s[k]), settings_of(arm)[k])
        for key in frozen[name(cell)]:
            if "straight" in key or "squares" in key:
                print(key, frozen[name(cell)][key])
