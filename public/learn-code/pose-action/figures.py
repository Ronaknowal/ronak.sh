"""Draw stick figures with 13 named joints. Every figure is made here; none is a person."""
import cv2
import numpy as np

SIZE = 96  # pictures are 96 x 96 pixels
JOINTS = ["head", "left shoulder", "right shoulder", "left elbow", "right elbow", "left wrist", "right wrist",
          "left hip", "right hip", "left knee", "right knee", "left ankle", "right ankle"]
OTHER_SIDE = [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11]  # left <-> right
LIMBS = [(1, 2), (7, 8), (1, 7), (2, 8), (1, 3), (3, 5), (2, 4), (4, 6), (7, 9), (9, 11), (8, 10), (10, 12)]


def proportions(rng):
    """upper arm, forearm, thigh, shin, half shoulder width, half hip width; torso length is 1"""
    return np.array([.62, .55, .85, .80, .36, .20]) * rng.uniform(.85, 1.15, 6)


def body(arms, legs, prop, facing=1, tilt=0.0):
    """Joint positions. An angle is 0 when a limb hangs down and grows outwards, away from the body.
    facing = 1: toward us, so the person's left is on the picture's right. facing = -1: seen from behind."""
    upper, fore, thigh, shin, shoulder, hip = prop
    up, across = np.array([np.sin(tilt), -np.cos(tilt)]), np.array([np.cos(tilt), np.sin(tilt)])
    out = np.zeros((13, 2))
    out[0] = 1.38 * up
    for side in (0, 1):  # 0 = the person's left
        o = facing * (1 if side == 0 else -1)
        step = lambda length, angle: length * np.array([o * np.sin(angle), np.cos(angle)])
        out[1 + side] = up + o * shoulder * across
        out[7 + side] = o * hip * across
        out[3 + side] = out[1 + side] + step(upper, arms[side][0])
        out[5 + side] = out[3 + side] + step(fore, arms[side][1])
        out[9 + side] = out[7 + side] + step(thigh, legs[side][0])
        out[11 + side] = out[9 + side] + step(shin, legs[side][1])
    return out


def random_body(rng):
    """One body in picture coordinates, facing us. Both sides use the same distribution."""
    arms, legs = [], []
    for _ in (0, 1):
        a = rng.uniform(-np.pi, np.pi)
        arms.append((a, a + rng.uniform(-2.2, 2.2)))
        t = rng.uniform(-.1, 1.5)
        legs.append((t, t - rng.uniform(-.1, 1.5)))
    p = body(arms, legs, proportions(rng), 1, rng.uniform(-.25, .25))
    low, high = p.min(0), p.max(0)
    torso = rng.uniform(.72, .90) * SIZE / ((high - low).max() + .5)
    return (p - (low + high) / 2) * torso + SIZE / 2 + rng.uniform(-4, 4, 2), torso


def draw(p, torso, eyes, blocks, look):
    """look = (background grey, seed of the background lines). Lines, limbs and blocks do not depend on `eyes`."""
    grey, seed = look
    rng = np.random.default_rng(seed)
    img = np.full((SIZE, SIZE), grey, np.uint8)
    for _ in range(3):
        a, b, c, d = (int(v) for v in rng.integers(0, SIZE, 4))
        cv2.line(img, (a, b), (c, d), int(np.clip(grey + rng.integers(-40, 40), 0, 255)), int(rng.integers(1, 4)), cv2.LINE_AA)
    ink = 20 if grey > 120 else 235
    fine = lambda q: tuple(int(round((v - .5) * 16)) for v in q)  # edge coordinates -> OpenCV's pixel indices, in 1/16 pixel
    for a, b in LIMBS:
        cv2.line(img, fine(p[a]), fine(p[b]), ink, max(2, round(torso * .11)), cv2.LINE_AA, 4)
    r = torso * .24
    cv2.circle(img, fine(p[0]), int(r * 16), ink, -1, cv2.LINE_AA, 4)
    if eyes:
        for dx in (-.4, .4):
            cv2.circle(img, fine(p[0] + r * np.array([dx, -.1])), int(max(1.2, r * .22) * 16), grey, -1, cv2.LINE_AA, 4)
    for x0, y0, x1, y1 in blocks:
        cv2.rectangle(img, (int(x0), int(y0)), (int(x1), int(y1)), int(np.clip(255 - grey, 60, 200)), -1)
    return img


