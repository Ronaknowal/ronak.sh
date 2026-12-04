"""Worked answers for the practice tasks; run beside the teaching programs.

This file is the answer key, kept apart from the teaching programs so that
downloading an exercise does not reveal its solution. It imports the teaching
modules in this directory and never runs their example sections.
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder, OrdinalEncoder, FunctionTransformer
from fitted_rulers import fit_ruler, transform
from category_policies import fit_categories, encode, ordinal
from masked_simple_imputation import fit_mixed, mixed_transform, fit_fill, fill
from nan_aware_donors import fit_donors, complete
from fitted_power_maps import forward, inverse
from fitted_quantile_maps import fit_quantiles, apply
from bins_polynomials_cycles import fit_bins, membership, monomials, cycle
from local_spline_basis import fit_splines, design
from fitted_target_encoding import fit_target, transform_target, cross_encode
from signed_feature_hashing import signed_hash
from conditional_iterative_completion import fit_completion, transform_completion
from pool_scalar_analyses import pool_scalar
from normal_completion_and_sensitivity import complete_normal


def new_penguin_record():
    """Task 11: a constructed new record through the fitted standard numeric branch."""
    data = pd.read_csv(Path(__file__).with_name('penguins.csv'))
    numeric = ['bill_length_mm', 'bill_depth_mm', 'flipper_length_mm', 'body_mass_g']
    train, _ = train_test_split(np.arange(len(data)), test_size=0.25, random_state=20,
                                stratify=data['species'])
    branch = Pipeline([('impute', SimpleImputer(strategy='median')), ('scale', StandardScaler())])
    branch.fit(data[numeric].iloc[train])
    record = pd.DataFrame([[47.0, np.nan, 215.0, 4475.0]], columns=numeric)
    return branch.transform(record)[0], branch.named_steps['impute'].statistics_


def indicator_solution():
    """Task 10: robust ruler plus one indicator per numeric input."""
    train = np.array([[10., 100., 7.], [20., np.nan, 7.], [30., 300., 7.], [np.nan, 500., 7.]])
    categories = ['b', 'a', None, 'a']
    state = fit_mixed(train, categories, robust=True)
    before = (state[0].values.copy(), state[1].center.copy(), state[1].scale.copy(), state[2].copy())
    robust = mixed_transform(state, [[np.nan, 100., 7.]], [None])
    np.testing.assert_allclose(robust, [[0, -2, 0, 0, 0, 1, 1, 0, 0]])
    after = (state[0].values, state[1].center, state[1].scale, state[2])
    assert all(np.array_equal(a, b) for a, b in zip(before, after))
    return robust, state[1].center, state[1].scale


def donor_solution():
    """Task 8: four columns and four donors; only rows with the target donate."""
    donors = np.array([[3., 23., np.nan, 50.], [np.nan, 19., 2., 70.],
                       [6., np.nan, np.nan, 90.], [5., 20., 1., np.nan]])
    query = [[4., 20., 1., np.nan]]
    first, trace = complete(fit_donors(donors), query, k=2)
    changed = donors.copy()
    changed[2, 0] = np.nan
    second, changed_trace = complete(fit_donors(changed), query, k=2)
    return first, trace[0], second, changed_trace[0]


def feedback_solution():
    """Task 9: recorded-query distances versus feeding a fill back in."""
    donors = fit_donors([[0., 5., 0., np.nan], [2., 7., 0., 100.],
                         [3., 5., 70., 200.], [1., 9., 40., np.nan]])
    recorded, trace = complete(donors, [[1., 5., np.nan, np.nan]], k=1)
    forbidden, _ = complete(donors, [[1., 5., recorded[0, 2], np.nan]], k=1)
    return recorded, forbidden, trace


def target_changed():
    """Task 19: a seven-row table; change row 4's target."""
    c = ['A', 'A', 'B', 'B', 'C', 'C', 'A']
    y = np.array([1., 0., 0., 1., 1., 0., 1.])
    folds = np.array([0, 1, 0, 1, 0, 1, 0])
    splits = [(np.flatnonzero(folds != f), np.flatnonzero(folds == f)) for f in [0, 1]]
    before = cross_encode(c, y, splits)['encoded']
    changed = y.copy()
    changed[4] = 0.
    after = cross_encode(c, changed, splits)['encoded']
    return before, after


