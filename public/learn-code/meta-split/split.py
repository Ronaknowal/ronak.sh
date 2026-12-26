"""Split drawings by the units that will be new tomorrow, and count what is left over.

    python split.py

Every drawing has a sign, a script and a writer. "new" names the units that must be new in the exam:
any of "sign", "script", "writer". A drawing is used only if ALL its named units lie in the same part.
"""
import numpy as np

PARTS = ("past", "choosing", "exam")


def share_out(units, sizes, rng):
    """Shuffle different units and deal them to the three parts. sizes = three counts."""
    units = np.unique(units)
    if sum(sizes) != len(units) or min(sizes) < 1:
        raise ValueError(f"{len(units)} units cannot be shared out as {tuple(sizes)}")
    order = rng.permutation(units)
    ends = np.cumsum(sizes)
    return {part: np.sort(group) for part, group in zip(PARTS, np.split(order, ends[:-1]))}


def split(table, new, sizes, seed=0):
    """table: {"sign": [...], "script": [...], "writer": [...]}, one entry per drawing.
    sizes: {"script": (6, 2, 4), ...}, the number of units in each part -> an array of part names.
    Drawings whose units fall into different parts get "unused".
    """
    rng = np.random.default_rng(seed)
    part = None
    for unit in new:
        values = np.asarray(table[unit])
        groups = share_out(values, sizes[unit], rng)
        mine = np.empty(len(values), dtype="<U8")
        for name, members in groups.items():
            mine[np.isin(values, members)] = name
        part = mine if part is None else np.where(part == mine, part, "unused")
    check(table, part, new)
    return part


def check(table, part, new):
    """Refuse an unnamed drawing, an empty part, and a unit that must be new but is not."""
    unknown = set(np.unique(part)) - set(PARTS) - {"unused"}
    if unknown:
        raise ValueError(f"unknown part {sorted(unknown)}")
    for name in PARTS:
        if not (part == name).any():
            raise ValueError(f"no drawing in {name}")
    for unit in new:
        values = np.asarray(table[unit])
        for i, one in enumerate(PARTS):
            for other in PARTS[i + 1:]:
                both = np.intersect1d(values[part == one], values[part == other])
                if len(both):
                    raise ValueError(f"{unit} {both[0]} is in {one} and in {other}")


def archive(scripts=12, signs=20, writers=12):
    """Every sign drawn once by every writer; sign numbers are unique over the whole archive."""
    script, sign, writer = np.meshgrid(np.arange(scripts), np.arange(signs), np.arange(writers), indexing="ij")
    return {"script": script.ravel(), "sign": (script * signs + sign).ravel(), "writer": writer.ravel()}


def library_route(table, seed=0):
    """scikit-learn, whole scripts: first the exam, then the choosing group. The sizes count GROUPS."""
    from sklearn.model_selection import GroupShuffleSplit
    rows = np.arange(len(table["script"]))
    rest, exam = next(GroupShuffleSplit(1, test_size=4, random_state=seed).split(rows, groups=table["script"]))
    past, choosing = next(GroupShuffleSplit(1, test_size=2, random_state=seed).split(rest, groups=table["script"][rest]))
    part = np.empty(len(rows), dtype="<U8")
    part[exam], part[rest[past]], part[rest[choosing]] = "exam", "past", "choosing"
    return part


if __name__ == "__main__":
    table = archive()
    sizes = {"script": (6, 2, 4), "writer": (6, 2, 4), "sign": (120, 40, 80)}
    print("12 scripts of 20 signs, 12 writers,", len(table["sign"]), "drawings")
    for new in (["sign"], ["script"], ["writer"], ["script", "writer"]):
        part = split(table, new, sizes)
        print(f"new tomorrow: {' and '.join(new):17s}", ", ".join(f"{p} {(part == p).sum()}" for p in (*PARTS, "unused")))
    part = library_route(table)
    check(table, part, ["script", "sign"])
    print("scikit-learn, whole scripts:   ", ", ".join(f"{p} {(part == p).sum()}" for p in PARTS))
