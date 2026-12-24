"""What else is in the vector? Microphones, and the settings that make a generated voice."""
import json
from pathlib import Path
import numpy as np
from vectors import CACHE, LDA, Plain, Trained, clips
from verify import equal_error
from voices import log_mel, make_microphone, make_voice, record, speak

HERE = Path(__file__).parent
VOICES, MICROPHONES = 40, 8


def microphone_set():
    """Every one of 40 new voices, twice on every one of the same 8 microphones."""
    file = CACHE / "microphones-7302.npz"
    if not file.exists():
        mics = [make_microphone(np.random.default_rng([7302, 999, m])) for m in range(MICROPHONES)]
        tables = []
        for v in range(VOICES):
            voice = make_voice(np.random.default_rng([7302, v]))
            for m in range(MICROPHONES):
                for c in range(2):
                    rng = np.random.default_rng([7302, v, m, c])
                    tables.append(log_mel(record(rng, speak(rng, voice, 3, rng.normal(0, 3)), mics[m])))
        np.savez(file, tables=np.stack(tables))
    return np.load(file)["tables"]


def setting_sets():
    kinds = {"everything": ("throat", "habits", "source", "pitch"), "throat and pitch only": ("throat", "pitch"),
             "everything but the throat": ("habits", "source", "pitch"), "pitch only": ("pitch",), "nothing": ()}
    for title, differ in kinds.items():
        file = CACHE / f"settings-{len(differ)}-{'throat' in differ}.npz"
        if not file.exists():
            tables = []
            for v in range(30):
                voice = make_voice(np.random.default_rng([7303, v]), differ)
                for c in range(6):
                    rng = np.random.default_rng([7303, v, c + 1])
                    tables.append(log_mel(record(rng, speak(rng, voice, 3, rng.normal(0, 3)), make_microphone(rng))))
            np.savez(file, tables=np.stack(tables))
        yield title, np.load(file)["tables"]


def microphone_rows(method, tables):
    v = method(tables)
    voice = np.repeat(np.arange(VOICES), MICROPHONES * 2)
    mic = np.tile(np.repeat(np.arange(MICROPHONES), 2), VOICES)
    i, j = np.triu_indices(len(v), 1)
    s, same, one = (v @ v.T)[i, j], voice[i] == voice[j], mic[i] == mic[j]
    out = []
    for trial in (~one, (same & ~one) | (~same & one), (same & one) | (~same & ~one)):
        out.append(100 * equal_error(s[trial], same[trial])[0])
    return out


if __name__ == "__main__":
    chosen = json.loads((HERE / "settings.json").read_text())
    how = chosen["directions"], chosen["shrinkage"]
    tables = microphone_set()
    print("Generated voices with fixed settings: these rates say nothing about real people.")
    print("Equal error rate, one 3 s clip against another, 40 new voices on the same 8 microphones")
    print("across:   every trial compares two microphones")
    print("hard:     same voice on two microphones, other voices on one")
    print("careless: same voice on one microphone, other voices on two\n")
    print(f"{'':52s}across    hard   careless")
    def line(title, r):
        print(f"{title:50s} {r[0]:6.1f}% {r[1]:6.1f}% {r[2]:8.1f}%", flush=True)
    train, _ = clips(7101, 160, 12, 3)
    line("plain", microphone_rows(Plain(train), tables))
    line("plain, each band's mean removed", microphone_rows(Plain(train, True), tables))
    many, single = [], []
    for seed in range(7101, 7106):
        x = clips(seed, 160, 12, 3)[0]
        many.append(microphone_rows(LDA(x, *how), tables))
        single.append(microphone_rows(LDA(clips(seed, 160, 12, 3, True)[0], *how), tables))
    for title, r in (("LDA, trained on many microphones, mean of 5", many), ("LDA, trained on one microphone per voice, mean of 5", single)):
        line(title, np.mean(r, 0))
        print("     single training sets, hard:", " ".join(f"{x[1]:.1f}" for x in r), "  careless:", " ".join(f"{x[2]:.1f}" for x in r))
    line("network 0, many microphones", microphone_rows(Trained(CACHE / "network-many-0.pt"), tables))
    line("network 0, one microphone per voice", microphone_rows(Trained(CACHE / "network-one-0.pt"), tables))
    print("\nWhich settings differ between the 30 voices        LDA   network 0   (LDA: training voices 7101)")
    lda, net = LDA(train, *how), Trained(CACHE / "network-many-0.pt")
    voice = np.repeat(np.arange(30), 6)
    i, j = np.triu_indices(180, 1)
    for title, x in setting_sets():
        e = [100 * equal_error((v @ v.T)[i, j], voice[i] == voice[j])[0] for v in (lda(x), net(x))]
        print(f"{title:46s} {e[0]:6.1f}% {e[1]:9.1f}%")