def unsmoothed_solution():
    """Task 20: alpha = 0 full-fit and out-of-fold codes on another seven-row table."""
    c = ['A', 'B', 'A', 'C', 'B', 'A', 'C']
    y = np.array([1., 0., 0., 1., 1., 1., 0.])
    folds = np.array([0, 0, 1, 1, 0, 1, 1])
    splits = [(np.flatnonzero(folds != f), np.flatnonzero(folds == f)) for f in [0, 1]]
    full = transform_target(fit_target(c, y, 0.), c + ['D'])
    oof = cross_encode(c, y, splits, alpha=0.)['encoded']
    return full, oof


def collision_solution():
    """Task 22: four tokens and two buckets."""
    mapping = {'apple': (0, 1), 'pear': (0, -1), 'banana': (1, 1), 'plum': (1, -1)}
    bags = [{'apple': 2, 'pear': 1, 'banana': 3, 'plum': 1}, {'apple': 1, 'banana': 2},
            {'apple': 1, 'banana': 2, 'plum': 1}]
    return signed_hash(bags, 2, mapping)[0].toarray()


def sweep_solution():
    """Task 23: one a-then-b sweep on another incomplete two-column table."""
    table = [[2., 5.], [4., 9.], [6., np.nan], [np.nan, 15.], [10., 21.]]
    fitted, completed, trace = fit_completion(table, max_iter=1)
    later = transform_completion(fitted, [[np.nan, 13.]])
    return fitted, completed, later


def sensor_solution():
    # Amount is a magnitude in declared units; direction is cyclic degrees.
    # Grade order comes from the domain. Device ID is nominal. All are available
    # before the prediction; y is deliberately absent from preparation.
    amount = np.array([[10.], [20.], [np.nan], [40.]])
    angle = np.array([350., 10., 30., 150.])
    grade = ['low', 'high', 'medium', 'low']
    device = ['a', 'a', 'b', None]
    q_amount, q_angle = np.array([[30.], [np.nan]]), np.array([359., 1.])
    q_grade, q_device = ['medium', 'new'], ['c', None]
    imputer = fit_fill(amount, ['amount'])
    completed, _ = fill(imputer, amount, ['amount'])
    ruler = fit_ruler(completed, ['amount'])
    category = fit_categories(device, min_count=2)
    filled, mask = fill(imputer, q_amount, ['amount'])
    onehot, names = encode(category, q_device, unknown='infrequent_if_exist')
    scratch = np.column_stack([transform(ruler, filled, ['amount']), cycle(q_angle),
                               ordinal(q_grade, ['low', 'medium', 'high']), onehot, mask])
    # Group using the same explicit fitted custom policy before ordinary
    # one-hot encoding; sklearn native rare grouping differs for missing.
    prepared_device = ['a', 'a', '@rare', '@missing']
    query_device = ['@rare', '@missing']
    X = np.column_stack([amount, angle, grade, prepared_device]).astype(object)
    Q = np.column_stack([q_amount, q_angle, q_grade, query_device]).astype(object)
    library = ColumnTransformer([
        ('amount', Pipeline([('fill', SimpleImputer(strategy='median')),
                             ('scale', StandardScaler())]), [0]),
        ('direction', FunctionTransformer(lambda X: cycle(np.asarray(X[:, 0], float)), validate=False), [1]),
        ('grade', OrdinalEncoder(categories=[['low', 'medium', 'high']],
                                 handle_unknown='use_encoded_value', unknown_value=-1), [2]),
        ('device', OneHotEncoder(categories=[list(category.vocabulary)],
                                 handle_unknown='ignore', sparse_output=False), [3]),
    ]).fit(X)
    ordinary = np.column_stack([library.transform(Q), np.isnan(q_amount)])
    np.testing.assert_allclose(scratch, ordinary, atol=1e-12)
    assert scratch.shape == (2, 8)
    return scratch, ('amount', 'cos_direction', 'sin_direction', 'grade', *names, 'amount_missing')


