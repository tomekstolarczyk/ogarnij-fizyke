"""An ideal gas under a piston: the same molecules in less room, so denser and hotter."""

import math

import bpy
import numpy as np

FLOOR, RIM = -0.72, 0.48  # inside of the glass cylinder
INNER, OUTER = 0.47, 0.55
BALL = 0.038
FRAMES = 120


def _gas_height(t):
    return 0.80 + 0.18 * np.cos(2 * math.pi * t)


def _positions(paths, t):
    """Straight lines and mirror bounces: off the round wall, the floor and the piston.

    A path is a diameter, a triangle or a square inscribed in the wall, once up and down
    on the way. Two balls share it, half a lap apart, and a loop lasts half a lap: each
    ball ends where the other one started. That halves the speed of the gas."""
    corners, turn, lift = np.moveaxis(paths[:, None], -1, 0)  # minus corners: the other way round
    lap = (t + np.array([0, 1])) / 2 % 1
    leg, part = np.divmod(lap * np.abs(corners), 1)
    a = turn + 2 * math.pi * leg / corners
    b = a + 2 * math.pi / corners
    room = INNER - BALL - 0.004
    x = room * ((1 - part) * np.cos(a) + part * np.cos(b))
    y = room * ((1 - part) * np.sin(a) + part * np.sin(b))
    height = np.abs(1 - 2 * ((lap + lift) % 1))
    z = FLOOR + BALL + height * (_gas_height(t) - 2 * BALL)
    return np.stack([x, y, z], axis=-1)


def _gas(seed=1):
    """Random paths, picked one by one so that no two balls touch in any frame."""
    random = np.random.default_rng(seed)
    times = np.arange(FRAMES)[:, None, None] / FRAMES
    paths = np.empty((0, 3))
    for _ in range(90):  # room runs out after about 22 pairs, more tries would not help much
        n = 700
        tries = np.stack([random.choice([2, 3, -3, 4, -4], n), random.uniform(0, 2 * math.pi, n), random.uniform(0, 1, n)], axis=-1)
        # A few frames are enough to throw away most of them
        for some in (times[::10], times):
            new, old = _positions(tries, some), _positions(paths, some)
            partner = new[:, :, 0] - new[:, :, 1]
            others = new[:, :, :, None] - old.reshape(len(some), 1, 1, -1, 3)
            tries = tries[_apart(partner, (0,)) & _apart(others, (0, 2, 3))]
        paths = np.concatenate([paths, tries[:1]])
    return paths


def _apart(gaps, axes):
    return ((gaps**2).sum(axis=-1) > (2.1 * BALL) ** 2).all(axis=axes)


def _hot_bead(s):
    """A glowing bead: brightest in the middle, so it looks round and not like a flat dot."""
    mat = bpy.data.materials.new("Molecule")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.01, 0.08, 0.03, 1)
    bsdf.inputs["Roughness"].default_value = 0.12
    bsdf.inputs["Specular IOR Level"].default_value = 1.0
    bsdf.inputs["Emission Color"].default_value = (*s.GREEN, 1)
    edge = nodes.new("ShaderNodeLayerWeight")
    shade = nodes.new("ShaderNodeMapRange")
    shade.inputs["To Max"].default_value = 0.10
    links.new(edge.outputs["Facing"], shade.inputs["Value"])
    links.new(shade.outputs[0], bsdf.inputs["Emission Strength"])
    return mat, shade.inputs["To Min"]


def build(s):
    s.camera(azimuth=-24, elevation=14, fit=1.02)
    # The thick glass bends the green rim lights into two neon walls, so they are nearly off
    s.lights(azimuth=-24, green=0.02, key=1.5)
    satin = s._principled("Satin", **{"Base Color": (0.8, 0.82, 0.81, 1), "Metallic": 1.0, "Roughness": 0.22})

    # The base holds the glass in a collar, its top is the floor of the gas
    s.cylinder((0, 0, -0.95), (0, 0, -0.90), 0.56, s.rubber(), 0.015)
    collar, slot = FLOOR + 0.05, OUTER - 0.01
    base = [(0, -0.91), (0.64, -0.91), (0.64, -0.82), (0.61, -0.79), (0.61, collar - 0.02), (0.59, collar), (slot, collar), (slot, FLOOR), (0, FLOOR)]
    s.bevel(s.lathe(base, s.chrome()), 0.008)
    glass = [(INNER, FLOOR - 0.01), (OUTER, FLOOR - 0.01), (OUTER, RIM), (INNER, RIM), (INNER, FLOOR - 0.01)]
    s.bevel(s.lathe(glass, s.glass()), 0.025)

    # Piston, built with its lower face at z = 0. Only the rubber seals touch the glass.
    # The wide chamfer on top faces the light above and draws a bright ring.
    side = INNER - 0.010
    crown = [(0, 0), (side - 0.02, 0), (side, 0.02), (side, 0.15), (side - 0.05, 0.20), (0, 0.20)]
    piston = s.group(
        s.bevel(s.lathe(crown, satin), 0.006),
        s.cylinder((0, 0, 0.045), (0, 0, 0.070), INNER - 0.001, s.rubber(), 0.006),
        s.cylinder((0, 0, 0.100), (0, 0, 0.125), INNER - 0.001, s.rubber(), 0.006),
        s.cylinder((0, 0, 0.19), (0, 0, 0.24), 0.11, s.chrome(), 0.016),
        s.cylinder((0, 0, 0.20), (0, 0, 0.68), 0.052, s.chrome(), 0),
        s.cylinder((0, 0, 0.62), (0, 0, 0.67), 0.25, s.chrome(), 0.015),
        s.cylinder((0, 0, 0.66), (0, 0, 0.74), 0.235, s.rubber(), 0.03),
    )

    paths = _gas()
    bead, heat = _hot_bead(s)
    balls = [s.sphere(radius=BALL, mat=bead, segments=48) for _ in range(2 * len(paths))]

    state = {"piston": piston, "balls": balls, "paths": paths, "heat": heat}
    animate(state, 0)
    return state


def animate(state, t):
    state["piston"].location.z = FLOOR + _gas_height(t)
    for ball, position in zip(state["balls"], _positions(state["paths"], t).reshape(-1, 3)):
        ball.location = position
    # Quick compression heats a gas (adiabatic, one-atom molecules), so it shines brighter
    state["heat"].default_value = (_gas_height(0) / _gas_height(t)) ** (2 / 3)
