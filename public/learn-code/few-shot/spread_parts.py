"""The three causes of spread, from many scored cards."""
import numpy as np


def parts(accuracy, coin, shot, writers=100):
    """accuracy [sign sets, deals]: score of a card on all writers - shot remaining drawings of each sign.
    coin: mean over the 5 signs of p (1 - p), where p is the share of right answers for one sign.

    v_query    one query of each of 5 signs: the mean of p (1 - p), without its small-sample shortfall, over 5
    v_support  scores of one sign set over deals, less what the finite number of queries adds
    v_class    means of the sign sets, less what the finite number of deals adds
    """
    queries, deals = writers - shot, accuracy.shape[1]
    v_query = coin.mean() * queries / (queries - 1) / 5
    v_support = accuracy.var(1, ddof=1).mean() - v_query / queries
    v_class = accuracy.mean(1).var(ddof=1) - accuracy.var(1, ddof=1).mean() / deals
    return np.array([v_class, v_support, v_query])
