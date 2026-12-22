"""Buoyancy: a ball half as dense as the liquid floats half submerged and bobs."""

import math

import bpy
import numpy as np

FLOOR, LEVEL, RIM = -0.54, 0.38, 0.48
OUTER, INNER = 0.70, 0.62  # half sizes of the glass cube
BALL, BOB, CLIMB = 0.33, 0.045, 0.03


def _outline(half, corner, arc=16, side=48):
    """Rounded square, counterclockwise. Always the same number of points, so outlines can be joined."""
    flat = half - corner
    bend = flat * (1 + 1j) + corner * np.exp(1j * np.radians(np.linspace(0, 90, arc + 1)))
    straight = np.linspace(flat, -flat, side + 1)[1:-1] + 1j * half
    quarter = np.concatenate([bend, straight])
    points = np.concatenate([quarter * 1j**turn for turn in range(4)])  # times i is a turn by 90 degrees
    return np.column_stack([points.real, points.imag])


def _loft(rings, mat):
    """Solid between outlines, each one joined with the next. The first and the last are closed with a lid."""
    n = len(rings[0])
    faces = [tuple(range(n))[::-1], tuple((len(rings) - 1) * n + i for i in range(n))]
    for r in range(len(rings) - 1):
        a, b = r * n, (r + 1) * n
        faces += [(a + i, a + (i + 1) % n, b + (i + 1) % n, b + i) for i in range(n)]
    mesh = bpy.data.meshes.new("Loft")
    mesh.from_pydata(np.concatenate(rings).tolist(), [], faces)
    mesh.materials.append(mat)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(40))
    obj = bpy.data.objects.new("Loft", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def _at(outline, z):
    return np.column_stack([outline, np.broadcast_to(z, len(outline))])


def _wall_distance(points, half, corner):
    """How far a point inside the tank is from the glass."""
    q = np.abs(points) - (half - corner)
    return corner - np.linalg.norm(np.maximum(q, 0), axis=-1) - np.minimum(q.max(axis=-1), 0)


def _bob(t):
    return BOB * math.cos(2 * math.pi * t)


def _surface(state, t):
    """Height of the liquid: it climbs the ball and the glass, and rings run away from the ball."""
    r, wall = state["r"], state["wall"]
    waterline = math.sqrt(BALL**2 - (CLIMB - _bob(t)) ** 2)  # where the liquid touches the ball
    climb = CLIMB * (np.exp(-np.maximum(r - waterline, 0) / 0.026) + np.exp(-wall / 0.026))
    # The ball bobs once per loop, so in one loop every ring moves by exactly one wavelength
    ring = 0.0065 * np.sqrt(BALL / r) * np.cos(2 * math.pi * ((r - BALL) / 0.115 - t))
    calm = np.clip(wall / 0.10, 0, 1)  # the glass stops the waves
    return LEVEL + climb + ring * calm * calm * (3 - 2 * calm)


def _liquid(s):
    mat = s.glass(name="Liquid", ior=1.33)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    depth = nodes.new("ShaderNodeVolumeAbsorption")
    depth.inputs["Color"].default_value = (0.35, 0.85, 0.6, 1)
    depth.inputs["Density"].default_value = 0.9
    links.new(depth.outputs[0], nodes["Material Output"].inputs["Volume"])
    return mat


def build(s):
    s.camera(azimuth=-20, elevation=22, fit=0.93, target=(0.02, 0, -0.17))
    s.lights(azimuth=-20, green=0.02, key=1.5)

    outside, inside = _outline(OUTER, 0.09), _outline(INNER, 0.05)
    s.bevel(_loft([_at(outside, FLOOR - 0.08), _at(outside, RIM), _at(inside, RIM), _at(inside, FLOOR - 0.02)], s.glass()), 0.016)

    # A closed floor and a plinth: through a glass bottom we would see every light five times
    plinth = _outline(OUTER + 0.05, 0.13)
    s.bevel(_loft([_at(plinth, FLOOR - 0.17), _at(plinth, FLOOR - 0.01)], s.chrome()), 0.02)
    satin = s._principled("Satin", **{"Base Color": (0.8, 0.82, 0.81, 1), "Metallic": 1.0, "Roughness": 0.22})
    _loft([_at(inside * 1.001, FLOOR - 0.03), _at(inside * 1.001, FLOOR)], satin)

    # The liquid overlaps the glass by a hair: a gap between them would look like a film of air
    wet = _outline(INNER + 0.0015, 0.0515)
    away = np.linalg.norm(wet, axis=-1, keepdims=True)
    steps = np.linspace(1, 0, 150)[:, None, None]
    rings = wet / away * (0.6 * BALL + (away - 0.6 * BALL) * steps)
    liquid = _loft([_at(wet, FLOOR - 0.0015)] + [_at(ring, LEVEL) for ring in rings], _liquid(s))

    ball = s.sphere(radius=BALL, mat=s.chrome(), segments=192)
    # A weak lamp on purpose: a strong one would fill the glass walls with its reflections
    s.torus((0, 0, FLOOR + 0.018), 0.26, 0.018, s.glow(1.1))

    points = np.empty(3 * len(liquid.data.vertices))
    liquid.data.vertices.foreach_get("co", points)
    state = {
        "ball": ball,
        "liquid": liquid.data,
        "points": points.reshape(-1, 3),
        "top": len(wet),  # vertices before this one belong to the bottom
        "r": np.linalg.norm(rings, axis=-1).ravel(),
        "wall": np.maximum(_wall_distance(rings.reshape(-1, 2), INNER, 0.05), 0),
    }
    animate(state, 0)
    return state


def animate(state, t):
    state["ball"].location.z = LEVEL + _bob(t)
    state["points"][state["top"] :, 2] = _surface(state, t)
    state["liquid"].vertices.foreach_set("co", state["points"].ravel())
    state["liquid"].update()
