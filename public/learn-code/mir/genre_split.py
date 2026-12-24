"""Does the score change when no artist is on both sides? Made-up genres, made-up artists.

python genre_split.py            the six songs and 2 worlds (about 1 minute)
python genre_split.py 20 out.csv the 20 worlds of the lesson, every answer saved
"""
import csv
import sys

import numpy as np
from make_music import piece
from onset_tempo import mel_bands, power
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

GENRES, ARTISTS, SONGS, FOLDS = 3, 8, 5, 4             # artists per genre, songs per artist
CONDITIONS = {"own sound": (1, 1), "no own sound": (0, 1), "genres mean nothing": (1, 0)}


def world(seed, own_sound, meaning):
    """Songs of one invented world. Returns features, genre and artist of every song."""
    rng = np.random.default_rng([9620, seed, own_sound, meaning])
    bands, across = mel_bands(1024), np.linspace(0, 1, 40)
    X, genre, artist = [], [], []
    for g in range(GENRES):
        lean = meaning * (g - 1)                       # -1, 0, 1: what the genre changes
        for a in range(ARTISTS):
            tilt = 1.3 + 0.15 * lean + own_sound * rng.normal(0, 0.35)
            drums = np.exp(own_sound * rng.normal(0, 0.5))
            colour = own_sound * sum(rng.normal(0, 6) * np.cos(np.pi * j * across) for j in (1, 2, 3, 4))
            for _ in range(SONGS):
                bpm = np.exp(rng.normal(np.log(110) + 0.12 * lean, 0.15))
                song = piece(rng, beats=4, bpm=bpm, tilt=tilt + rng.normal(0, 0.1), drum_level=drums)
                level = 10 * np.log10(bands @ power(song["x"], 1024, 512) + 1e-6)
                mean = level.mean(axis=1) + colour
                X.append(np.r_[mean - mean.mean(), level.std(axis=1), np.log(bpm)])
                genre.append(g)
                artist.append(g * ARTISTS + a)
    return np.array(X), np.array(genre), np.array(artist)


def folds(seed, genre, artist, whole_artists):
    """Four folds with the same number of songs per genre; whole artists stay together if asked."""
    rng = np.random.default_rng([9621, seed])
    fold = np.empty(len(genre), int)
    for g in range(GENRES):
        if whole_artists:
            for place, a in enumerate(rng.permutation(np.unique(artist[genre == g]))):
                fold[artist == a] = place % FOLDS      # 8 artists: two in every fold
        else:
            songs = rng.permutation(np.flatnonzero(genre == g))
            fold[songs] = np.arange(len(songs)) % FOLDS
    return fold


def predict(X, y, fold):
    answers = np.empty(len(y), int)
    for f in range(FOLDS):
        model = make_pipeline(StandardScaler(), LogisticRegression(C=0.1, max_iter=1000))
        answers[fold == f] = model.fit(X[fold != f], y[fold != f]).predict(X[fold == f])
    return answers


def six_songs():
    songs = [("A1", "Ana", "A", 2.0, 7.0), ("A2", "Ana", "A", 2.4, 6.6), ("A3", "Ben", "A", 7.2, 7.0),
             ("B1", "Cleo", "B", 6.6, 3.6), ("B2", "Cleo", "B", 7.0, 3.2), ("B3", "Dev", "B", 4.4, 5.2)]
    for hold_out in (False, True):
        right = 0
        for name, artist, genre, *place in songs:
            others = [s for s in songs if s[0] != name and not (hold_out and s[1] == artist)]
            near = min(others, key=lambda s: (s[3] - place[0]) ** 2 + (s[4] - place[1]) ** 2)
            right += near[2] == genre
            print(f"  {name} ({artist}) -> {near[0]} ({near[1]}): genre {near[2]}, {'right' if near[2] == genre else 'wrong'}")
        print(f"{'artist left out' if hold_out else 'all other songs allowed'}: {right} of 6 right\n")


if __name__ == "__main__":
    six_songs()
    worlds = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    rows, songs = [], []
    for name, setting in CONDITIONS.items():
        for seed in range(worlds):
            X, genre, artist = world(seed, *setting)
            by_song, by_artist = folds(seed, genre, artist, False), folds(seed, genre, artist, True)
            shared = predict(X, genre, by_song)
            apart = predict(X, genre, by_artist)
            tempo = predict(X[:, -1:], genre, by_artist)
            who = predict(X, artist, by_song)
            rows.append([name, seed, *(np.mean(p == genre) for p in (shared, apart, tempo)), np.mean(who == artist)])
            songs += [[name, seed, i, *map(int, values)] for i, values in
                      enumerate(zip(genre, artist, by_song, by_artist, shared, apart, tempo, who))]
        r = np.array([row[2:] for row in rows if row[0] == name])
        print(f"{name:20s} songs split {r[:, 0].mean():.3f}  artists split {r[:, 1].mean():.3f}  "
              f"tempo alone {r[:, 2].mean():.3f}  naming the artist {r[:, 3].mean():.3f}", flush=True)
    print(f"chance: 1/3 for a genre, 1/24 for an artist.  worlds: {worlds}" + ("  (too few for a conclusion)" if worlds < 10 else ""))
    if len(sys.argv) > 2:
        with open(sys.argv[2], "w", newline="") as file:
            csv.writer(file).writerows([["condition", "world", "song", "genre", "artist", "fold_songs", "fold_artists",
                                         "says_songs_split", "says_artists_split", "says_tempo_alone", "says_artist"], *songs])
