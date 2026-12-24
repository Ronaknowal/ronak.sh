"""Scenes of three colored shapes: the drawing rules, the questions and the fixed splits."""
import math
import numpy as np
from PIL import Image, ImageDraw

COLORS = {"red": (214, 40, 40), "blue": (40, 80, 210), "yellow": (245, 205, 50),
          "white": (250, 250, 250), "black": (15, 15, 15), "purple": (135, 50, 165)}
SHAPES = ["circle", "square", "triangle", "star", "cross", "heart"]
NAMES = list(COLORS)
CORNERS = ["top left", "top right", "bottom left", "bottom right"]
AREA = 1900.0                       # every shape covers the same area before resizing


def outline(shape):
    if shape == "circle":
        p = [(math.cos(a), math.sin(a)) for a in np.linspace(0, 2 * math.pi, 60, endpoint=False)]
    elif shape == "square":
        p = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    elif shape == "triangle":
        p = [(math.sin(a), -math.cos(a)) for a in (0, 2 * math.pi / 3, 4 * math.pi / 3)]
    elif shape == "star":
        p = [((1, .42)[k % 2] * math.sin(k * math.pi / 5), -(1, .42)[k % 2] * math.cos(k * math.pi / 5)) for k in range(10)]
    elif shape == "cross":
        a, b = 1, 1 / 3
        p = [(-b, -a), (b, -a), (b, -b), (a, -b), (a, b), (b, b), (b, a), (-b, a), (-b, b), (-a, b), (-a, -b), (-b, -b)]
    else:
        t = np.linspace(0, 2 * math.pi, 80, endpoint=False)
        p = list(zip(16 * np.sin(t) ** 3, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))))
    p = np.array(p, float)
    x, y = p.T
    area = abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2
    p = p * math.sqrt(AREA / area)
    return p - (p.max(0) + p.min(0)) / 2


OUTLINES = {s: outline(s) for s in SHAPES}


def draw_scene(scene):
    k = 4                           # draw four times larger, then average down
    img = Image.new("RGB", (224 * k, 224 * k), (scene["grey"],) * 3)
    d = ImageDraw.Draw(img)
    for o in [scene["objects"][i] for i in scene["order"]]:
        a = math.radians(o["turn"])
        turn = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
        centre = np.array([56 + 112 * (o["corner"] % 2) + o["dx"], 56 + 112 * (o["corner"] // 2) + o["dy"]])
        p = (OUTLINES[SHAPES[o["shape"]]] @ turn * o["size"] + centre) * k
        d.polygon([tuple(q) for q in p], fill=COLORS[NAMES[o["color"]]])
    return img.resize((224, 224), Image.BOX)


def make_split(n, seed, used):
    rng = np.random.default_rng(seed)
    out = []
    while len(out) < n:
        empty = int(rng.integers(4))
        corners = [c for c in range(4) if c != empty]
        shapes, colors = rng.permutation(6)[:3], rng.permutation(6)[:3]
        key = (empty, *map(int, shapes), *map(int, colors))
        if key in used:
            continue
        used.add(key)
        out.append({"grey": int(rng.integers(95, 176)), "order": rng.permutation(3).tolist(), "objects": [
            {"corner": c, "shape": int(s), "color": int(k), "size": float(rng.uniform(.85, 1.15)),
             "dx": float(rng.uniform(-8, 8)), "dy": float(rng.uniform(-8, 8)), "turn": float(rng.uniform(-15, 15))}
            for c, s, k in zip(corners, shapes, colors)]})
    return out


def caption(scene):
    w = [f"a {NAMES[o['color']]} {SHAPES[o['shape']]}" for o in scene["objects"]]
    return f" {w[0]}, {w[1]} and {w[2]}."


def ask(kind, x):
    return {"color": lambda: f"Question: What color is the {SHAPES[x]}? Answer:",
            "place": lambda: f"Question: What shape is at the {CORNERS[x]}? Answer:",
            "presence": lambda: f"Question: Is there a {SHAPES[x]}? Answer:"}[kind]()


def answer(scene, kind, x):
    """The true answer as a word, or None if the question does not fit this scene."""
    for o in scene["objects"]:
        if kind == "color" and o["shape"] == x:
            return NAMES[o["color"]]
        if kind == "place" and o["corner"] == x:
            return SHAPES[o["shape"]]
    if kind == "presence":
        return "yes" if any(o["shape"] == x for o in scene["objects"]) else "no"
    return None


ALLOWED = {"color": NAMES, "place": SHAPES, "presence": ["yes", "no"]}


def splits():
    used = set()
    return {"train": make_split(8000, 11, used), "val": make_split(1000, 12, used), "test": make_split(2000, 13, used)}


def questions(scenes, seed):
    """One question of each kind for every scene: {kind: [x, ...]}."""
    rng = np.random.default_rng(seed)
    q = {"color": [], "place": [], "presence": []}
    for s in scenes:
        q["color"].append(s["objects"][rng.integers(3)]["shape"])
        q["place"].append(s["objects"][rng.integers(3)]["corner"])
        q["presence"].append(int(rng.integers(6)))
    return q
