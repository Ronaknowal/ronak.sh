"""Two made floor plans, seen by cameras whose pictures are one row of 64 pixels.
X points right and Z up the page. Lengths are in units. Imported by the other programs."""
import numpy as np

W, F, C = 64, 64.0, 31.5            # pixels in a row, focal length in pixels, middle of the row
HALF = 1.5                          # the plan reaches from -1.5 to 1.5 both ways
BACK = np.array([.92, .92, .92])    # known light background

# disc: centre, radius, colour, stripes; box: centre, half sizes, turn, colour, stripes
SCENES = {
    1: [("disc", (-.55, .35), .42, (.85, .25, .20), 7),
        ("box", (.60, .45), (.32, .32), .5, (.20, .45, .80), 4),
        ("disc", (.35, -.60), .16, (.95, .70, .15), 2),
        ("box", (-.45, -.60), (.45, .07), -.3, (.45, .25, .60), 3)],
    2: [("disc", (.50, -.40), .38, (.90, .50, .15), 5),
        ("box", (-.60, -.30), (.28, .38), -.4, (.15, .25, .55), 3),
        ("disc", (-.30, .65), .20, (.60, .20, .50), 3),
        ("box", (.55, .60), (.40, .06), .7, (.75, .20, .20), 5)],
}


def camera(angle, radius=3.0):
    """A camera on the circle that looks at the middle: its place, its right hand, its forward direction."""
    place = radius * np.array([np.cos(angle), np.sin(angle)])
    forward = -place / radius
    return place, np.array([forward[1], -forward[0]]), forward


def rays(cameras):
    """One ray per pixel. Whole numbers u are pixel centres."""
    x = (np.arange(W) - C) / F
    starts, directions = [], []
    for place, right, forward in cameras:
        d = x[:, None] * right + forward
        directions.append(d / np.linalg.norm(d, axis=1, keepdims=True))
        starts.append(np.tile(place, (W, 1)))
    return np.concatenate(starts), np.concatenate(directions)


def look(scene, starts, directions):
    """What the rays really meet: exact colour and distance of the nearest shape."""
    nearest = np.full(len(starts), np.inf)
    colour = np.tile(BACK, (len(starts), 1))
    for shape in SCENES[scene]:
        kind, centre, size = shape[0], np.array(shape[1]), shape[2]
        base, stripes = np.array(shape[-2]), shape[-1]
        o = starts - centre
        if kind == "disc":
            along = (o * directions).sum(1)
            inside = along ** 2 - (o * o).sum(1) + size ** 2
            r = np.where(inside > 0, -along - np.sqrt(np.maximum(inside, 0)), np.inf)
        else:
            c, s = np.cos(shape[3]), np.sin(shape[3])
            turn = np.array([[c, s], [-s, c]])
            with np.errstate(divide="ignore", invalid="ignore"):
                a = (-np.array(size) - o @ turn.T) / (directions @ turn.T)
                b = (np.array(size) - o @ turn.T) / (directions @ turn.T)
            enter, leave = np.minimum(a, b).max(1), np.maximum(a, b).min(1)
            r = np.where((enter < leave) & (enter > 0), enter, np.inf)
        hit = r < nearest
        if hit.any():
            p = starts[hit] + r[hit, None] * directions[hit] - centre
            light = .55 + .45 * (np.sin(stripes * np.arctan2(p[:, 1], p[:, 0])) > 0)
            colour[hit], nearest[hit] = base * light[:, None], r[hit]
    return colour, nearest


def take_pictures(scene, cameras):
    """Pictures as an array (cameras, 64 pixels, 3 colours)."""
    return look(scene, *rays(cameras))[0].reshape(len(cameras), W, 3)


def training_angles(views, arc=360):
    """Equal steps round the circle, or from end to end of a shorter arc."""
    return np.deg2rad(np.arange(views) * arc / (views if arc == 360 else views - 1))


def test_angles(scene):
    """24 places where no training picture was taken, drawn at random once and kept."""
    return np.sort(np.random.default_rng(20261223 + scene).uniform(0, 2 * np.pi, 24))


def gap(angles, training):
    """Angle in degrees from each view to the nearest training picture, and which picture that is."""
    d = np.abs((np.asarray(angles)[:, None] - training + np.pi) % (2 * np.pi) - np.pi)
    return np.rad2deg(d.min(1)), d.argmin(1)


def mixed(angles, training, pictures):
    """The two nearest training pictures added up. The closer one in angle counts more, in proportion."""
    d = np.abs((np.asarray(angles)[:, None] - training + np.pi) % (2 * np.pi) - np.pi)
    first, second = np.argsort(d, axis=1, kind="stable")[:, :2].T
    row = np.arange(len(d))
    share = (d[row, second] / (d[row, first] + d[row, second]))[:, None, None]
    return share * pictures[first] + (1 - share) * pictures[second]


def decibels(a, b):
    """PSNR for colours between 0 and 1, over all pixels and all three colours."""
    return float(-10 * np.log10(np.mean((np.asarray(a) - np.asarray(b)) ** 2)))


if __name__ == "__main__":
    for scene in SCENES:
        test = test_angles(scene)
        truth = take_pictures(scene, [camera(a) for a in test])
        print(f"scene {scene}: plain background scores {decibels(np.broadcast_to(BACK, truth.shape), truth):.1f} dB on the 24 test views")
        for views in (4, 16, 48):
            training = training_angles(views)
            away, which = gap(test, training)
            known = take_pictures(scene, [camera(a) for a in training])
            print(f"  {views:2d} training pictures: test views lie {away.mean():4.1f} degrees from one on average"
                  f" (largest {away.max():4.1f}); copying the nearest scores {decibels(known[which], truth):.1f} dB,"
                  f" mixing the two nearest {decibels(mixed(test, training, known), truth):.1f} dB")
        training = training_angles(16, 180)
        known, outside = take_pictures(scene, [camera(a) for a in training]), test > training[-1]
        made = mixed(test, training, known)
        print(f"  16 on half the circle: mixing scores {decibels(made[~outside], truth[~outside]):.1f} dB inside"
              f" and {decibels(made[outside], truth[outside]):.1f} dB outside")
    one, new, two = take_pictures(1, [camera(np.deg2rad(a)) for a in (22.5, 45, 67.5)])
    print(f"opening drawing: camera 1 scores {decibels(one, new):.1f} dB, camera 2 {decibels(two, new):.1f} dB,"
          f" half of each {decibels((one + two) / 2, new):.1f} dB")
