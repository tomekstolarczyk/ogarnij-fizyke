"""Alpha decay: two protons and two neutrons have just left a heavy nucleus,
the gap behind them still glows. Chrome is a proton, black rubber a neutron."""

import math

import numpy as np
from mathutils import Euler, Vector

AZIMUTH = -24
COUNT = 36  # nucleons left in the nucleus
SPACING = 0.32  # between the centres of two neighbours
BALL = 0.1545  # radius; leaves a hair of air, so the trembling never makes the balls overlap


def pack(count, spacing, hole, hole_radius, seed):
    """Balls pulled to the middle and pushed apart until none overlap, around a hole."""
    points = np.random.default_rng(seed).normal(size=(count, 3)) * spacing
    for step in range(4000):
        if step < 3800:  # the last steps only push, so no overlap is left
            points -= 0.004 * points / np.linalg.norm(points, axis=1, keepdims=True)
        gap = points[:, None] - points[None]
        distance = np.linalg.norm(gap, axis=2) + np.eye(count)
        overlap = np.clip(spacing - distance, 0, None)
        np.fill_diagonal(overlap, 0)
        points += 0.3 * (gap / distance[..., None] * overlap[..., None]).sum(axis=1)
        out = points - hole
        distance = np.linalg.norm(out, axis=1, keepdims=True)
        points += out / distance * np.clip(spacing / 2 + hole_radius - distance, 0, None)
    return points


def spread(points, count, first):
    """Picks balls as far from each other as possible: protons repel, so no lumps of chrome."""
    chosen = [first]
    while len(chosen) < count:
        distance = np.linalg.norm(points[:, None] - points[chosen], axis=2).min(axis=1)
        chosen.append(int(distance.argmax()))
    return chosen


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=16, fit=0.93)
    s.lights(azimuth=AZIMUTH, green=0.35, key=1.2)

    a = math.radians(AZIMUTH)
    right, up, towards_camera = Vector((math.cos(a), math.sin(a), 0)), Vector((0, 0, 1)), Vector((math.sin(a), -math.cos(a), 0))
    way_out = (right + up + 0.45 * towards_camera).normalized()

    center = way_out * -0.42
    hole = way_out * 0.5
    points = pack(COUNT, SPACING, np.array(hole), hole_radius=0.2, seed=1)
    # Heavy nuclei have about three neutrons for two protons
    protons = spread(points, round(0.4 * COUNT), first=21)
    nucleons = []
    for i, point in enumerate(points):
        home = Vector(point.tolist()) + center
        nucleons.append((s.sphere(home, BALL, s.chrome() if i in protons else s.rubber()), home))
    # Only its light is visible: a bare lamp would look like one more particle
    lamp = s.sphere(hole * 0.9 + center, 0.12, s.glow(18))
    lamp.visible_camera = False

    # Four balls that all touch each other sit in the corners of a tetrahedron
    k = SPACING / 2
    corners = [(k, 0, -k / math.sqrt(2)), (-k, 0, -k / math.sqrt(2)), (0, k, k / math.sqrt(2)), (0, -k, k / math.sqrt(2))]
    turn = Euler((0.2, 0.9, 0)).to_matrix()
    alpha = s.group(*(s.sphere(turn @ Vector(c), BALL, s.chrome() if i < 2 else s.rubber()) for i, c in enumerate(corners)))

    rng = np.random.default_rng(2)
    state = {
        "nucleons": nucleons,
        # Each ball trembles its own way: random directions and phases of two harmonics
        "shake": rng.normal(size=(COUNT, 2, 3)) * 0.002,
        "phase": rng.uniform(0, 2 * math.pi, size=(COUNT, 2, 3)),
        "alpha": alpha,
        "way_out": way_out,
    }
    animate(state, 0)
    return state


def animate(state, t):
    # The alpha particle hovers, and the nucleus, nine times heavier, recoils nine times less
    hover = 0.035 * math.sin(2 * math.pi * t)
    state["alpha"].location = state["way_out"] * (0.77 + hover)
    recoil = state["way_out"] * (-hover * 4 / COUNT)
    # Whole numbers of cycles per loop, so the end meets the beginning
    cycles = np.array([[2], [3]])
    offsets = (state["shake"] * np.sin(2 * math.pi * cycles * t + state["phase"])).sum(axis=1)
    for (ball, home), offset in zip(state["nucleons"], offsets):
        ball.location = home + recoil + Vector(offset.tolist())
