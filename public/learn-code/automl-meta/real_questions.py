"""41 questions from 17 sources that ship with scikit-learn and statsmodels.
Usage: python real_questions.py 0 2   (part 0 of 2)"""
import sys
import time
from pathlib import Path

import numpy as np
import statsmodels.api as sm
from sklearn import datasets as sk
from sklearn.model_selection import train_test_split

from worlds import cheap_look, score_settings


def frame(source):
    """One of the statsmodels datasets as a table."""
    return getattr(sm.datasets, source).load_pandas().data.copy()

def above_median(values):
    values = np.asarray(values, float)
    return (values > np.median(values)).astype(int)

def windows(series, length):
    """Row i holds `length` neighbouring values; the question is about the value that follows."""
    return np.array([series[i - length:i] for i in range(length, len(series))])


def tasks():
    """(source, question) -> (columns, classes)"""
    questions = {}

    def add(source, question, X, y):
        X = np.asarray(X, float)
        y = np.unique(np.asarray(y), return_inverse=True)[1]
        complete = np.isfinite(X).all(1)
        questions[source, question] = (X[complete], y[complete])

    # scikit-learn
    cancer, wine, iris = sk.load_breast_cancer(), sk.load_wine(), sk.load_iris()
    add("breast_cancer", "malignant", cancer.data, cancer.target)
    add("wine", "cultivar", wine.data, wine.target)
    add("iris", "species", iris.data, iris.target)
    add("iris", "2 of 3", iris.data[50:], iris.target[50:])

    digits = sk.load_digits()
    add("digits", "ten", digits.data, digits.target)
    add("digits", "even", digits.data, digits.target % 2)
    add("digits", "above 4", digits.data, digits.target > 4)
    for a, b in ((3, 8), (4, 9), (1, 7)):
        chosen = (digits.target == a) | (digits.target == b)
        add("digits", f"{a} or {b}", digits.data[chosen], digits.target[chosen])

    diabetes = sk.load_diabetes(scaled=False)
    add("diabetes", "progress", diabetes.data, above_median(diabetes.target))
    for column, question in ((1, "sex"), (2, "bmi"), (3, "pressure")):
        answer = diabetes.data[:, column]
        add("diabetes", question, np.delete(diabetes.data, column, 1), answer if question == "sex" else above_median(answer))

    # statsmodels: one column becomes the question, the others stay
    election = frame("anes96").drop(columns=["popul"])
    rules = {"vote": lambda v: v, "PID": lambda v: v >= 4, "educ": lambda v: v >= 5, "income": above_median, "TVnews": above_median}
    for column, rule in rules.items():
        add("anes96", column, election.drop(columns=[column]), rule(election[column]))

    survey = frame("fair")
    rules = {"affairs": lambda v: v > 0, "rate_marriage": lambda v: v >= 5, "religious": lambda v: v >= 3, "children": lambda v: v > 0}
    for column, rule in rules.items():
        add("fair", column, survey.drop(columns=[column]), rule(survey[column]))

    travel = frame("modechoice")
    add("modechoice", "choice", travel[["ttme", "invc", "invt", "gc", "hinc", "psize"]], travel["choice"])

    health = frame("randhie")
    rules = {"mdvis": lambda v: v > 0, "hlthg": lambda v: v, "physlm": lambda v: v > 0, "idp": lambda v: v}
    for column, rule in rules.items():
        add("randhie", column, health.drop(columns=[column]), rule(health[column]))

    schools = frame("star98")
    add("star98", "maths", schools.iloc[:, 2:], above_median(schools.NABOVE / (schools.NABOVE + schools.NBELOW)))
    add("star98", "poverty", schools.iloc[:, 3:14], above_median(schools.LOWINC))

    # series: does the next value go up?
    economy = frame("macrodata")
    growth = np.diff(np.log(economy[["realgdp", "realcons", "realinv", "realgovt", "realdpi", "cpi", "m1"]]), axis=0)
    state = np.c_[growth, economy[["tbilrate", "unemp", "infl"]].iloc[1:]]
    for column in ("unemp", "infl", "tbilrate"):
        add("macrodata", column + " up", state[:-1], np.diff(economy[column].values[1:]) > 0)

    spots = frame("sunspots").SUNACTIVITY.values
    add("sunspots", "up", windows(spots, 8), np.diff(spots)[7:] > 0)

    carbon = np.diff(frame("co2").co2.interpolate().values[::4])
    add("co2", "up", windows(carbon, 8), carbon[8:] > 0)

    sea = frame("elnino").iloc[:, 1:].values
    sea = (sea - sea.mean(0)).ravel()  # each month against its own mean
    add("elnino", "warmer", windows(sea, 6), np.diff(sea)[5:] > 0)
    add("elnino", "warm in 6", windows(sea, 6)[:-5], sea[11:] > 0)

    # small tables
    firms = frame("grunfeld")
    add("grunfeld", "invest", firms[["value", "capital", "year"]], above_median(firms.invest))
    add("grunfeld", "value", firms[["invest", "capital", "year"]], above_median(firms.value))

    states = frame("statecrime")
    add("statecrime", "violent", states.drop(columns=["violent"]), above_median(states.violent))

    births = frame("fertility")
    years = [str(year) for year in range(1960, 1971)]
    births = births[years + ["2010"]].dropna()
    add("fertility", "2010", births[years], above_median(births["2010"]))
    return questions


if __name__ == "__main__":
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    questions = tasks()
    rows = {"name": [], "cv": [], "fresh": [], "look": [], "facts": []}
    for source, question in list(questions)[part::parts]:
        X, y = questions[source, question]
        size = min(300, int(0.6 * len(y)))
        cv, fresh, look = [], [], []
        for split in (4501, 4502):
            X_train, X_fresh, y_train, y_fresh = train_test_split(X, y, train_size=size, random_state=split, stratify=y)
            X_fresh, y_fresh = X_fresh[:3000], y_fresh[:3000]
            tried, final = score_settings(X_train, y_train, X_fresh, y_fresh, split)
            cv.append(tried)
            fresh.append(final)
            look.append(cheap_look(X_train, y_train, split))
        for key, value in {"name": f"{source}|{question}", "cv": cv, "fresh": fresh, "look": look, "facts": [size, X.shape[1], len(y_fresh)]}.items():
            rows[key].append(value)
    target = Path(__file__).parent / "tables" / f"real-{part}-of-{parts}.npz"
    np.savez_compressed(target, **{key: np.array(value) for key, value in rows.items()})
    print(f"part {part}: {time.process_time():.0f} s of processor time")
