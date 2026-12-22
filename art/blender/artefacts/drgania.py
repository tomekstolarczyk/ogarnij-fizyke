"""A mass on a spring. The ceiling stays, the mass moves as x = A cos(2 pi t)."""

import math

import numpy as np
from mathutils import Vector

COILS = 6
COIL_RADIUS = 0.29
WIRE = 0.037
CEILING = 0.80  # the wire disappears in the upper chuck here
REST = -0.265  # top face of the mass in equilibrium
CHUCK = 0.10  # the wire disappears in the lower chuck this much above the mass
AMPLITUDE = 0.19


def _spring(top, bottom, shank=0.085, step=0.015):
    """Centre line of the wire: a shank on the axis, half a turn out to the coils,
    the coils, half a turn back to the axis and the second shank."""
    half = np.exp(1j * np.arange(0, np.pi, step / (COIL_RADIUS / 2)))
    full = np.exp(1j * np.arange(0, 2 * np.pi * COILS, step / COIL_RADIUS))
    plan = COIL_RADIUS * np.concatenate([(1 - half) / 2, full, (1 + half) / 2])  # from above, as x + iy
    height = np.linspace(top - shank, bottom + shank, len(plan))

    straight = step * np.arange(20, 0, -1)
    plan = np.concatenate([0 * straight, plan, 0 * straight])
    height = np.concatenate([top - shank + straight, height, bottom + shank - straight[::-1]])

    # Corners are sharp up to now. A running average bends them the way a thick wire bends
    window = np.hanning(15) / np.hanning(15).sum()
    plan = np.convolve(plan, window, "valid") * np.exp(0.4j)  # turned, so that both bends are visible
    height = np.convolve(height, window, "valid")
    return np.column_stack([plan.real, plan.imag, height])


def _turned(corners, steps=10):
    """Profile for s.lathe from (radius, z, rounding) corners, like a part from a real lathe."""
    profile = []
    for i, (r, z, rounding) in enumerate(corners):
        if not rounding:
            profile.append((r, z))
            continue
        corner = Vector((r, z))
        before = (Vector(corners[i - 1][:2]) - corner).normalized() * rounding
        after = (Vector(corners[i + 1][:2]) - corner).normalized() * rounding
        # Bezier arc. One point more on each side keeps the flat faces flat in smooth shading
        for t in (-0.03, *np.linspace(0, 1, steps), 1.03):
            profile.append(tuple(corner + before * (1 - t) ** 2 + after * t**2))
    return profile


def build(s):
    s.camera(azimuth=-24, elevation=13)
    # Weak green rim: the lit groove should be the only thing that glows
    s.lights(azimuth=-24, key=1.4, green=0.45)

    s.lathe(_turned([(0, 0.98, 0), (0.36, 0.98, 0.02), (0.36, 0.89, 0.02), (0, 0.89, 0)]), s.black_chrome())
    s.torus((0, 0, 0.892), 0.345, 0.01, s.chrome())
    chuck = [(0, 0.12, 0), (0.06, 0.12, 0.014), (0.075, 0.035, 0.03), (0.17, 0.018, 0.012), (0.17, -0.02, 0), (0, -0.02, 0)]
    s.lathe(_turned([(r, 0.90 - z, rounding) for r, z, rounding in chuck]), s.chrome())

    mass = s.group(
        s.lathe(_turned(chuck), s.chrome()),
        s.lathe(_turned([(0, 0, 0), (0.5, -0.01, 0.045), (0.5, -0.155, 0.01), (0, -0.155, 0)]), s.chrome()),
        s.torus((0, 0, -0.195), 0.45, 0.018, s.glow(6)),
        s.torus((0, 0, -0.243), 0.496, 0.009, s.chrome()),
        s.lathe(
            _turned([(0.44, -0.15, 0), (0.44, -0.235, 0.008), (0.5, -0.235, 0.01), (0.5, -0.46, 0.06), (0, -0.46, 0)]),
            s.rubber(),
        ),
        # The thin foot catches light and separates the bottom edge from the black page
        s.lathe(_turned([(0, -0.45, 0), (0.455, -0.45, 0), (0.455, -0.478, 0.008), (0, -0.478, 0)]), s.chrome()),
    )
    spring = s.tube(_spring(CEILING, REST), WIRE, s.chrome())

    state = {"mass": mass, "spring": spring.data}
    animate(state, 0)
    return state


def animate(state, t):
    # x points down, so the spring is stretched the most at t = 0
    x = AMPLITUDE * math.cos(2 * math.pi * t)
    state["mass"].location.z = REST - x

    points = _spring(CEILING, REST - x + CHUCK)
    state["spring"].splines[0].points.foreach_set("co", np.column_stack([points, np.ones(len(points))]).ravel())
    state["spring"].update_tag()
