"""Place a picture on a map: camera pose from known 3D points and their pixels."""
import cv2
import numpy as np

from two_view import project, rays, turn_error, turn_matrix

K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])


def solve(X, uv, ransac, seed=0):
    if ransac:
        cv2.setRNGSeed(seed + 1)
        _, turn, t, ok = cv2.solvePnPRansac(X, uv, K, None, reprojectionError=3.0, iterationsCount=500, confidence=.999)
        ok = ok.ravel()
        turn, t = cv2.solvePnPRefineLM(X[ok], uv[ok], K, None, turn, t)      # least squares on the agreeing ones
    else:
        _, turn, t = cv2.solvePnP(X, uv, K, None)
    R = cv2.Rodrigues(turn)[0]
    return R, -R.T @ t.ravel()                                              # turn, and where the camera stands


def main():
    R, C = turn_matrix([3, -10, 2]), np.array([.3, .05, .2])
    print('60 known points 2 to 6 m away, 0.5 pixel noise; median over 40 draws')
    print('  wrong matches   map error   method          camera off by   turn off by')
    for bad, blur in ((0, 0), (.3, 0), (.3, .02)):
        for ransac in ((False, True) if blur == 0 else (True,)):
            off = []
            for seed in range(40):
                rng = np.random.default_rng(seed)
                X = rays(K, np.c_[rng.uniform(20, 620, 60), rng.uniform(20, 460, 60)]) * rng.uniform(2, 6, (60, 1))
                uv = project(K, R, -R @ C, X) + rng.normal(0, .5, (60, 2))
                wrong = np.arange(60) < 60 * bad
                uv[wrong] = np.c_[rng.uniform(0, 640, wrong.sum()), rng.uniform(0, 480, wrong.sum())]
                Rk, Ck = solve(X * (1 + rng.normal(0, blur, (60, 1))), uv, ransac, seed)
                off.append([1000 * np.linalg.norm(Ck - C), turn_error(R, Rk)])
            m = np.median(off, 0)
            print(f"  {bad:13.0%}   {f'{blur:.0%} of Z':>9}   {'RANSAC, refined' if ransac else 'all matches':15s}"
                  f" {m[0]:9.1f} mm   {m[1]:8.2f} degrees")


if __name__ == '__main__':
    main()
