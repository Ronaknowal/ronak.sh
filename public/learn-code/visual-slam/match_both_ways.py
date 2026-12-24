"""Solution of practice 8: the ratio test, matching both ways, and both together on the photograph pair."""
import cv2
import numpy as np

from match_pair import distance_from_truth, photographs


def main():
    left, right, shift, turn = photographs()
    sift = cv2.SIFT_create(2000)
    (ka, a), (kb, b) = (sift.detectAndCompute(p, None) for p in (left, right))
    there = cv2.BFMatcher().knnMatch(a, b, k=2)
    back = cv2.BFMatcher().match(b, a)
    j = np.array([m.trainIdx for m, _ in there])
    ratio = np.array([m.distance / max(n.distance, 1e-9) for m, n in there])
    home = np.array([m.trainIdx for m in back])[j] == np.arange(len(j))      # does the way back end where it began?
    uv1, uv2 = np.array([k.pt for k in ka]), np.array([k.pt for k in kb])[j]
    miss, _ = distance_from_truth(uv1, uv2, shift, turn)
    known, good = np.isfinite(miss), miss < 3
    print('list          kept   right among kept   right matches kept')
    for name, keep in (('no test', known), ('ratio 0.8', ratio < .8), ('both ways', home), ('both tests', home & (ratio < .8))):
        keep = keep & known
        print(f'{name:12s} {keep.sum():5d}  {good[keep].mean():16.1%}  {good[keep].sum() / good[known].sum():18.1%}')
    for name, wrong in (('ratio 0.8 only', (ratio < .8) & ~home), ('both ways only', home & (ratio >= .8))):
        wrong = wrong & known
        print(f'passes {name}: {wrong.sum()} matches, {good[wrong].mean():.0%} right')


if __name__ == '__main__':
    main()
