"""Which homes are used for what. Written down before the final sounds were made."""
from sounds import dataset

SEED = {"A": 2101, "B": 2202}


def training(which="A", tied=False):
    return dataset(SEED[which], range(0, 40), tied=tied)


def validation(which="A"):
    return dataset(SEED[which], range(40, 60))


def test(which="A"):
    return dataset(SEED[which], range(60, 90))


def same_homes(which="A"):
    """New clips from the forty training homes."""
    return dataset(SEED[which], range(0, 40), clips=range(12, 18))
