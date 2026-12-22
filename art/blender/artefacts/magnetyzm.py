"""Ferrofluid: a magnetic liquid around a magnet. Near the poles the field leaves the surface
and pulls the liquid into spikes, at the equator it runs along the surface and nothing stands up."""

import math

import bpy
import numpy as np

SPIKES = 120
BALL = 0.64  # radius of the liquid if there was no field
TALL = 0.52  # height of a spike at the pole in the strongest field
POLE = np.array([0.08, -0.22, 0.97])
SWAY = np.array([0.16, 0.0, 0.0])  # how far the pole wanders to each side
LAG = 0.9  # the equator follows the poles with this phase shift, in radians


def _settle(count, steps=400):
    """Spread spikes over a sphere. They are small magnets pointing the same way, so they repel.
    Letting them settle gives the honeycomb known from real ferrofluid."""
    i = np.arange(count) + 0.5
    z, angle = 1 - 2 * i / count, math.pi * (3 - math.sqrt(5)) * i
    r = np.sqrt(1 - z**2)
    spots = np.column_stack([r * np.cos(angle), r * np.sin(angle), z])
    for _ in range(steps):
        away = spots[:, None] - spots[None]
        distance = np.linalg.norm(away, axis=2, keepdims=True)
        distance[distance == 0] = 1  # a spike does not push itself
        spots += 0.2 / count * np.sum(away / distance**3, axis=1)
        spots /= np.linalg.norm(spots, axis=1, keepdims=True)
    return spots


def build(s):
    s.camera(azimuth=-24, elevation=16)
    # Black on black: only strong softboxes and a strong green rim draw the shape
    s.lights(azimuth=-24, key=2.8, green=1.5)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8, radius=1)
    liquid = s._finish(bpy.context.object, s.gloss_black())
    normals = np.empty(3 * len(liquid.data.vertices), np.float32)
    liquid.data.vertices.foreach_get("co", normals)
    normals = normals.reshape(-1, 3)

    spots = _settle(SPIKES)
    spacing = math.sqrt(8 * math.pi / math.sqrt(3) / SPIKES)  # of a honeycomb with this many cells

    # Move vertices towards the tips, that is where the surface bends the most
    tip = spots[np.argmax(normals @ spots.T, axis=1)]
    distance = np.linalg.norm(normals - tip, axis=1, keepdims=True) / spacing
    normals = normals + 0.6 * np.exp(-((distance / 0.22) ** 2)) * (tip - normals)
    normals /= np.linalg.norm(normals, axis=1, keepdims=True)

    # A vertex belongs to its 4 nearest spikes. This never changes, so it is computed only once
    cosines = normals @ spots.T
    nearest = np.argpartition(-cosines, 4, axis=1)[:, :4]
    distance = np.arccos(np.clip(np.take_along_axis(cosines, nearest, axis=1), -1, 1)) / spacing
    # Profile of a spike: concave sides that flow into the valley and a slightly rounded tip
    rounded = np.sqrt(distance**2 + 0.07**2) - 0.07
    profile = np.clip(1 - rounded / 0.66, 0, 1) ** 2.2

    state = {"mesh": liquid.data, "normals": normals, "spots": spots, "nearest": nearest, "profile": profile}
    animate(state, 0)
    return state


def animate(state, t):
    phase = 2 * math.pi * t
    pole = POLE + SWAY * math.sin(phase)
    pole /= np.linalg.norm(pole)

    # Only the part of a dipole field that is perpendicular to the surface lifts the liquid
    upright = np.abs(state["spots"] @ pole)
    strength = 0.75 + 0.25 * np.cos(phase - LAG * (1 - upright))
    heights = TALL * (strength * upright) ** 1.6
    height = np.sum(heights[state["nearest"]] * state["profile"], axis=1, keepdims=True)

    # Spikes follow the field lines, these lean away from the pole: tan(lean) = tan(angle from the pole) / 2
    normals = state["normals"]
    cosine = (normals @ pole)[:, None]
    lean = (pole - cosine * normals) * cosine / (2 * (cosine**2 + 0.03))  # 0.03 keeps the equator finite

    # A liquid keeps its volume: what goes into the spikes is missing in the ball
    ball = BALL - height.mean()
    points = normals * ball + (normals - lean) * height
    state["mesh"].vertices.foreach_set("co", points.astype(np.float32).ravel())  # 32 bits: the fast path
    state["mesh"].update()