def head_block(p, torso):
    r = torso * .36
    return p[0, 0] - r, p[0, 1] - r, p[0, 0] + r, p[0, 1] + r


def inside(p, block):
    x0, y0, x1, y1 = block
    return (p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 1] > y0) & (p[:, 1] < y1)


def picture(rng):
    """One example: picture, named joints, visibility flags (2 visible, 1 hidden), facing us?, head covered?"""
    p, torso = random_body(rng)
    front, covered = rng.random() < .5, rng.random() < .25
    blocks = [head_block(p, torso)] if covered else []
    if rng.random() < .35:  # a second block over some joint
        centre, half = p[rng.integers(1, 13)], rng.uniform(5, 11, 2)
        blocks.append((*(centre - half), *(centre + half)))
    img = draw(p, torso, front, blocks, (int(rng.integers(60, 200)), int(rng.integers(1 << 30))))
    flags = np.full(13, 2)
    for b in blocks:
        flags[inside(p, b)] = 1
    named = p if front else p[OTHER_SIDE]  # from behind, the picture's right side is the person's right
    return img, named, flags if front else flags[OTHER_SIDE], front, covered


def pictures(seed, n):
    rng = np.random.default_rng(seed)
    return tuple(np.array(v) for v in zip(*(picture(rng) for _ in range(n))))


def triples(seed, n):
    """n bodies, each drawn three times: facing us, from behind, head covered. Only the head differs.
    Kept: wrists at least 20 pixels apart, and no wrist under the block."""
    rng, imgs, joints = np.random.default_rng(seed), [], []
    while len(imgs) < n:
        p, torso = random_body(rng)
        look, block = (int(rng.integers(60, 200)), int(rng.integers(1 << 30))), head_block(p, torso)
        if np.linalg.norm(p[5] - p[6]) < 20 or inside(p, block)[5:7].any():
            continue
        imgs.append([draw(p, torso, True, [], look), draw(p, torso, False, [], look), draw(p, torso, True, [block], look)])
        joints.append(p)
    return np.array(imgs), np.array(joints)


if __name__ == "__main__":
    from sklearn.ensemble import ExtraTreesClassifier
    img, joints, flags, front, covered = pictures(1, 6000)
    print("6000 pictures", img.shape[1:], "| facing us", int(front.sum()), "| head covered", int(covered.sum()))
    print("hidden joints per picture", round(float((flags == 1).sum(1).mean()), 2))
    same = triples(2, 50)[0]
    print("facing us and from behind, covered: largest difference in 50 pairs",
          max(int(np.abs(draw(*a, True, [head_block(*a)], (120, 5)).astype(int) - draw(*a, False, [head_block(*a)], (120, 5))).max())
              for a in (random_body(np.random.default_rng(k)) for k in range(50))))

    def guess(name, x, rows):
        """Can `x` tell front from behind? Trained on the first two thirds of the rows, tested on the rest."""
        x, y = x[rows].reshape(rows.sum(), -1), front[rows]
        cut = len(x) * 2 // 3
        ok = ExtraTreesClassifier(300, random_state=0, n_jobs=4).fit(x[:cut], y[:cut]).predict(x[cut:]) == y[cut:]
        print(f"  {name:44s}{ok.sum():5d} of {len(ok):5d} = {ok.mean():.3f}")
    unnamed = np.where(front[:, None, None], joints, joints[:, OTHER_SIDE])
    small = img.reshape(-1, 24, 4, 24, 4).mean((2, 4))
    print("front or behind, guessed from (a coin gives 0.500):")
    guess("the whole picture, head covered", small, covered)
    guess("background and block brightness", np.c_[img[:, 0, 0], img[:, -1, -1], covered], covered | True)
    guess("joint positions without their names", unnamed, covered | True)
    guess("hidden flags, unnamed", np.where(front[:, None], flags, flags[:, OTHER_SIDE]), covered | True)
    eyes = np.array([im[int(p[0, 1]) - 4:int(p[0, 1]) + 5, int(p[0, 0]) - 6:int(p[0, 0]) + 7] - float(im[0, 0])
                     if 8 < p[0, 0] < 88 and 6 < p[0, 1] < 90 else np.zeros((9, 13)) for im, p in zip(img, joints)])
    guess("the head's own pixels, head visible", eyes, ~covered)
