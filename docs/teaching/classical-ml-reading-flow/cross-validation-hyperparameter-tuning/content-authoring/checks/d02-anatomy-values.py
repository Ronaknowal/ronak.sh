"""Author check: the cell values drawn in D02 (six Penguins rows).

Run from content-authoring/:  python -B checks/d02-anatomy-values.py
Output is saved beside this file as d02-anatomy-values.txt.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "programmes"))
from cv_penguins import load_data, make_model  # noqa: E402

TRAIN, VALIDATE, ASSESS = [0, 1, 152, 276], [153, 277], [2]


def bill_state(model):
    numeric = model["prepare"].named_transformers_["numeric"]
    return (numeric["impute"].statistics_[0], numeric["scale"].mean_[0],
            numeric["scale"].scale_[0])


def main():
    X, y = load_data()
    for rows, role in [(TRAIN, "T"), (VALIDATE, "V"), (ASSESS, "A")]:
        for i in rows:
            print(role, i, X.loc[i].tolist(), y.loc[i])
    scores = {}
    for k in [1, 3]:
        model = make_model().set_params(classify__n_neighbors=k)
        model.fit(X.loc[TRAIN], y.loc[TRAIN])
        predicted = model.predict(X.loc[VALIDATE]).tolist()
        scores[k] = sum(p == t for p, t in zip(predicted, y.loc[VALIDATE]))
        print(f"k={k} state (bill length) median/mean/scale",
              [round(v, 4) for v in bill_state(model)],
              "V predictions", predicted, f"correct {scores[k]}/2")
    chosen = max(scores, key=scores.get)
    final = make_model().set_params(classify__n_neighbors=chosen)
    final.fit(X.loc[TRAIN + VALIDATE], y.loc[TRAIN + VALIDATE])
    predicted = final.predict(X.loc[ASSESS]).tolist()
    print(f"chosen k={chosen}; refit state (bill length) median/mean/scale",
          [round(v, 4) for v in bill_state(final)])
    print("A prediction", predicted, "target", y.loc[ASSESS].tolist())


if __name__ == "__main__":
    main()
