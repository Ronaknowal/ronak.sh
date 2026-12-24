"""A round head as a pair of filters.

Angles: 0 degrees is straight ahead, positive is to the LEFT, 90 is the left ear.
The head is a hard ball without outer ears, so it cannot tell front from back or up from down.
"""
import numpy as np

HEAD = 0.0875     # radius in metres
SOUND = 343.0     # speed of sound in metres per second


def path_delay(azimuth):
    """Woodworth's delay between the ears in seconds, for -90 to 90 degrees. Positive: left ear first."""
    side = np.radians(azimuth)
    return HEAD / SOUND * (side + np.sin(side))


def at_ear(frequency, angle):
    """Pressure at a point on the ball, compared with no ball at all.

    angle: degrees between the direction of the source and the direction of the ear, seen from the centre.
    This is the exact series for a distant source and a hard ball. h is the spherical Hankel function.
    """
    x = 2 * np.pi * np.atleast_1d(np.asarray(frequency, float)) * HEAD / SOUND
    c = -np.cos(np.radians(angle))
    before, h = np.exp(1j * x) / x, -1j * np.exp(1j * x) / x      # h of order -1 and 0
    p_before, p, total = 0.0, 1.0, np.zeros(len(x), complex)
    for m in range(int(x.max() + 12 + 4 * x.max() ** (1 / 3))):
        slope = before - (m + 1) / x * h                          # derivative of h
        total += 1j ** (m + 1) * (2 * m + 1) * p / slope
        before, h = h, (2 * m + 1) / x * h - before
        p_before, p = p, ((2 * m + 1) * c * p - m * p_before) / (m + 1)
    return total / x ** 2


def decibels(ratio):
    return 20 * np.log10(np.abs(ratio))


def level_difference(frequency, azimuth):
    """Left ear minus right ear, in decibels."""
    return decibels(at_ear(frequency, 90 - azimuth)) - decibels(at_ear(frequency, 90 + azimuth))


def head_filters(azimuth, rate=48000, length=256, lead=48):
    """The two filters g_L and g_R as lists of numbers. `lead` samples of silence come first."""
    f = np.fft.rfftfreq(length, 1 / rate)
    pair = []
    for angle in (90 - azimuth, 90 + azimuth):
        G = np.ones(len(f), complex)
        G[1:] = np.conj(at_ear(f[1:], angle)) * np.exp(-2j * np.pi * f[1:] * lead / rate)
        G[-1] = G[-1].real
        pair.append(np.fft.irfft(G, length))
    return pair