if __name__ == '__main__':
    sparse = np.array([[4., 0., 0.], [0., 0., 6.], [0., 3., 0.], [0., 0., 0.]])
    print('Task 5 equal predictions:', round(float(np.dot([2., 50., 4.], [.3, .04, .5])), 10),
          round(float(np.dot([2., 1., 4.], [.3, 2., .5])), 10),
          'penalties:', round(.3**2 + .04**2 + .5**2, 6), round(.3**2 + 2.**2 + .5**2, 6),
          'nonzeros before/after centring:', int(np.count_nonzero(sparse)),
          int(np.count_nonzero(sparse - sparse.mean(axis=0))))
    state = fit_categories(['x', 'x', 'x', 'y', 'y', 'z', None, None], min_count=2)
    print('Task 7 columns:', list(state.vocabulary), 'rows z, w, missing, y:',
          encode(state, ['z', 'w', None, 'y'], unknown='infrequent_if_exist')[0].tolist())
    state3 = fit_categories(['x', 'x', 'x', 'y', 'y', 'z', None, None], min_count=3)
    print('Task 7 minimum count 3:', list(state3.vocabulary), encode(state3, ['y'], unknown='infrequent_if_exist')[0].tolist())
    first, trace, second, _ = donor_solution()
    print('Task 8 squared distances:', np.round(np.square(trace['distance']), 6).tolist(),
          'fill:', first.tolist(), 'after E3 a is missing:', second.tolist())
    recorded, forbidden, trace = feedback_solution()
    print('Task 9 squared distances:', np.round(np.square(trace[0]['distance']), 6).tolist(),
          'recorded-query route:', recorded.tolist(), 'feedback route:', forbidden.tolist())
    robust, center, scale = indicator_solution()
    print('Task 10 robust centre/scale:', center.tolist(), scale.tolist(), 'row:', robust.tolist())
    coordinates, medians = new_penguin_record()
    print('Task 11 medians:', medians.tolist(), 'numeric coordinates:', np.round(coordinates, 4).tolist())
    print('Task 15 Yeo-Johnson lambda .5:', forward([48., -48.], .5).tolist(),
          'lambda 2:', np.round(forward([-48.], 2.), 6).tolist(), 'lambda 0:', forward([-48.], 0.).tolist())
    print('Task 16 near-zero/inverse:', forward([50.], 1e-9, 'box-cox').tolist(),
          inverse([np.log(50.)], 0., 'box-cox').tolist())
    landmarks = fit_quantiles([[5.], [10.], [10.], [20.], [80.]], ['x'])
    edges = fit_bins([5., 10., 10., 20., 80.], 4, 'quantile')
    print('Task 17 quantile of 10, 12, 500:', apply(landmarks, [[10.], [12.], [500.]], ['x']).ravel().tolist(),
          'inverse of 1:', apply(landmarks, [[1.]], ['x'], inverse=True).ravel().tolist(),
          'edges:', edges.tolist(), 'bin of 10:', membership([10.], edges).tolist())
    basis = design(fit_splines([0., 1., 2.]), [1.25])
    print('Task 18 products:', monomials([[3., -1.]])[0].tolist(), 'basis:', basis.tolist(),
          'response:', float(basis[0] @ [1., -2., 5.]), 'months 2 and 4:', np.round(cycle([2., 4.], 12.), 6).tolist())
    print('Task 19 codes before/after:', [np.round(x, 6).tolist() for x in target_changed()])
    print('Task 20 full fit A,B,A,C,B,A,C,D / out of fold:', [np.round(x, 6).tolist() for x in unsmoothed_solution()])
    print('Task 22 buckets X, Y, Y with plum:', collision_solution().tolist())
    fitted, completed, later = sweep_solution()
    print('Task 23 models:', [(m.target, round(float(m.coefficient[0]), 10), round(float(m.intercept), 10)) for m in fitted.sequence])
    print('Task 23 completed/later:', np.round(completed, 10).tolist(), np.round(later, 10).tolist())
    print('Task 24 pooled:', pool_scalar([8., 10., 10., 12.], [1.]*4))
    for delta in [-5., 3.5]:
        print('Task 25 delta:', delta, complete_normal([8., 10., np.nan, 12., np.nan], delta=delta)['pooled']['estimate'])
    matrix, names = sensor_solution()
    print('Task 26 columns:', names, 'rows:', np.round(matrix, 6).tolist())
